// The tables and SQL functions the browser may reach through /api. The database still
// checks grants and row-level security on every request.
export default {
  name: 'HealthyRecipe Converter', // used in emails until an admin sets a name
  tables: ['recipes', 'profiles', 'registrations', 'page_views', 'removal_requests', 'app_settings'],
  functions: ['admin_exists', 'admin_users', 'admin_set_disabled', 'admin_set_admin', 'admin_save_settings',
    'admin_activity', 'admin_stats', 'admin_handle_removal'],
}
