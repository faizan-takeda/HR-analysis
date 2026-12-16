// OpenAI Responses API. Structured output via text.format, optional hosted web search.
import { parseJson } from '../schemas.js';

export class ProviderError extends Error { constructor(m, status = 502) { super(m); this.status = status; } }

// What the page is told. The provider's own error text stays in the server log.
export const explain = (status, who = 'The provider') =>
  status === 401 || status === 403 ? 'The API key was refused.'
    : status === 429 ? `${who} is rate limiting or out of credit.`
      : status === 400 ? `${who} rejected the request. Check the model name in .env.`
        : status === 404 ? `${who} did not find that model or endpoint. Check .env.`
          : `${who} answered ${status}.`;

export function createOpenAI(cfg, fetchImpl = globalThis.fetch) {
  const key = cfg.openai.key;
  async function post(body, signal) {
    let r, text;
    try {
      r = await fetchImpl(cfg.openai.base + '/responses', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key }, body: JSON.stringify(body), signal: signal ?? AbortSignal.timeout(body.tools ? 280000 : 60000) });
      text = await r.text();
    } catch (e) { throw new ProviderError('Could not reach the model provider: ' + (e.name === 'TimeoutError' ? 'timed out' : 'network error')); }
    let json; try { json = JSON.parse(text); } catch { json = null; }
    return { ok: r.ok, status: r.status, json };
  }
  function read(json) {
    const items = json?.output || [], msg = items.filter(i => i.type === 'message').flatMap(i => i.content || []).filter(c => c.type === 'output_text');
    const text = msg.map(c => c.text).join('');
    const searches = items.filter(i => i.type === 'web_search_call');
    const cited = new Set(msg.flatMap(c => (c.annotations || []).filter(a => a.type === 'url_citation').map(a => a.url)));
    const seen = new Set(searches.flatMap(s => (s.action?.sources || []).map(x => x.url)).filter(Boolean));
    return { text, searchCalls: searches.length, sources: [...new Set([...cited, ...seen])], usage: { input: json?.usage?.input_tokens || 0, output: json?.usage?.output_tokens || 0 } };
  }
  return {
    name: 'openai',
    async complete({ model, system, user, schema, schemaName, maxTokens = 700, search }) {
      const body = { model, instructions: system, input: user, max_output_tokens: maxTokens, store: false, text: { format: { type: 'json_schema', name: schemaName, strict: true, schema } } };
      if (search) { body.tools = [{ type: 'web_search', ...(search.domains?.length ? { filters: { allowed_domains: search.domains } } : {}) }]; body.include = ['web_search_call.action.sources']; body.max_tool_calls = search.maxCalls || 6; }
      const deadline = cfg.openai.timeoutMs === undefined ? undefined : AbortSignal.timeout(cfg.openai.timeoutMs);
      let res = await post(body, deadline);
      if (!res.ok && res.status === 400 && search) {
        // Some model and tool combinations refuse a strict schema. Ask for plain JSON once and check it ourselves.
        delete body.text; body.instructions += '\nReturn only a JSON object that matches this schema: ' + JSON.stringify(schema);
        res = await post(body, deadline);
      }
      if (!res.ok) {
        console.error('[provider]', res.status, String(res.json?.error?.message || '').split(key).join('***').slice(0, 300));
        throw new ProviderError(explain(res.status), res.status === 429 ? 429 : 502);
      }
      const out = read(res.json);
      const paid = m => Object.assign(new ProviderError(m), { usage: out.usage, searchCalls: out.searchCalls });
      if (res.json?.status === 'incomplete') throw paid('The model ran out of room before finishing. Try again.');
      if ((res.json?.output || []).flatMap(i => i.content || []).some(c => c.type === 'refusal')) throw paid('The model declined to answer that.');
      let parsed; try { parsed = parseJson(out.text); } catch { throw paid('The model did not return a usable answer. Try again.'); }
      return { json: parsed, ...out, model };
    }
  };
}
