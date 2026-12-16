import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadConfig } from '../../src/config.js';

export const noFile = join(tmpdir(), 'no-such.env');
export function testConfig(overrides = {}, env = {}) {
  const cfg = loadConfig({ PROVIDER: 'mock', PORT: '0', ...env }, { envFile: noFile });
  return { ...cfg, dataDir: mkdtempSync(join(tmpdir(), 't2030-')), ...overrides };
}
export const json = (status, body) => ({ ok: status < 400, status, text: async () => JSON.stringify(body) });
