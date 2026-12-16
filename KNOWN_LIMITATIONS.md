# Known limitations

Read this before a demonstration. Items are ordered by how likely they are to matter.

## Not verified by a person or on real hardware
1. **Frame rate is unknown.** Everything was rendered in software (no graphics card) at roughly 30 seconds per frame. The scene is heavy: about 1.7 million triangles per frame in the lightest test setting, several million at "High". It chooses a starting quality from the graphics hardware and steps down automatically, but tree and lawn density are fixed at load; on a slow machine add `?quality=low` to the address. Try it on the target laptop first.
2. **Nobody has listened to it.** All 223 voice lines, the ambience mix, ducking, water-by-distance and timber sounds were generated and wired but never heard. Expect to adjust volumes. Synthetic voices may mispronounce names (ORZEYFUL, MIMRYLO, zasocitinib, Lucía, Jiho).
3. **Motion was checked only as still frames and a stepped simulation.** Camera flights, the butterfly, gestures, blinking and mouth movement have not been watched in real time. Mouth movement follows loudness, not phonemes, so it will look approximate.
4. **Browsers.** Tested only in headless Chromium. Chrome and Edge should behave the same; Safari and Firefox are untested. 3D on phones and tablets is untested (the Evidence & action pages were checked at phone width).
5. **Live AI was not tested.** No provider credential was available. Demo mode works end to end.

## Visual realism
6. People come from a library made around 2010. At conversation distance they read as real professionals; in close-up, skin, hair and hands look dated. Faces could not be matched to each character's name or background, and each body has one outfit.
7. People appear when you arrive at a place; they do not walk in or move between places. Seated speakers combine a seated lower body with standing arm gestures, so hands may occasionally pass through a lap or table.
8. The garden is a reconstruction from a 640×360 film, not the original assets. Landmarks are simplified, hills are plain at distance, there are no koi, and the waterfall cliff is smooth rock with boulders rather than modelled stone.
9. Trees are procedurally grown; from above their foliage cards can be visible.

## Behaviour
10. The guided journey is estimated at about 8 minutes from recorded durations; it has not been timed in a live run.
11. Pausing during a line stops it; Play restarts that line from the beginning.
12. Your own questions to characters have no recorded voice. They appear as timed subtitles, or are read by the device voice if you enable that in Settings.
13. Progress and notes are stored in this browser only. There is no sign-in and no learning-system reporting.
14. The AI response format was not extended; the interface does not show separate "takeaway" and "implication" fields.

## Evidence and assets
15. The 55 sources were not reopened or re-verified in this rebuild (see `REFERENCE_AUDIT.md`).
16. Some texture licences need confirmation before distribution outside Takeda, and one group requires attribution (see `ASSET_MANIFEST.json`).

## Testing gaps
17. The end-to-end test runs with reduced motion and shortened waits, without drawing frames. It proves the logic and content, not the look or the timing.
18. No screen-reader test and no colour-contrast audit. Every button has a name, subtitles are on by default, reduced motion is supported, and keyboard control was exercised.
19. No load, penetration or dependency-vulnerability testing.
20. The build-time pipeline scripts contain paths from the build machine.
