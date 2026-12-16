# Test report

Run on 15 December 2026 from a clean extraction of the delivered ZIP. Node.js 22, Linux, headless Chromium (Playwright) with software rendering.

## Results

| Suite | Result | What it covers |
|---|---|---|
| Regression tests (`node --test tests/*.test.*`) | **21 of 21 pass** | Original content cross-reference tests; byte-identity of the 15 content files against the baseline; inventory 9/7/22/21/66/44/55/13; every character has a distinct avatar, voice and portrait; every voice recording maps to a canonical line; no key-like strings and no `.env`; single-address server (static files, traversal, Host header, methods, cross-origin API, demo-mode endpoints) |
| Intelligence tests (`npm --prefix intelligence test`) | **25 of 25 pass** | Unchanged suite: mock and simulated-provider behaviour, validation, budget, rate limits |
| Browser end-to-end (`qa/e2e.cjs`) | **46 of 46 pass** | See below. Results are written to `qa/e2e-results.json` |
| Launcher | starts, `/health` reports demo mode, page and media return 200 | `node start.mjs` from the extracted folder |

### Browser end-to-end checks
Guided journey begins on one click and unlocks sound; cover content appears by itself; the journey advances by itself to the next essential place; each person speaks in turn with a subtitle; four people are on stage at Innovation Island; the decision shows a countdown and takes the proposed call; outcome, meters, insight, proposal and evidence reveal by themselves; pause, Space, labelled transport buttons; every button has a name; explore mode waits for a decision; choosing an option shows its authored outcome; changing circumstances resets and replays; authored question → authored answer; own question → demo answer with history; pressure-test; evidence sheet with canonical title and safe link; **all 66 situation × option outcomes and all situation lines match the authored text on screen**; plan place; whole-garden labels; walk mode; garden film; Evidence & action tabs (55 sources, search, 13 measures, plan tables, challenge, research, my journey); no-WebGL fallback; phone width without sideways scrolling; printable brief; no console or page errors.

This test runs with reduced motion and shortened waits and does not draw frames. It proves logic and content, not appearance or timing.

## Visual checks (`qa/shot.cjs`, pictures in `qa/screenshots/`)

Stills were captured of all nine places, a speaker close-up with post-processing, the seated scene, the whole-garden view, one frame in mid-flight, and a forced face-shape test. A separate stepped simulation confirmed that a real (non-reduced) flight starts, leads with the butterfly and completes.

Defects found this way and fixed:
1. Rock and flower models failed to load (missing mesh decoder).
2. Gravel walks were drawn mirrored relative to where the lawn was cleared.
3. Blinking and mouth shapes were silently not applied to any avatar (shape names were lost during optimisation). Repaired in all 22 files; eyes closing and mouth opening confirmed in `14-face-shapes-check.jpg`.
4. Boulders floated in front of the waterfall.
5. The Vision Dome arch was cropped by the camera; a lantern and a flower column stood in sight lines; side benches fell outside the seated shot.
6. Cherry blossom rendered lilac.
7. The title card stayed on screen in the whole-garden view.

Changed after the last picture was taken and **not re-captured**: softer mouth movement; title-card fix; media served from `app/public` instead of a copy in `dist` (covered by the end-to-end run, not by a new picture). The garden film viewer was opened in the end-to-end test but the video was not played.

## Not tested

- Frame rate, memory and load time on any real graphics hardware.
- Sound of any kind, by ear. Lip movement against real audio.
- Real-time motion as video.
- Chrome, Edge, Safari or Firefox with a person at the keyboard; touch devices in 3D.
- Any live AI provider.
- Screen readers; colour contrast.
- The 55 source links (not opened).

## Rerun

```
npm test
PLAYWRIGHT=/path/to/node_modules/playwright node qa/e2e.cjs
SHARP=/path/to/node_modules/sharp PLAYWRIGHT=/path/to/node_modules/playwright node qa/shot.cjs qa/screenshots st:choose st:deploy:speak-0
```
