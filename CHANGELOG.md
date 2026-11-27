# Changelog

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
