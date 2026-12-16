# Security notes

- **Local / managed binding.** Local operation still binds to 127.0.0.1 and rejects non-local Host headers. Databricks Apps uses its managed port and 0.0.0.0 behind the authenticated gateway; the configured app URL and matching forwarded host are recognized, along with the container’s own readiness addresses. Do not expose this process directly to an untrusted network.
- **One origin.** The app and API share the same address. Managed mode derives its allowed origin from DATABRICKS_APP_URL and rejects foreign browser origins (403); local origin behaviour is preserved. This is tested.
- **No secrets in the package.** No `.env` is shipped and a test scans source and documents for key-like strings. `.env.example` contains no credential. If a key was ever present in an earlier package, rotate it.
- **Keys stay server-side.** With a live provider the key is supplied via a Databricks secret resource or local `.env`; `/health` and the browser never see it. Never commit a key to app.yaml.
- **Static files.** Paths are resolved inside `dist/` or `content/` only; traversal attempts return 404 (tested). Only GET and HEAD are served.
- **Content-Security-Policy** on pages: scripts and connections from self only, no remote origins. `brief.html` additionally allows its own inline script. WebAssembly is allowed because the mesh decoders need it.
- **External links** (evidence sources) open in a new tab with `noopener noreferrer`.
- **Inputs to the AI service** are length-limited and validated; request rate and spend limits from the existing service are unchanged.
- **Local storage** holds only sound settings, journey progress and your own reflection notes, on this device.
- **Not done:** no penetration test, no dependency audit beyond `npm install` defaults, no review by Takeda security. Build-time tools (FBX2glTF binary, Kokoro model) were downloaded from GitHub releases and are not shipped.
