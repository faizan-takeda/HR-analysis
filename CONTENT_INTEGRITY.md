# Content integrity

**Result: the canonical content is unchanged.** All 15 content files in `content/` are byte-identical to the approved baseline (SHA-256 compared by `tests/integrity.test.mjs`; hashes are in `CONTENT_MANIFEST.json`).

| Item | Baseline | This build |
|---|---|---|
| Chapters | 9 | 9 |
| Decision modules | 7 | 7 |
| Characters | 22 | 22 |
| Situations | 21 | 21 |
| Outcomes (situation × option) | 66 | 66 |
| Authored questions | 44 | 44 |
| Evidence entries | 55 (14 Takeda, 19 organizations, 22 research) | 55 |
| Measures | 13 | 13 |

How it is enforced
- The app loads the same files with plain `<script>` tags; `app/src/story/content.js` only reads them.
- The browser end-to-end test selected every one of the 66 situation × option pairs and compared the title and text on screen with the authored outcome, and compared every character line in all 21 situations.
- Voice recordings are generated from these files; a test checks that every recording id corresponds to a canonical line.

What did change
- `brief.html`: one string, the logo path (`assets/logo.png` → `assets/img/logo.png`). Nothing else.
- Presentation text that is new and not strategy content: interface labels, hints, the welcome screen, section headings such as "Why it matters" and "What we learn", the note under the outcome meters, and the reflection prompt. These live in `app/src/ui`.
- Narration reads canonical text only (title, opportunity, brief, situation note, outcome, insight, proposal). For speech only, three product names are respelled so the synthetic voice pronounces them; the on-screen text is untouched.

Mapping of chapters to places (a proposal of this project, not an official meaning of the landmarks)

People → Purpose Star · Choose → Cherry Blossom Tree · Discover → Digital Data Tree · Deploy → Innovation Island · Grow → Treehouse · Lead → Compass · Recognize → Conversation Garden (new seating area) · Stronger → Vision Dome · Our plan → Waterfall

Features of the previous build and where they are now

| Previous | Now |
|---|---|
| Executive journey | Guided journey (essential chapters, plays by itself) |
| Explore & learn | Explore & learn |
| Evidence & action, Our plan, Evidence | Evidence & action (seven tabs) |
| Conversation with characters | Question chips and a question box on every person, plus name tags in the scene |
| Pressure-test, challenge, research | Under the outcome; "Challenge the plan"; "New research" |
| Walk, Overview | Walk around, Whole garden |
| Original garden film | Garden film |
| Printable brief | `brief.html`, linked from Evidence & action and the Waterfall |
| Hide UI | Close button on the story panel |
