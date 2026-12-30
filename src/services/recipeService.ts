import { api, q } from "@/starter/client";

interface Recipe {
  title: string;
  ingredients: string[];
  instructions: string[];
}

interface Nutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  cholesterol: number;
  vitaminC: number;
  calcium: number;
  iron: number;
  potassium: number;
}

interface NutritionData {
  original: Nutrition;
  modified: Nutrition;
}

export interface SavedRecipe {
  id: string;
  title: string;
  original_ingredients: string[];
  original_instructions: string[];
  modified_ingredients: string[];
  modified_instructions: string[];
  nutrition_data: NutritionData;
  created_at: string;
}

// The database only ever shows or changes the signed-in person's own recipes.
export const recipeService = {
  saveRecipe(original: Recipe, modified: Recipe, nutrition: NutritionData): Promise<SavedRecipe> {
    return q(
      api
        .from("recipes")
        .insert({
          title: original.title.trim() || "Untitled recipe",
          original_ingredients: original.ingredients,
          original_instructions: original.instructions,
          modified_ingredients: modified.ingredients,
          modified_instructions: modified.instructions,
          nutrition_data: nutrition,
        })
        .select()
        .single(),
    );
  },

  getRecipes(): Promise<SavedRecipe[]> {
    return q(api.from("recipes").select("*").order("created_at", { ascending: false }));
  },

  async deleteRecipe(id: string): Promise<void> {
    await q(api.from("recipes").delete().eq("id", id));
  },
};
