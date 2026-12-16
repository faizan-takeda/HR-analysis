// Settings come from the environment, then from .env. Nothing here is secret by itself.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const projectEnv = resolve(ROOT, '..', '.env');

function parseEnv(text) {
  const out = {};
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const i = line.indexOf('=');
    if (i < 1) continue;
    out[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

// Prices per million tokens, from the provider's published list. Unknown models are priced high on purpose.
export const PRICES = {
  'gpt-6.3-astra': [8, 40], 'gpt-6.2-astra': [8, 40], 'gpt-6.2-sol': [2, 10], 'gpt-6.1-terra': [1, 5],
  'gpt-6-luna': [.1, .5], 'gpt-5.6-sol': [5, 30], 'gpt-5.6-terra': [2, 12], 'gpt-5.4-mini': [.75, 4.5],
  'gpt-5.4-nano': [.2, 1.25], 'gpt-4.1': [2, 8], 'gpt-4.1-mini': [.4, 1.6], 'gpt-4o-mini': [.15, .6],
  'gpt-realtime-2.1-mini': [.6, 20] // spoken answers: output is priced at the audio rate
};
export const FALLBACK_PRICE = [10, 50];
export const SEARCH_CALL_USD = 0.01;

export function loadConfig(env = process.env, { envFile = existsSync(projectEnv) ? projectEnv : resolve(ROOT, '.env') } = {}) {
  const file = existsSync(envFile) ? parseEnv(readFileSync(envFile, 'utf8')) : {};
  const get = (k, d = '') => (env[k] !== undefined && env[k] !== '' ? env[k] : file[k] !== undefined && file[k] !== '' ? file[k] : d);
  const key = get('OPENAI_API_KEY');
  const openaiKey = /^<[^>]+>$/.test(key) ? '' : key;
  const dbxToken = get('DATABRICKS_TOKEN');
  let provider = get('PROVIDER').toLowerCase();
  if (!provider) provider = openaiKey ? 'openai' : 'mock';
  if (!['openai', 'databricks', 'mock'].includes(provider)) throw new Error(`PROVIDER must be openai, databricks or mock. Got "${provider}".`);
  if (provider === 'openai' && !openaiKey) throw new Error('PROVIDER=openai needs OPENAI_API_KEY (use the Databricks secret resource or local .env).');
  if (provider === 'databricks' && !(get('DATABRICKS_HOST') && dbxToken && get('DATABRICKS_MODEL'))) throw new Error('PROVIDER=databricks needs DATABRICKS_HOST, DATABRICKS_TOKEN and DATABRICKS_MODEL.');
  const appPort = env.DATABRICKS_APP_PORT;
  const managed = appPort !== undefined && appPort !== '';
  let appOrigin = '';
  if (managed) {
    let u; try { u = new URL(env.DATABRICKS_APP_URL); } catch { throw new Error('Databricks Apps must supply DATABRICKS_APP_URL.'); }
    if (u.protocol !== 'https:' || u.username || u.password || u.pathname !== '/' || u.search || u.hash) throw new Error('DATABRICKS_APP_URL must be an HTTPS origin.');
    appOrigin = u.origin;
  }
  const port = Number(managed ? appPort : get('PORT', '8787'));
  if (!Number.isInteger(port) || port < (managed ? 1 : 0) || port > 65535) throw new Error('PORT must be 0 to 65535.');
  const budget = Number(get('BUDGET_USD', '12'));
  if (!(budget > 0)) throw new Error('BUDGET_USD must be above zero.');
  const rate = Number(get('RATE_LIMIT_PER_MIN', '20'));
  if (!Number.isInteger(rate) || rate < 1 || rate > 600) throw new Error('RATE_LIMIT_PER_MIN must be a whole number from 1 to 600.');
  // A key must never travel in clear text. Plain http is accepted only for a proxy on this machine.
  const secure = (name, value) => {
    let u; try { u = new URL(value); } catch { throw new Error(`${name} is not a valid URL.`); }
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(u.hostname))) throw new Error(`${name} must start with https://.`);
    return value.replace(/\/$/, '');
  };
  const openaiBase = secure('OPENAI_BASE_URL', get('OPENAI_BASE_URL', 'https://us.api.openai.com/v1'));
  const timeoutSetting = get('OPENAI_TIMEOUT_MS');
  const timeoutMs = timeoutSetting === '' ? undefined : Number(timeoutSetting);
  if (timeoutMs !== undefined && (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 2147483647)) throw new Error('OPENAI_TIMEOUT_MS must be a whole number from 1 to 2147483647.');
  const dbxHost = provider === 'databricks' ? secure('DATABRICKS_HOST', get('DATABRICKS_HOST')) : get('DATABRICKS_HOST').replace(/\/$/, '');
  return {
    provider, port, host: managed ? '0.0.0.0' : '127.0.0.1', appOrigin, budgetUsd: budget,
    openai: { key: openaiKey, base: openaiBase, timeoutMs, fast: get('OPENAI_MODEL_FAST', 'gpt-6.1-terra'), deep: get('OPENAI_MODEL_DEEP', 'gpt-6.2-sol') },
    databricks: { host: dbxHost, token: dbxToken, model: get('DATABRICKS_MODEL') },
    origins: [...new Set([appOrigin, ...get('ALLOWED_ORIGINS', managed ? '' : 'http://127.0.0.1:5173,http://localhost:5173').split(',').map(s => s.trim())].filter(Boolean))],
    allowNullOrigin: !managed && get('ALLOW_NULL_ORIGIN', '0') === '1',
    ratePerMin: rate,
    researchDomains: get('RESEARCH_DOMAINS').split(',').map(s => s.trim()).filter(Boolean),
    experienceDir: resolve(ROOT, get('EXPERIENCE_DIR', '..')),
    dataDir: resolve(ROOT, 'data'), promptsDir: resolve(ROOT, 'prompts')
  };
}
