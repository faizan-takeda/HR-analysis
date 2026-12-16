# Takeda Hirameki Garden — Databricks Apps deployment

This package is a branch-ready copy of the original Hirameki V3 application, adapted for native Databricks Apps. It serves the original precompiled frontend and all original media through one Node.js process. No frontend build is required on Databricks. Do not import the project as a notebook or run the desktop launchers in Databricks.

## 1. Push or upload the extracted files

Use the **contents of this extracted directory** as the root of your approved Git branch (for example, `hirameki-databricks`). The root must contain `app.yaml`, `package.json`, `start.mjs`, `dist/`, `app/public/`, `content/` and `intelligence/`. Do not upload the ZIP itself as the app source. Do not commit a real API key.

In the organization's private repository, create your deployment branch, copy these files into the branch, commit, and push using your organization's usual Git process. The package intentionally includes the original source, tests, and build tools for future maintenance as well as the prebuilt runtime. All files are below the documented 10 MB individual-file deployment limit.

## 2. Configure your API key (one-time setup)

The supplied `app.yaml` selects the existing OpenAI Responses API provider to preserve the existing live AI and web-research workflows. It references an app resource instead of storing a credential in Git.

Databricks Apps sets `OPENAI_BASE_URL` to `https://us.api.openai.com/v1`, matching [.env.example](.env.example) and the runtime default.

1. In Databricks, create a custom App (suggested name: `takeda-hirameki`).
2. Store the approved OpenAI API key in a Databricks secret scope (or use the existing approved secret).
3. In the App's settings/resources, add that secret as a **Secret** app resource. Name its resource key `hirameki-api-key`. The app's service principal needs access to the secret.
4. Keep the existing YAML entry:

   ```yaml
   - name: OPENAI_API_KEY
     valueFrom: hirameki-api-key
   ```

   If your app-resource key has a different name, change only `valueFrom` to that exact name. Rotate or replace the key in the secret scope; no code edit or Git commit is needed. **Do not place a real key directly in a YAML value**: it may be visible to people with configuration access or in Git history.

The two existing models are preconfigured as `gpt-6.1-terra` and `gpt-6.2-sol`. If your approved API project lacks access to either, adjust only the corresponding model or base URL in `app.yaml`. The endpoint must support the OpenAI Responses API, strict JSON schemas, and hosted web search for full feature parity. Secure workspace egress to the authorized API endpoint and confirm corporate data-handling approval before sending business material. A live provider actually receives the grounded prompt and submitted question.

**No key yet?** To deploy a credential-free demo instead, change `PROVIDER` to `mock` and remove the complete `OPENAI_API_KEY` env entry (both `name` and `valueFrom`). The UI and authored scenarios remain identical; generated responses are labeled demo and no external model is called. Restore both entries to enable live AI.

The existing optional Databricks provider is unchanged; it requires its own `DATABRICKS_MODEL` and securely injected `DATABRICKS_TOKEN`, and it does not support the live web-research action. The OpenAI provider is selected here specifically to retain that existing feature.

## 3. Deploy

**Git workflow:** Configure the App's approved Git repository, credential and branch, then deploy the branch with the application root selected. If your Databricks workspace uses workspace-backed Git folders instead, pull the branch into a workspace Git folder and choose that app root as the source. Databricks admin policies may require a Git-only deployment or a specific repository.

**Workspace folder alternative:** From the unpacked project root, use an authenticated Databricks CLI (replace the path):

```sh
databricks sync . /Workspace/Users/your-email@example.com/hirameki
databricks apps deploy takeda-hirameki --source-code-path /Workspace/Users/your-email@example.com/hirameki
```

Or upload the source files to the workspace and use the App's Deploy button with that folder. The App must already exist and the secret resource must already be configured when deploying in live mode.

The App's runtime automatically provides Node.js and the assigned port, URL and proxy. On every deploy Databricks runs the root `npm run build` script, which installs the frontend packages and rebuilds `dist/` from `app/src`, so source changes pushed to Git take effect on the next deploy. This needs outbound access to the npm registry (or your approved mirror) from Databricks. The YAML starts `node start.mjs` and suppresses browser launch. No Python, Spark, SQL warehouse, separate backend or GPU compute is required.

## 4. Verify after deployment

- Open the generated Databricks Apps HTTPS URL and check the application logs.
- Open `/health` through the app URL. In live mode expect `ok: true`, `mode: "live"`, `provider: "openai"`. This is a process/readiness check, not a paid model call.
- Open the garden and confirm the full-screen view, avatars, sound, scenario navigation and playable reference film. Browser graphics capability and network bandwidth affect the existing experience.
- Ask an unprepared character question, try a pressure test, use Executive Challenge, and refresh research. Confirm live labels, valid citations and no API errors. A successful health check alone does not verify model entitlement or egress.
- Test as a second approved Databricks user. Grant only appropriate group `CAN USE` access; avoid broad app sharing.
- Set the approved usage limits in YAML. The app's original request and budget controls are process-wide across users. Its usage/research JSON files are deployment-local and can reset on replacement/redeploy; use provider-level/project budget and quota controls for durable cost governance. Do not enable horizontal scaling until shared-state and rate-limit requirements are reviewed.
- If a provider rejects access, check the app's secret resource, model entitlement, outbound connectivity, and the configured base URL in Databricks. Do not print the secret. If the gateway reports 403, inspect the actual forwarded hostname and platform configuration instead of disabling validation.

No actual Takeda workspace, API key, model endpoint, or corporate network was available for this package's local integration tests.

## Local development is still available

```sh
node start.mjs
npm test
npm --prefix app ci
npm run build:frontend
```

The final two commands are only needed to preview a frontend rebuild locally; Databricks runs the same build automatically on deploy. The original desktop launchers still work; there is no managed-runtime binding or proxy allowance without Databricks-provided variables.

## Official documentation

- Databricks deploy: https://docs.databricks.com/aws/en/dev-tools/databricks-apps/deploy
- app.yaml: https://docs.databricks.com/aws/en/dev-tools/databricks-apps/app-runtime
- App runtime: https://docs.databricks.com/aws/en/dev-tools/databricks-apps/system-env
- Secret resource: https://docs.databricks.com/aws/en/dev-tools/databricks-apps/secrets
- Forwarded headers: https://docs.databricks.com/aws/en/dev-tools/databricks-apps/http-headers
