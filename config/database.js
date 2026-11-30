const { createClient } = require('@supabase/supabase-js');
require('./environment');

// Only the backend receives this key. Auth remains the app's custom JWT flow.
module.exports = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
);
