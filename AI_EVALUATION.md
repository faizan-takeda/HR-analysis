# Intelligence evaluation

- The service logic, prompts, schemas and the four endpoints (`/api/ask`, `/api/pressure`, `/api/challenge`, `/api/research` + `/refresh`) are unchanged. Three small changes: it can be mounted inside the single server, it finds the content list in `app/index.html`, and the default content folder is the project root.
- Its 25 tests pass after those changes (mock and simulated-provider tests).
- Through the browser in demo mode the end-to-end test confirmed: an authored question returns the authored answer and is labelled "Authored answer"; a free question is answered and labelled "Demo answer · no model called"; conversation history is sent; pressure-test and challenge return grounded text with evidence ids; research refresh returns items marked "Unreviewed".
- **Not tested:** any live provider. No OpenAI or Databricks credential was available, so live answer quality, latency, cost and the configured model names are unverified. Run `npm run check` with your key before a live demonstration.
- Live answers are spoken only if "Read unrecorded text with this device's voice" is on; otherwise they appear as timed subtitles. Recorded voices exist only for canonical text.
- The response contract was not extended (no takeaway/implication/animation fields). The interface derives character animation from who is speaking.
