# Changelog

## 0.9.3-alpha

- Keep an ongoing performance state across normal continuations. Track evidenced musical sections and covered lyric-reference lines, omit earlier lines from subsequent hints, preserve performer profiles, and discourage repeated intros or opening quotes within one response. Do not invent a seconds-based playhead or advance a section simply because another turn occurred.
- Update the same occurrence memory as the ongoing performance develops. Preserve progress on history navigation, skip cancelled or removed continuations, and target completed state writes at the captured generation node. Stop carried context on an established ending, explicit control, or a later large time transition. Verify these state transitions locally; no additional live model generation was used for the progression change.
- Store durable, source-linked musical memories per performance occurrence. Repeated songs at different venues or times remain distinct, even when a client reuses its event ID.
- Reconcile managed memories on undo, redo, retry, history jumps, reload and before the next normal continuation. Preserve original and replacement retry branches under one occurrence.
- Deactivate memories whose narrative, music reference or recorded location header was removed or changed. Later prose appended after a performance leaves the original source valid.
- Add **Sync musical memories** and **Adopt earlier Resonance memories**. Legacy adoption preserves entry IDs, requires recognizable previous Resonance output and leaves missing or ambiguous source matches inactive. Authored entries are preserved.
- Include available Grounded story-clock data without inventing unknown dates. Prevent Retry of an ordinary later continuation from restoring an older music event.
- Retain guest performers and existing per-instrument skill, festival and API settings. Local checks cover persistence, repeated songs, source deletion, branch restoration, legacy migration and existing music behavior. No live model generations were used for this update.
- In a separate NovelAI test story, adopt two legacy memories of the same test song, keep the missing performance inactive, restore it when source text is added, then verify automatic deactivation on Undo and reactivation on Redo. No model generation was used.

## 0.9.2-alpha

- Add **+ Add guest performer** under Participants / performers. Describe a street musician, unknown DJ or local band, and assign a role and musical profile directly.
- Mark guests as incidental performers in the Native Bridge context. Keep their scene description distinct from MusicBrainz identities and established character relationships.
- Keep guest skill and playing-style settings within the current panel session, independently of saved character profiles.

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
