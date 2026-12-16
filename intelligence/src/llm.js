// One door for every model call: budget reservation, provider call, cost record, validation.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createOpenAI, ProviderError } from './providers/openai.js';
import { createDatabricks } from './providers/databricks.js';
import { createMock } from './providers/mock.js';
import { SCHEMAS, validate } from './schemas.js';
import { costOf } from './budget.js';

export function createLLM(cfg, budget, fetchImpl) {
  const live = cfg.provider !== 'mock';
  const provider = cfg.provider === 'openai' ? createOpenAI(cfg, fetchImpl) : cfg.provider === 'databricks' ? createDatabricks(cfg, fetchImpl) : createMock();
  const models = { fast: cfg.provider === 'openai' ? cfg.openai.fast : cfg.provider === 'databricks' ? cfg.databricks.model : 'demo', deep: cfg.provider === 'openai' ? cfg.openai.deep : cfg.provider === 'databricks' ? cfg.databricks.model : 'demo' };

  // Prompts live in prompts/*.md and are read on every call, so edits apply without a restart.
  const prompt = (name, vars = {}) => readFileSync(join(cfg.promptsDir, name + '.md'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => (vars[k] ?? ''));

  async function run({ task, tier = 'fast', system, user, maxTokens = 700, search, mock }) {
    const model = models[tier], schema = SCHEMAS[task];
    const release = live ? budget.reserve(search ? 0.3 : costOf(model, { input: 9000, output: maxTokens })) : () => {};
    try {
      let res;
      try { res = await provider.complete({ task, model, system, user, schema, schemaName: task, maxTokens, search, mock }); }
      catch (e) {
        // A call can cost money and still fail (cut off, refused, unreadable). Count what the provider reported.
        if (live && e.usage) budget.record(task, model, e.usage, e.searchCalls || 0);
        throw e;
      }
      const cost = live ? budget.record(task, model, res.usage, res.searchCalls) : 0;
      if (validate(schema, res.json)) throw new ProviderError('The model answer had the wrong shape. Try again.');
      return { ...res, cost };
    } finally { release(); }
  }
  return { run, prompt, provider: provider.name, models };
}
