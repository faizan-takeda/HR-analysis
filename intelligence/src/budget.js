// A hard spend cap. Spend is written to data/usage.json so a restart cannot reset it.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { PRICES, FALLBACK_PRICE, SEARCH_CALL_USD } from './config.js';

export class BudgetError extends Error { constructor(m) { super(m); this.status = 402; } }

export function costOf(model, usage = {}, searchCalls = 0) {
  const [pin, pout] = PRICES[model] || FALLBACK_PRICE;
  return ((usage.input || 0) * pin + (usage.output || 0) * pout) / 1e6 + searchCalls * SEARCH_CALL_USD;
}

export function createBudget(cfg) {
  const file = join(cfg.dataDir, 'usage.json');
  let state = { spentUsd: 0, calls: 0, byTask: {} };
  if (existsSync(file)) { try { state = { ...state, ...JSON.parse(readFileSync(file, 'utf8')) }; } catch { /* start clean */ } }
  let reserved = 0; // room held by calls that are still running
  const save = () => { mkdirSync(cfg.dataDir, { recursive: true }); writeFileSync(file, JSON.stringify(state, null, 2)); };
  return {
    snapshot: () => ({ spentUsd: state.spentUsd, limitUsd: cfg.budgetUsd, calls: state.calls }),
    // Holds room for a call before it starts, so calls running at the same time cannot all slip under the cap.
    // Returns a function that gives the room back. Call it when the request ends, whatever happened.
    reserve(worstCaseUsd = 0.05) {
      if (state.spentUsd + reserved + worstCaseUsd > cfg.budgetUsd) throw new BudgetError(`The spend limit of $${cfg.budgetUsd.toFixed(2)} is reached. Raise BUDGET_USD in .env to continue.`);
      reserved += worstCaseUsd; let open = true;
      return () => { if (open) { open = false; reserved -= worstCaseUsd; } };
    },
    record(task, model, usage, searchCalls) {
      const c = costOf(model, usage, searchCalls);
      state.spentUsd += c; state.calls += 1; state.byTask[task] = (state.byTask[task] || 0) + c; save();
      return c;
    }
  };
}
