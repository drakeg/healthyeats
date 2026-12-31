# Repository contributor and agent notes

- Treat `main` as the release-ready branch; make reviewable pull requests and respect required checks.
- Run `npm ci`, `npm run build`, `npm audit --audit-level=high`, and `npm test` before merging. Integration tests require `TEST_DATABASE_URL` pointing at an **isolated disposable PostgreSQL database**; the suite intentionally resets its test data.
- Do not run integration tests against production or a database with valuable records. The CI workflow provisions a separate temporary PostgreSQL service.
- For dependency updates, update `package-lock.json` with npm, preserve Node.js `>=22` compatibility, and avoid unused packages. Do not force major upgrades without verifying actual application behavior.
- Keep the Shields.io README badges directly below the title truthful: only versions verified in `package.json` or tested in CI, dynamic GitHub CI/license/issues/PR badges, and valid clickable sources. Update badges when dependencies, runtime or CI change.
- Maintain user data and secure first-owner setup. Do not weaken account isolation, session protections, or password handling.
- No changes to `src/starter` or core auth/migration internals without dedicated review and relevant integration tests.
