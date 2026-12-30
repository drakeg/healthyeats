import { useEffect, useState } from "react";
import { recipeService, type SavedRecipe } from "@/services/recipeService";
import { Link, Shell, useTitle } from "@/starter";

const Steps = ({ title, ingredients, instructions }: { title: string; ingredients: string[]; instructions: string[] }) => (
  <div>
    <h3 className="font-semibold mb-2">{title}</h3>
    <ul className="list-disc pl-5 mb-3">{ingredients.map((x, i) => <li key={i}>{x}</li>)}</ul>
    <ol className="list-decimal pl-5 space-y-1">{instructions.map((x, i) => <li key={i}>{x}</li>)}</ol>
  </div>
);

/** Everything the signed-in person has saved. */
export default function RecipeBook() {
  const [recipes, setRecipes] = useState<SavedRecipe[] | null>(null);
  const [error, setError] = useState("");
  useTitle("My recipes");

  useEffect(() => {
    recipeService.getRecipes().then(setRecipes).catch((e) => setError(e.message));
  }, []);

  async function remove(r: SavedRecipe) {
    if (!window.confirm(`Delete “${r.title}”? This can't be undone.`)) return;
    try {
      await recipeService.deleteRecipe(r.id);
      setRecipes((all) => all!.filter((x) => x.id !== r.id));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <Shell tabs={[{ to: "/", label: "Convert a recipe" }, { to: "/recipes", label: "My recipes" }]}>
      <div className="st-head"><h1>My recipes</h1></div>
      {error && <p className="st-error" role="alert">{error}</p>}
      {!recipes && !error && <p className="st-muted">Loading…</p>}
      {recipes?.length === 0 && <p>Nothing saved yet. <Link to="/">Convert a recipe</Link> and choose Save Recipe.</p>}
      <div className="space-y-4 mt-4">
        {recipes?.map((r) => (
          <details key={r.id} className="border rounded-lg p-4">
            <summary className="cursor-pointer font-semibold">
              {r.title} <span className="st-small st-muted">
                {new Date(r.created_at).toLocaleDateString()}
              </span>
            </summary>
            <div className="grid md:grid-cols-2 gap-6 my-4">
              <Steps title="Healthier version" ingredients={r.modified_ingredients} instructions={r.modified_instructions} />
              <Steps title="Original" ingredients={r.original_ingredients} instructions={r.original_instructions} />
            </div>
            <button className="st-btn st-btn--ghost st-btn--sm" onClick={() => remove(r)}>Delete</button>
          </details>
        ))}
      </div>
    </Shell>
  );
}
