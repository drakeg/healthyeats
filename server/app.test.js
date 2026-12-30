// End to end against a real database. Needs TEST_DATABASE_URL, a disposable one: it gets wiped.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, test } from 'node:test'
import bcrypt from 'bcryptjs'
import pg from 'pg'
import config from '../server.config.js'
import { createApi } from './api.js'
import { closePool } from './db.js'

const URL_ = process.env.TEST_DATABASE_URL
const skip = URL_ ? false : 'TEST_DATABASE_URL is not set'
process.env.DATABASE_URL = URL_
for (const k of ['SMTP_URL', 'APP_URL', 'VERCEL_ENV', 'CONVERT_SUPABASE_AUTH']) delete process.env[k]
const admin = new pg.Pool({ connectionString: URL_, max: 1 })
const sql = async (q, p) => (await admin.query(q, p)).rows
const handle = createApi(config)
const PW = 'correct horse'

function browser() {
  let cookie = ''
  return async (route, body = {}) => {
    const res = await handle(new Request(`http://app.test/api/${route}`, { method: 'POST', headers: { 'Content-Type': 'application/json', cookie }, body: JSON.stringify(body) }), { ip: '10.0.0.1' })
    const set = res.headers.getSetCookie()[0]
    if (set) cookie = set.split(';')[0]
    return { status: res.status, ...(await res.json()) }
  }
}
const wipe = async () => {
  await closePool()
  await sql('drop schema if exists app_auth cascade; drop schema if exists auth cascade; drop schema public cascade; create schema public')
}
after(async () => { await closePool(); await admin.end() })

const recipe = { title: 'Mac & "cheese"', original_ingredients: ['1 cup butter, melted', 'salt'], original_instructions: ['Mix {it}'], modified_ingredients: ['olive oil'], modified_instructions: ['Mix'], nutrition_data: { original: { calories: 900 }, modified: { calories: 400 } } }

async function checkRecipes(amy, bob) {
  const saved = (await amy('db', { table: 'recipes', op: 'insert', values: recipe, select: '*' })).data[0]
  assert.deepEqual([saved.original_ingredients, saved.nutrition_data], [recipe.original_ingredients, recipe.nutrition_data])
  const mine = [['eq', 'id', saved.id]]
  assert.equal((await bob('db', { table: 'recipes', op: 'select', filters: mine })).data.length, 0)
  await bob('db', { table: 'recipes', op: 'delete', filters: mine })
  await bob('db', { table: 'recipes', op: 'update', values: { title: 'stolen' }, filters: mine })
  assert.equal((await bob('db', { table: 'recipes', op: 'insert', values: { ...recipe, user_id: saved.user_id } })).status, 403)
  assert.equal((await browser()('db', { table: 'recipes', op: 'select' })).status, 403)
  assert.equal((await amy('db', { table: 'recipes', op: 'select', filters: mine })).data[0].title, recipe.title)
  assert.equal((await amy('db', { table: 'recipes', op: 'delete', filters: mine })).status, 200)
  assert.equal((await amy('db', { table: 'recipes', op: 'select', filters: mine })).data.length, 0)
}

test('new install: first-run admin, own recipes only, disabling an account', { skip }, async () => {
  await wipe()
  const boss = browser(), amy = browser(), bob = browser()
  assert.equal((await boss('auth/signup', { email: 'boss@example.com', password: PW, setup: true })).status, 200)
  assert.equal((await browser()('auth/signup', { email: 'late@example.com', password: PW, setup: true })).error.code, 'setup_done')
  const a = await amy('auth/signup', { email: 'amy@example.com', password: PW })
  await bob('auth/signup', { email: 'bob@example.com', password: PW })
  await checkRecipes(amy, bob)
  assert.equal((await boss('rpc/admin_set_disabled', { target: a.data.user.id, disabled: true })).status, 200)
  assert.equal((await amy('db', { table: 'recipes', op: 'select' })).status, 401)
})

test('a Supabase database converts only with permission, and keeps accounts and recipes', { skip }, async () => {
  await wipe()
  const read = (f) => readFile(new URL(`../db/tests/legacy/${f}`, import.meta.url), 'utf8')
  await sql(await read('supabase-stub.sql'))
  await sql(await read('recipes.sql'))
  const [{ id }] = await sql("insert into auth.users (email, encrypted_password, email_confirmed_at) values ('Amy@Example.com', $1, now()) returning id", [await bcrypt.hash(PW, 10)])
  await sql(`insert into public.recipes (user_id, title, original_ingredients, original_instructions, modified_ingredients, modified_instructions, nutrition_data) values ($1, 'Kept', '{a}', '{b}', '{c}', '{d}', '{}')`, [id])
  const amy = browser(), bob = browser()
  assert.equal((await amy('auth/session')).status, 500)
  process.env.CONVERT_SUPABASE_AUTH = 'yes'
  assert.equal((await amy('auth/login', { email: 'amy@example.com', password: PW })).data.user.id, id)
  assert.deepEqual((await amy('db', { table: 'recipes', op: 'select' })).data.map((r) => r.title), ['Kept'])
  await bob('auth/signup', { email: 'bob@example.com', password: PW })
  await checkRecipes(amy, bob)
  delete process.env.CONVERT_SUPABASE_AUTH
})
