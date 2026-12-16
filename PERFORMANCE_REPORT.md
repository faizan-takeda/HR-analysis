# Performance report

## What was measured, and where

All runs were in headless Chromium with **software rendering (SwiftShader), one CPU core, no graphics card**. That environment draws this scene at roughly 20–35 seconds per frame, so **no frame-rate figure for real hardware exists**. Treat everything below as size and structure, not speed.

| Measure | Value | How |
|---|---|---|
| Time to the welcome screen (test tier, software rendering) | about 15 s | harness log |
| Triangles submitted per frame, lightest test tier | about 1.7 million (585 draw calls) | `renderer.info` |
| Tree triangles in that tier | about 0.83 million | sum over instances |
| Textures / geometries in memory | about 105 / 500 | `renderer.info` |
| Built code (`dist/`) | about 5 MB | file sizes |
| Media (`app/public/assets`) | 53 MB | file sizes |
| JavaScript | app 247 KB, three.js 579 KB, tree generator and its textures 4.0 MB | build output |
| People | 18.4 MB for 22 (loaded three or four at a time, on arrival) | file sizes |
| Voices | 13.1 MB, 223 clips, 36 minutes (loaded one clip at a time) | manifest |
| Motion clips | 4.6 MB (one pack per sex, loaded on first use) | file sizes |
| Environment textures and models | 5.4 MB | file sizes |

## Estimates (not measured)

- At "High" the scene is roughly three to four times the test tier: an estimated 3–4 million visible triangles, more with the shadow pass. This is comfortable for a dedicated GPU and may be too much for older integrated graphics.
- Guided journey length: about 8 minutes, summed from recorded clip durations plus fixed waits.

## What the app does about it

| Tier | Resolution cap | Shadows | Effects | Lawn | Trees |
|---|---|---|---|---|---|
| High | 1.5× | 4096 | bloom, depth of field | 100% | 100% |
| Balanced | 1× | 2048 | bloom | 55% | 80% |

- Every session starts on Balanced. High can be chosen in Settings. There is no lower tier: Balanced is the floor, and URL quality parameters are ignored outside automated test runs.
- If the frame rate stays under 24 for eight seconds while on High, it steps down to Balanced (resolution, shadows, effects). It never goes below Balanced. Lawn and tree density are set at load and do not change without a reload.
- People, voices and motion packs load on demand. Trees, lawn, rocks and flowers are instanced. Distant trees use a reduced form and cast no shadows.

## What to do on the target machine

1. Open the app in Chrome or Edge, start the guided journey, open Settings and note the picture quality it settled on after a minute.
2. If motion is not smooth on Balanced, reduce the Balanced density values in `app/src/world/engine.js`.
3. Report the laptop model and the tier; density per tier is one line each in `app/src/world/engine.js`.

Known cost centres if tuning is needed: tree and shrub leaf counts (`plants.js`), lawn instance count, the 4096 shadow map, and depth of field.
