# Changelog

## Native Bridge 0.9.5-alpha + companion 0.9.4-alpha — fixes

Update both components. Tampermonkey only offers the companion update because its version number changed.

- Companion: DO actions keep the selected song title, artist, outgoing track and performer names unchanged when converting to second person ("Stand By Me" no longer becomes "Stand By You"). Place nouns such as "the old mine" and the abbreviation "i.e." are also kept.
- Bridge: receive the Grounded story clock through script messaging. Script storage is separate per script, so the previous lookup never found Grounded's clock. Requires the matching Grounded update.
- Bridge: character detection no longer treats English "no" (Hungarian "nő" without accents) or historical ages ("a dark age") as person evidence, so places are not offered as performers. Hungarian "nő" and "férfi" are still recognized.
- Bridge: Retry restores the music event after a page reload even when musical memory saving is off.
- Bridge: keep at most 30 stored versions per musical memory occurrence instead of growing without limit.
- Bridge: the random radio toast uses an explicit status type, and an ongoing performance always clears its per-turn bookkeeping.

## Native Bridge 0.9.4-alpha + companion 0.9.3-alpha — 2026-12-04

This release promotes the tested Native Bridge 0.9.4-dev.3 implementation with an alpha version label and publishes companion 0.9.3-alpha. The previous public pairing was companion 0.9.1-alpha / Native Bridge 0.9.0-alpha. Update both components.

### Musical memories and ongoing performances

- Save separate performance occurrences, so the same song at different places or times has independent records. Accepted continuation passages update the ongoing occurrence.
- Associate managed memories with narrative sources and reconcile them through Undo, Redo, Retry, manual edits and history navigation. Removed sources become inactive records; older unlinked memories have an explicit adoption path.
- Keep an ongoing performance active without requiring repeated insertion. Retain performer profiles, track supported section/ending evidence, and omit previously covered lyric-reference lines from later hints. Do not invent a playhead from generation count.
- Separate venue information from explicit date/time headings and retain suitable source references. Recognized endings and supported long time transitions stop carried music. Add End music continuity and /res-stop controls.

### Performers, DJ and radio behavior

- Add guest performers outside the Lorebook, including unnamed musicians, visiting DJs and local bands. Keep musical ability, reputation and style separate for each instrument or role; combined roles retain individual profiles.
- Improve DJ transition, instrumental and humming continuation guidance without requesting lyric quotations. Keep outgoing and incoming recordings distinct.
- Preserve event, radio and progress state during native control-only handoffs. Radio remains optional and limited to eligible audible scenes; inner music and cinematic score remain distinct experiences.

### Fixes and compatibility

- Handle a missing previous history node during Retry instead of rejecting onHistoryNavigated. Prevent delayed older navigation callbacks from restoring unrelated cached music.
- Read accepted document additions before saving memories or advancing music. A raw response corrected or withheld by another script is not saved as the final musical event. This supports Grounded's experimental reply checking.
- Distinguish actual music events from dialogue, conditions, recollections and future plans. Avoid mistaking an ordinary ship bridge for a musical section.
- Improve source-edit invalidation and omit matched known lyric quotations from managed memory text while preserving the original narrative.
- Expand the English [illustrated guide](docs/User-Guide.md) with guest profiles, instrument skills, festivals, personal setlist.fm key setup, DJ/radio use, manual tracks and source-linked memory troubleshooting. Add actual fictional-audit screenshots alongside labeled earlier previews.

### Verification and alpha notes

36 Node runner results, 11 lifecycle scenarios, 23 DO conversion cases and syntax/parser checks passed. Scoped GLM/Xialong tests saved a fictional guest performance, saved corrected accepted prose and restored one occurrence's passage count through Undo/Redo. The companion was loaded directly in that isolated audit browser; a fresh complete Tampermonkey setup, authenticated APIs and every script order were not all retested. See the [verification report](docs/TEST-REPORT.md).

## 0.9.1-alpha

- Add a **Set setlist.fm API key** button inside **Past concert setlists**, so it is accessible directly from the NovelAI editor. The button opens a prompt and shows whether a key is saved. This update requires only the browser companion.

## 0.9.0-alpha

### Added

- Set each character’s proficiency, reputation and playing style independently for each instrument or musical role. Combined roles have separate profiles, and the browser remembers profiles within each story.
- Set a performance at a fictional or real festival, including DJ performances. Enter the edition, venue, stage and slot manually, or look up an edition in MusicBrainz for its date, documented venue and available credits.
- Add real artists to the scene using MusicBrainz artist search. The Native Bridge distinguishes documented performers from fictional billing and keeps character proficiency separate from reputation.
- Browse past concerts and song lists by artist and optional year. Each user supplies their own setlist.fm key through the Tampermonkey menu. Setlist.fm results stay in the reference panel.

### Verification

Local checks cover separate instrument settings, the festival and DJ prompts, private credential configuration and the outgoing setlist.fm request. Live NovelAI generation and authenticated setlist.fm lookup remain unverified.

## 0.8 alpha — 2026-11-30

**Tampermonkey companion 0.8.0-alpha · Native Bridge 0.8.2-alpha**

### Added

- **DJ set and track transition.** Choose an incoming track and optionally enter the outgoing track and artist. Both tracks are kept in the submitted DO text. New participant roles include DJ, MC and sound engineer.
- **Five more music modes.** Dance floor, karaoke, rehearsal or soundcheck, live concert, and ceremony or procession.
- **Random radio show.** Turn it on per story from the Resonance panel. During later continuations, it can suggest a track from a 16-song rotation and one of five on-air moments where a radio or stream would be audible. Track suggestions have a cooldown and avoid consecutive repeats.

### Fixed

- Retain the title and artist in the submitted DO action, for example `You start playing. [Music reference: “Track Title” — Artist]`.
- Keep **Insert** available when the editor field is temporarily unavailable, so a click can report what is missing. Recheck track, role and action fields before writing the command.
- Guard radio hooks against missing continuity IDs when no radio run is active.
- Ship the Native Bridge with a short attribution header and the full license as line comments after the code. Confirmed that 0.8.2-alpha initializes after upgrading a NovelAI account script that reported an unterminated comment.

### Verification

Local checks cover DO conversion, DJ metadata and context, radio pacing and history, and the musical-memory lifecycle. Native Bridge import and startup were verified in NovelAI. Live generation with the new companion and modes has yet to be verified.

## 0.7.19-alpha — 2026-11-27

- Place Resonance directly after SAY in the native desktop and mobile toolbar groups.
- Collapse to a 44-pixel waveform icon in the mobile toolbar or when the full label would overflow; restore the label when space returns. Keep the icon beside SAY without a separate launcher row. Allow the native groups to reflow at extremely narrow widths and preserve overflow for native popup menus.
- Check 16 successive 320–1280 CSS-pixel size changes, editor-only width changes, icon clicks, popup bounds and delayed toolbar loading in local browser fixtures.
- Align the Native Bridge manifest, source header and displayed version with the companion at 0.7.19-alpha. Refresh the export timestamp; Native behavior is unchanged.
- Record the maintainer’s confirmation that Android Firefox + Tampermonkey works on a physical phone, reported on 27 November 2026. Add a short Android setup section to the README and update the illustrated guide. iPhone Safari and independent live generation testing remain unverified.

## 0.7.18-alpha — 2026-11-27

- Fix the toolbar button extending below the editor after resizing to a narrow window. Reserve the full height of the wrapped toolbar inside NovelAI’s column flex layout.
- Reproduce the original clipping with the live mobile toolbar structure and verify the fix through 14 successive 320–1280 CSS-pixel size changes, button clicks and popup bounds in a local browser fixture.
- Inspect the live, signed-in NovelAI desktop/mobile toolbar structure. Live companion execution, generation and physical phone operation remain unverified.
- Keep Native Bridge at 0.7.17-alpha; no Native update is needed for this layout fix.

## 0.7.17-alpha — 2026-11-27

- Place a larger Buy Me a Coffee button below Insert, aligned to the right.
- License the initial public release under PolyForm Noncommercial 1.0.0.
- Include the official license text, copyright notice, illustrated README and user guide.
- Keep the reported live-editor Insert issue documented as unresolved.

## 0.7.16-alpha — 2026-11-27

- Publish the Native Bridge as an importable .naiscript file and the Tampermonkey companion as .user.js.
- Add automatic SAY-to-DO switching for Insert, with a wait for the replacement action field.
- Convert English first-person DO narration to second person while preserving quoted dialogue.
- Include inner-music and cinematic-soundtrack modes, optional participants and roles, Lorebook character filtering, and streamed musical-memory saving.
- Mount the labeled button in the editor toolbar and keep it hidden during toolbar loading.
- Include an illustrated guide and local syntax, conversion and Native lifecycle checks.

Known issue: Insert remaining disabled for a later song has been reported in the live editor and remains under investigation.

