# Takeda 2030 · Hirameki — From inspiration to action

**Databricks Apps deployment:** See [DEPLOY_DATABRICKS.md](DEPLOY_DATABRICKS.md). This edition retains the original compiled frontend and local launchers.

A guided walk through a reconstructed Hirameki Garden. Nine places, seven decisions about how Takeda chooses, discovers, deploys, grows, leads and recognizes exceptional people. It plays by itself like a short film, and you can stop it anywhere to make a different call, change the circumstances or ask a character a question.

## Start

1. Install [Node.js 20 or newer](https://nodejs.org) (nothing else).
2. Double-click **Start Takeda.cmd** (Windows) or **Start Takeda.command** (Mac), or run `node start.mjs`.
3. The browser opens `http://127.0.0.1:5173/`. Choose **Begin the guided journey**.

No `npm install` is needed to run: the built app is in `dist/`. Close the window or press Ctrl+C to stop. Nothing leaves the computer in the default (demo) mode.

## Three ways in

| | What it is |
|---|---|
| **Guided journey** | About ten minutes, five essential places. Narration and voices play automatically; at each decision a visible countdown takes the proposed call unless you choose. |
| **Explore & learn** | All nine places. The story still plays by itself but waits for your decision. Walk freely, or open the whole-garden view and click a place. |
| **Evidence & action** | The seven propositions, the plan, 13 measures, 55 sources, executive challenge and research on ordinary pages. Works without 3D. |

## Controls (all visible on screen)

- **Play / Pause, Back, Next** at the bottom; the dots are the steps of the current place and can be clicked.
- **Your journey** on the left: click any place. **Whole garden** shows clickable labels; **Walk around** lets you click the ground or use W A S D; **Garden film** plays the supplied reference film.
- Drag to look around, scroll to zoom. Name tags above people open a question box.
- Keys: Space play/pause · ← → step · Shift ← → place · 1–9 place · M whole garden · G walk · Esc close.
- **Settings**: four volume sliders, subtitles, reduced motion, picture quality.

## Live AI (optional)

Default is demo mode: your own questions are matched to authored answers and labelled "Demo answer". For live answers copy `.env.example` to `.env`, set `PROVIDER=openai` (or `databricks`) and an authorized key, then run `npm run check` to confirm the model names work with your account. The key stays in the local server; the browser never receives it. See `SECURITY_NOTES.md` and `AI_EVALUATION.md`.

## Folders

```
start.mjs, Start Takeda.*   one-command launcher
dist/                       the built page and code that are served (generated from app/)
content/                    canonical strategy content — byte-identical to the approved baseline
app/                        source: Vite + Three.js + Preact (src/world = garden, src/story = autoplay, src/ui = interface)
app/public/assets/          people, motion, voices, textures, sound, film — served directly at /assets
server/server.mjs           one loopback address: app + /content + /api (intelligence)
intelligence/               the existing AI service (mock, OpenAI, Databricks), mounted under /api
pipeline/                   build-time scripts that produced avatars, animation packs, voices and manifests
tests/, qa/                 regression tests, browser end-to-end test, screenshot harness, screenshots
docs/baseline/              the previous build's manifest and audits, kept for comparison
```

## Develop, test, rebuild

```
npm test                                   # 21 regression tests + 25 intelligence tests (Node only)
npm --prefix app install && npm run build:frontend  # rebuild dist/ after changing app/
PLAYWRIGHT=/path/to/node_modules/playwright npm run qa   # browser end-to-end test (needs Playwright + Chromium)
```

Read `KNOWN_LIMITATIONS.md` before showing this to an audience: performance on real hardware and sound have not been checked by a person.
