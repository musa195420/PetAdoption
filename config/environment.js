const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

function validateEnvironment(env = process.env) {
  const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY',
    'ACCESS_TOKEN_SECRET', 'REFRESH_TOKEN_SECRET', 'TOKEN_TIME', 'STRIPE_SECRET_KEY'];
  const missing = required.filter(name => !env[name]?.trim() || env[name].includes('replace-'));
  if (missing.length) throw new Error(`Missing required configuration: ${missing.join(', ')}`);
  for (const name of ['APP_PORT']) {
    const value = env[name] || '3020';
    if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
      throw new Error(`Invalid configuration: ${name} must be a port from 1 to 65535`);
    }
  }
  try {
    const url = new URL(env.SUPABASE_URL);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error();
  } catch {
    throw new Error('Invalid configuration: SUPABASE_URL must be an HTTP(S) URL');
  }
  if (!/^\d+$/.test(env.TOKEN_TIME) || Number(env.TOKEN_TIME) < 1) {
    throw new Error('Invalid configuration: TOKEN_TIME must be a positive integer in hours');
  }
  return { port: Number(env.APP_PORT || 3020), host: env.APP_HOST || '127.0.0.1' };
}

module.exports = { validateEnvironment };
