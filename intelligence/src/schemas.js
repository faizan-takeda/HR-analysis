// Output shapes the model must follow. Strict mode needs every property listed as required.
const str = { type: 'string' };
const strs = { type: 'array', items: str };
const obj = (properties) => ({ type: 'object', additionalProperties: false, required: Object.keys(properties), properties });

export const SCHEMAS = {
  ask: obj({ answer: str, refs: strs }),
  pressure: obj({ critique: str, whatWouldChange: str, refs: strs }),
  challenge: obj({ answer: str, unknowns: strs, refs: strs }),
  research: obj({
    items: { type: 'array', items: obj({ title: str, summary: str, why: str, url: str, source: str, date: str }) }
  })
};

// Checks a parsed model answer against a schema. Returns an error string or null.
export function validate(schema, value, path = 'answer') {
  if (schema.type === 'string') return typeof value === 'string' ? null : `${path} must be text`;
  if (schema.type === 'array') {
    if (!Array.isArray(value)) return `${path} must be a list`;
    for (let i = 0; i < value.length; i++) { const e = validate(schema.items, value[i], `${path}[${i}]`); if (e) return e; }
    return null;
  }
  if (schema.type === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return `${path} must be an object`;
    for (const k of schema.required) { if (!(k in value)) return `${path}.${k} is missing`; const e = validate(schema.properties[k], value[k], `${path}.${k}`); if (e) return e; }
  }
  return null;
}

// Pulls JSON out of a model reply that may have wrapped it in prose or a code fence.
export function parseJson(text) {
  if (typeof text !== 'string') throw new Error('The model returned no text.');
  const t = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
  try { return JSON.parse(t); } catch { /* fall through */ }
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) return JSON.parse(t.slice(a, b + 1));
  throw new Error('The model did not return JSON.');
}
