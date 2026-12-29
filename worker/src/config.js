export class ConfigError extends Error { constructor(message) { super(message); this.code = 'BAD_CONFIGURATION'; } }
function number(env, name, fallback, { min, max, integer = false } = {}) {
  const raw = env[name] === undefined ? fallback : env[name];
  const value = typeof raw === 'number' ? raw : (typeof raw === 'string' && raw.trim() ? Number(raw) : NaN);
  if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) throw new ConfigError(`Server setting ${name} is invalid.`);
  return value;
}
function flag(env, name, fallback) {
  const raw = env[name] === undefined ? fallback : String(env[name]);
  if (raw !== '0' && raw !== '1') throw new ConfigError(`Server setting ${name} is invalid.`);
  return raw === '1';
}
export function configFrom(env = {}) {
  const mock = flag(env, 'MOCK_MODEL', '1');
  const origins = String(env.ALLOWED_ORIGINS ?? 'http://localhost:8787').split(',').map(value => value.trim()).filter(Boolean);
  if (!origins.length || origins.some(origin => !/^https?:\/\//.test(origin))) throw new ConfigError('Server setting ALLOWED_ORIGINS is invalid.');
  const hashSalt = env.HASH_SALT || (mock ? 'local-mock-salt-not-for-deployment' : '');
  if (!hashSalt) throw new ConfigError('HASH_SALT is required when mock mode is off.');
  const models = { 'claude-sonnet-5-6': [0.000002, 0.00001], 'claude-haiku-5-5': [0.0000001, 0.0000005] };
  const model = env.ANTHROPIC_MODEL || 'claude-haiku-5-5';
  if (!Object.hasOwn(models, model)) throw new ConfigError('Server setting ANTHROPIC_MODEL is invalid.');
  const config = {
    mock, mockFailure: env.MOCK_FAILURE || '', apiKey: env.ANTHROPIC_API_KEY || '', hashSalt,
    model, maxTokens: number(env, 'MAX_TOKENS', 4096, { min: 3000, max: 4096, integer: true }), timeoutMs: number(env, 'MODEL_TIMEOUT_MS', 60000, { min: 1000, max: 120000, integer: true }),
    perClientDaily: number(env, 'PER_CLIENT_DAILY_LIMIT', 10, { min: 1, max: 1000, integer: true }), globalDaily: number(env, 'GLOBAL_DAILY_LIMIT', 50, { min: 1, max: 1000, integer: true }), lifetimeSpend: number(env, 'LIFETIME_SPEND_CEILING_USD', 4.5, { min: 0.01, max: 1000 }),
    punctuationPerClientDaily: number(env, 'PUNCTUATION_PER_CLIENT_DAILY_LIMIT', 20, { min: 1, max: 1000, integer: true }), punctuationGlobalDaily: number(env, 'PUNCTUATION_GLOBAL_DAILY_LIMIT', 100, { min: 1, max: 1000, integer: true }),
    inputPrice: models[model][0], outputPrice: models[model][1],
    kill: flag(env, 'FEEDBACK_KILL_SWITCH', '0'), origins
  };
  // 30 KB JSON body plus fixed prompt, rounded up to 34,000 input tokens: a deliberately
  // conservative reservation because no paid token-count endpoint is used on the request path.
  config.maxCallCost = (34000 * config.inputPrice) + (config.maxTokens * config.outputPrice);
  config.reservationCost = config.mock ? 0 : config.maxCallCost * 2;
  return config;
}
