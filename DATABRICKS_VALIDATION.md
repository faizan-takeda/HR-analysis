# Databricks deployment validation

## Changes made

- Added root `app.yaml` with managed Node command, OpenAI secret resource reference, existing models and readiness check.
- Renamed the optional development build script to `build:frontend` to prevent an unnecessary cloud rebuild. Root runtime has no external npm dependencies.
- Adapted server host/port and origin validation to the Databricks-managed runtime, preserving localhost operation outside managed mode.
- Added correct MP4 MIME type and single-range video serving for the existing video player.
- Updated deployment and security guidance; added managed-runtime integration tests.

## Verified locally

Executed `npm test` on Node 24.24.0 in Linux:

| Suite | Result |
|---|---|
| Original content, integrity and HTTP regression tests | 21/21 passed |
| Original AI/provider regression tests | 25/25 passed |
| New Databricks-simulation integration tests | 6/6 passed |
| Total | 52/52 passed |

The new tests cover platform port precedence, network binding, trusted public and forwarded host requests, readiness, foreign-origin rejection, asset serving and traversal rejection, video MIME/ranges, all intelligence routes in demo mode, and all live AI flows through a controlled local HTTP Responses-API simulator. They verify that the injected credential is forwarded only to the provider and not returned to the client.

Parsed the supplied YAML, verified the root manifest has no automatic build script, and checked all individual file sizes (largest: 7,766,511 bytes). Compared SHA-256 hashes of every file under `app/`, `dist/`, `content/` and `intelligence/prompts/` against the original archive: all 359 files are byte-identical. No 3D, UI, UX, scenarios, assets, audio, film, authored content or prompt changes.

## Remaining validation required

- No real Databricks workspace or approved OpenAI credential was available, so actual gateway headers, secret resolution, endpoint entitlement and live research were not tested against external services.
- The browser E2E suite from the original delivery reported 46/46 checks. A new browser run was attempted but the local Chromium launcher has no installed Chromium executable; the original results are retained and are not represented as a fresh run. Test on the actual Databricks URL in a corporate Chrome/Edge browser before wider sharing.
- As in the original application, the request quota is process-wide and state files (spend/research) are deployment-local. Configure durable provider-side quotas and cost governance; no additional database or scaling architecture was introduced.
- Refer to the original KNOWN_LIMITATIONS.md and ASSET_MANIFEST.json for the existing experience's limitations and asset licensing context.
