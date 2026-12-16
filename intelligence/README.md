# Takeda 2030 intelligence

The optional thinking layer behind the Takeda 2030 experience. It lives in its own folder so it can be changed, replaced or switched off without touching the experience.

The service and setup check use the project-root `.env` if present; otherwise
they use this folder's `.env`. Environment variables take precedence. Both
OpenAI model tiers call the same `OPENAI_BASE_URL`. Set `OPENAI_TIMEOUT_MS` to
limit an OpenAI completion, including any research request retry. When using
a non-default `PORT`, use the root launcher so the page connects to that port.

It does four things, and nothing else:

| What | Where it shows up | Endpoint |
|---|---|---|
| Lets a leader ask any person in a decision room a question of their own, in character | The box under each speech panel | `POST /api/ask` |
| Pressure-tests the reason behind a leader's call | "Pressure-test my reasoning" after a decision | `POST /api/pressure` |
| Answers a hard question from a CEO, CFO, CTO, International or HR lens, using only the plan and the evidence | "Your questions" on the plan page | `POST /api/challenge` |
| Searches the web for recent developments and keeps only pages the search really returned | Evidence, then Latest | `POST /api/research/refresh`, `GET /api/research` |

Without it, the experience works the same. The AI chip in the header simply does not appear.

## Start it in two minutes

You need Node 20 or later. There is nothing to install.

```bash
cd takeda-2030-intelligence
npm run demo        # demo mode: no key, no cost, no model called
```

Then serve the experience in another terminal and open it:

```bash
cd ../takeda-2030-experience
npm start           # http://127.0.0.1:5173
```

A small chip reading "Intelligence · demo" appears in the header. Demo mode answers only from the prepared questions. It exists so you can see the full flow before connecting a model.

### With OpenAI (the $15 demo credit)

```bash
cp .env.example .env
# open .env and set OPENAI_API_KEY=...   (leave PROVIDER empty)
npm run check -- --live     # one tiny real call, to prove the key works
npm start
```

Defaults: the fast model `gpt-6.1-terra` for questions and critiques (about $1 per million input tokens and $5 per million output), and `gpt-6.2-sol` for web research. Change `OPENAI_MODEL_FAST` and `OPENAI_MODEL_DEEP` in `.env` whenever you like. Prices are in `src/config.js`. A model missing from that table is priced high on purpose, so the guard errs on the safe side.

Rough cost on the defaults: a question or critique is well under half a cent. A research refresh is the expensive one: up to six searches at $0.01 each plus reading, so expect 10 to 30 cents. It is limited to once per ten minutes.

### With Databricks

```bash
# in .env
PROVIDER=databricks
DATABRICKS_HOST=https://<workspace>.cloud.databricks.com
DATABRICKS_TOKEN=...
DATABRICKS_MODEL=<serving endpoint name>
```

Questions, critiques and hard questions work. Web research does not: Databricks has no hosted search in this path, so research needs `PROVIDER=openai`. The Databricks route is written to the documented OpenAI-compatible chat endpoint and tested with a stand-in server. It has not been run against a live workspace.

## Spend guard

`BUDGET_USD` (default 12) is a hard stop. Before each call the service holds back a worst-case estimate, so calls running at once cannot all slip under the limit. What was actually used is added to `data/usage.json` afterwards, including calls that were paid for and then failed. Restarting does not reset it. At the limit the service answers "The spend limit is reached" and the experience shows that message. `/health` reports spend so far.

## Where to change things

| To change | Edit | Restart? |
|---|---|---|
| How people answer, how critiques sound, house rules | `prompts/*.md` | No, read on every call |
| What the model may know | The experience content itself (`../takeda-2030-experience/content`) | No, reloaded every two seconds |
| Output shapes | `src/schemas.js` | Yes |
| One task's logic (inputs, checks, demo answer) | `src/tasks/<task>.js` | Yes |
| Add a model provider | A new file in `src/providers/` with `complete()`, then one line in `src/llm.js` | Yes |
| Prices, limits, defaults | `src/config.js` and `.env` | Yes |

The experience never imports from this folder, and this folder only reads the experience's content. Either side can be rewritten without breaking the other, as long as the endpoints above keep their shapes.

## How it keeps answers honest

- The model is told to use only the grounding it is given, and the grounding is built from the same evidence library leaders can open. Evidence ids it cites are checked against that library. Unknown ids are dropped.
- Text a person types goes in the user message, fenced between `<<<` and `>>>`, with those marks stripped from the text first. It is never placed in the system prompt.
- Research items are kept only if the search actually returned that page, the link is `https`, and it carries no embedded sign-in. Everything the model writes is labelled "Generated by the intelligence layer" in the experience.
- Characters, scenarios and numbers inside the seven decisions are fictional, and the prompts say so.

## Security

- Listens on `127.0.0.1` only. There is no setting to change that.
- Rejects any `Host` other than `127.0.0.1:<port>` or `localhost:<port>` (DNS rebinding) and any browser `Origin` not in `ALLOWED_ORIGINS`.
- A page opened by double-click (`file://`) is refused unless you set `ALLOW_NULL_ORIGIN=1`. Prefer `npm start` in the experience folder instead.
- The key is read from `.env` or the environment, sent only to the provider, never logged and never returned. Provider error text stays in the server log, with the key masked, and never reaches the page. `.env` is git-ignored.
- Provider URLs must be `https` (or a loopback proxy). Requests are limited to 8 KB, 20 a minute by default, and the process has request timeouts.
- The experience content is JavaScript and is run to be read. Point `EXPERIENCE_DIR` only at a folder you trust.

## Tests

```bash
npm test      # 23 tests, no network, no key
```

They cover the endpoints, input limits, origin and host checks, the spend guard (including concurrent calls and failed paid calls), research link checks, prompt fencing and both providers with stand-in servers.

**What has not been tested:** a live call to OpenAI or Databricks. No key was available when this was built. The request and response handling follows the providers' published documentation, and `npm run check -- --live` is the first thing to run once a key is in `.env`. If the provider rejects a request shape, the error message names the status, and the server log has the detail.
