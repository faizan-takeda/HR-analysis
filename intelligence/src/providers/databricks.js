// Databricks Foundation Model APIs through the OpenAI-compatible chat endpoint.
// Databricks does not provide hosted web search here, so the research task needs the OpenAI provider.
import { parseJson } from '../schemas.js';
import { ProviderError, explain } from './openai.js';

export function createDatabricks(cfg, fetchImpl = globalThis.fetch) {
  const url = cfg.databricks.host + '/serving-endpoints/chat/completions', token = cfg.databricks.token;
  async function post(body) {
    let r;
    try { r = await fetchImpl(url, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify(body), signal: AbortSignal.timeout(60000) }); }
    catch (e) { throw new ProviderError('Could not reach Databricks: ' + (e.name === 'TimeoutError' ? 'timed out' : 'network error')); }
    const text = await r.text(); let json; try { json = JSON.parse(text); } catch { json = null; }
    return { ok: r.ok, status: r.status, json };
  }
  return {
    name: 'databricks', supportsSearch: false,
    async complete({ system, user, schema, schemaName, maxTokens = 700, search }) {
      if (search) throw new ProviderError('Web research needs PROVIDER=openai. Databricks has no hosted search here.', 501);
      const model = cfg.databricks.model;
      const messages = [{ role: 'system', content: system }, { role: 'user', content: user }];
      const base = { model, messages, max_tokens: maxTokens, temperature: 0.3 };
      let res = await post({ ...base, response_format: { type: 'json_schema', json_schema: { name: schemaName, schema, strict: true } } });
      if (!res.ok && res.status === 400) res = await post({ ...base, messages: [{ role: 'system', content: system + '\nReturn only a JSON object that matches this schema: ' + JSON.stringify(schema) }, messages[1]] });
      if (!res.ok) {
        console.error('[provider]', res.status, String(res.json?.message || '').split(token).join('***').slice(0, 300));
        throw new ProviderError(explain(res.status, 'Databricks'), res.status === 429 ? 429 : 502);
      }
      const usage = { input: res.json?.usage?.prompt_tokens || 0, output: res.json?.usage?.completion_tokens || 0 };
      const content = res.json?.choices?.[0]?.message?.content;
      let parsed;
      try { parsed = parseJson(Array.isArray(content) ? content.map(p => p.text || '').join('') : content); }
      catch { throw Object.assign(new ProviderError('The model did not return a usable answer. Try again.'), { usage, searchCalls: 0 }); }
      return { json: parsed, text: '', searchCalls: 0, sources: [], usage, model };
    }
  };
}
