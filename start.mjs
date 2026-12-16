// One command starts everything: node start.mjs   (or double-click "Start Takeda")
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createUnified, ROOT } from './server/server.mjs';
import { warmSpeech, SPEECH_MODEL } from './server/speech.mjs';

if (Number(process.versions.node.split('.')[0]) < 20) { console.error('Node.js 20 or newer is needed. You have ' + process.version + '.'); process.exit(1); }
if (!existsSync(join(ROOT, 'dist', 'index.html'))) { console.error('The built app (dist/) is missing. Run:  npm --prefix app install  &&  npm --prefix app run build'); process.exit(1); }
let app;
try { app = createUnified(); } catch (e) { console.error('Cannot start: ' + e.message); process.exit(1); }
let port;
try { port = await app.listen(); } catch (e) { console.error(e.code === 'EADDRINUSE' ? 'Application port is already in use. Locally, close the other copy or set APP_PORT; on Databricks inspect the deployment logs.' : 'Cannot start: ' + e.message); process.exit(1); }
const url = app.cfg.appOrigin ? app.cfg.appOrigin + '/' : `http://127.0.0.1:${port}/`, p = app.cfg.provider;
console.log(`\n  Takeda 2030 · Hirameki is running\n  Open:          ${url}\n  Intelligence:  ${p === 'mock' ? 'demo mode (no model is called, nothing leaves this computer)' : `${p} · live model · spend limit $${app.cfg.budgetUsd.toFixed(2)}`}\n  Health check:  ${url}health\n  Stop:          press Ctrl+C or close this window\n`);
if (!process.env.NO_OPEN && !app.cfg.appOrigin) { const open = process.platform === 'win32' ? ['rundll32.exe', ['url.dll,FileProtocolHandler', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]]; execFile(open[0], open[1], err => { if (err) console.log('  (Could not open the browser automatically. Open the address above.)'); }); }
const stop = async () => { console.log('\nStopping…'); await app.close(); process.exit(0); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
warmSpeech().then(ok => console.log(`  Voices:        ${p === 'openai' ? `OpenAI ${SPEECH_MODEL}, backup ${ok ? 'local Kokoro' : 'subtitles'}` : ok ? 'local Kokoro' : 'subtitles only. For spoken answers run: npm install'}\n`));
