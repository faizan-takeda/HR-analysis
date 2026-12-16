# Architecture

Deployment edition: the local topology below is unchanged. On Databricks Apps, its managed HTTPS gateway fronts the same Node server on the platform-assigned port. See [DEPLOY_DATABRICKS.md](DEPLOY_DATABRICKS.md).

## What changed and why

| Before | Now | Reason |
|---|---|---|
| Hand-built primitive shapes, flat colours | Photographic sky light, textured terrain, grown trees with real bark and leaves, reflective water, rigged photo-textured people | "Cartoonish" was the main complaint |
| Content behind buttons | A story player that reveals and voices each place step by step | "It should be shown automatically" |
| Two processes, two ports, global scripts | One Node process, one address; ES modules bundled by Vite | Simpler to run and to secure |
| Three.js r150 global build, vanilla DOM | Three.js r170 modules, Preact interface, one small store | Maintainability, modern renderer features |

The canonical content files and the intelligence service's task logic were **not** rewritten.

## Runtime

```
Browser ── http://127.0.0.1:5173 ──► server/server.mjs
                                      ├─ /            dist/ (built page and code)
                                      ├─ /assets/*    app/public/assets/ (people, voices, textures, sound)
                                      ├─ /content/*   content/ (canonical, no-store)
                                      └─ /api/*, /health  → intelligence/src/server.js handler (same process)
```

## Front end (`app/src`)

- `world/` — everything three-dimensional. `layout.js` is the single source of positions, paths and terrain height. `engine.js` owns the renderer, quality tiers and post-processing (bloom, depth of field, ACES tone mapping). `sky.js` lights the scene from a captured HDR sky and draws cloud. `ground.js` is terrain, water and the waterfall. `plants.js` grows and instances trees, lawn, shrubs, flowers, rocks. `landmarks.js` builds the nine places. `characters.js` loads avatars, shares motion clips between bodies, and drives gaze, blinking and mouth shapes. `director.js` is the camera (flights, framed shots, orbit, walking). `audio.js` is the mixer. `butterfly.js` is the guide.
- `story/` — `content.js` is a read-only view over `window.T2030`. `player.js` turns a chapter into steps (arrive → situation → each person speaks → decision → outcome → insight → proposal → evidence) and runs them with cancellation, pause and jump. Outcomes come only from the authored table. `store.js` is one observable state object. `intel.js` calls `/api`.
- `ui/` — `App.jsx` (welcome, top bar, journey rail, minimap, story panel, subtitles, transport, in-world labels, evidence sheet, film) and `Library.jsx` (Evidence & action).

The world never imports the interface; the interface reaches the world through `app.world` and the player.

## Build-time pipeline (`pipeline/`, not needed to run)

- `avatars.py` + `avatar-optimize.mjs`: Microsoft Rocketbox FBX → GLB (FBX2glTF) → 30 named face shapes kept, WebP textures, meshopt compression (~0.8 MB per person).
- `anims.py` + `anim-pack.mjs`: 22 motion clips per sex → one compact binary pack each.
- `voice-lines.cjs` + `voices.py`: canonical lines → local Kokoro speech → MP3 + manifest. Text is read from `content/` at build time; no line is authored in the pipeline.
- `manifests.mjs`: writes `CONTENT_MANIFEST.json` and `ASSET_MANIFEST.json`.

Paths inside the Python scripts point at the build machine and need editing to rerun elsewhere.

## Key decisions

- **Shared animation across 22 bodies.** Clips store bone rotations only; vertical root motion is applied per body in code, so one clip set serves every avatar.
- **Seated talking** combines a seated lower body with a standing talk clip for the upper body.
- **Mouth movement is audio-driven** (loudness of the voice channel selects and scales mouth shapes). It is not phoneme-accurate.
- **Reduced motion** replaces flights with cuts; the story logic is identical, which is also how the end-to-end test runs quickly.
- **Quality** always starts on Balanced; High is optional in Settings and steps back to Balanced automatically if the frame rate stays low. Balanced is the floor.
