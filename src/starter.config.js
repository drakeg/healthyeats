// Per-app settings. This file belongs to the app: copying a newer src/starter/
// over the old one never touches it.
export const config = {
  name: 'HealthyRecipe Converter', // default until an admin sets one at /admin/settings
  appPath: '/recipes', // where people land after signing in
  signupIntro: 'Save the healthier versions of your recipes in your own recipe book.',
  storagePrefix: 'healthyeats', // prefix for localStorage and sessionStorage keys
  removalDays: 7, // default; also editable at /admin/settings
  license: { label: 'MIT License', url: 'https://github.com/drakeg/healthyeats/blob/main/LICENSE' },
  // Extra sign-up fields. Values land in the user's metadata; `name` is also
  // copied to profiles.name by the database trigger.
  signupFields: [{ key: 'name', label: 'Your name', autoComplete: 'name' }],
}
