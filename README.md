# Resonance

**Music. Characters. Memories.**

Add real songs, character performances, inner music and cinematic soundtracks to NovelAI stories. Resonance supplies text context for generation; it does not play audio.

**Browser companion and Native Bridge 0.9.3-alpha.** Save separate performance occurrences with source-linked musical memories that follow undo, redo and retry. Includes guest performers such as unnamed musicians, DJs and local bands. [Read the changelog](CHANGELOG.md).

![Resonance in the editor toolbar](docs/images/Resonance-desktop-toolbar-preview.png)

*Local interface reconstruction with sample data; not a live NovelAI screenshot.*

## Musical memory synchronization

**Ongoing music continuity:** after a completed Resonance turn, the Native Bridge keeps the same performance active for normal continuations. It records evidenced section changes and the lyric-reference lines already covered, omits those earlier lines from subsequent lyric hints, and tells the model to continue without replaying the opening after a paragraph or location heading. It retains performer profiles and updates the same performance memory. Undo, redo and retry follow the corresponding history state. Generation count is not converted into seconds or an invented song percentage. Use **End music continuity** or "/res-stop" to stop the guidance; an established ending or a later explicit day/year jump also ends the carried context. This tracking begins with performances submitted through the updated bridge. Older text alone cannot reconstruct an exact playhead.

Enable **Save musical memory to Lorebook** when inserting a performance. Each submitted performance gets a separate occurrence, even if the song or client event ID repeats. The entry records the scene header, participants and accepted narrative. When Grounded is available, its current story-clock snapshot is also recorded. Unspecified dates or venues stay unspecified.

New memories are linked to accepted source text and their music reference. Undo, redo, retry, history jumps and script reload reconcile those sources. A discarded or modified source makes only that occurrence inactive; redo can restore it. Retry reuses the occurrence while retaining its branch versions. A later performance of the same song gets its own entry.

After manually editing or deleting story text, use **Resonance → Sync musical memories**, or start the next normal continuation. Synchronization does not run on every keystroke. Source edits deactivate a stale memory instead of silently turning unrelated replacement prose into a new performance.

For entries saved by earlier Resonance versions, use **Adopt earlier Resonance memories** once. Recognizable legacy entries in **Musical Memories** keep their IDs and are matched to narrative text. Missing or ambiguous source text leaves them inactive. Other authored entries are unchanged. Legacy adoption can restore source-linked memories on redo; it cannot reconstruct all original retry settings from old text.

New source records and occurrence IDs persist with the story. Managed entries are deactivated rather than permanently deleted, preserving history recovery. This feature adds no model calls. Lorebook editing permission is required for synchronization.

## Download and install

Both parts are required:

For the easiest download, get the **[complete ZIP package](https://github.com/Calagar/Resonance/archive/refs/heads/main.zip)** and extract it. The importable `.naiscript` file and the Tampermonkey `.user.js` file are both in its top-level folder.

| Part | Version | File |
| --- | --- | --- |
| Native Bridge, imported inside NovelAI | 0.9.3-alpha | [Download .naiscript](https://raw.githubusercontent.com/Calagar/Resonance/main/Resonance-Native-Bridge.naiscript) |
| Browser companion, installed in Tampermonkey | 0.9.3-alpha | [Install .user.js](https://raw.githubusercontent.com/Calagar/Resonance/main/Resonance-for-NovelAI.user.js) |

1. Install Tampermonkey in your browser and allow it to run on novelai.net. In desktop Chrome, follow the [official userscript permission guide](https://www.tampermonkey.net/faq.php?locale=en&q=Q209).
2. Install the browser companion from the .user.js link. Keep one enabled copy.
3. Open NovelAI’s **User Scripts** window and import **Resonance-Native-Bridge.naiscript**. Enable it for your account or the intended story. Keep one enabled Native Bridge in the story.
4. Allow Lorebook editing when requested if you want to save musical memories. Open a Text Adventure story and reload NovelAI.
5. Open **Resonance** in the bottom editor toolbar. Choose a song and mode, optionally add characters, and write your action.
6. Click **Insert**. It prepares the command and attempts to switch SAY to DO automatically. Review it and press NovelAI’s **Send** to generate the scene.

The [illustrated user guide](docs/User-Guide.md) covers setup, participants, lyrics and Lorebook memories. [Magyar útmutató](docs/HASZNALAT-HU.md).

## Performers and festivals

- Choose **+ Add guest performer** for an unnamed musician, an unfamiliar DJ or a local band. Enter a description or stage name, select their instrument or role, and optionally set skill and playing style under **Performance profile**. Guest profiles apply to the current panel session. They can appear alongside Lorebook characters in the same scene.
- Add a performer and pick their instrument or role. Set their proficiency, reputation and playing style. A combined role gives each instrument or voice its own profile. The browser remembers profiles per story.
- Choose **Festival performance** or add a festival setting to a DJ or other performance scene. Use MusicBrainz to find an edition, or enter a festival manually. Enter the stage and story billing yourself. Imported venue details and performer credits depend on the edition’s MusicBrainz record.
- Use **Find a real artist** to add a person or band from MusicBrainz. Use **Past concert setlists** to browse setlist.fm by artist and optional year. Setlist results are references in the panel. Register your own key and save it through **Set setlist.fm API key** under **Past concert setlists**. [setlist.fm app settings](https://www.setlist.fm/settings/apps).

![Mira Vale’s acoustic guitar profile showing Professional skill, Locally known reputation and a fingerpicking style](docs/images/Resonance-guide-profile.jpg)

*Example from the current Resonance panel with sample data.*

[Illustrated walkthrough for performer profiles, festivals and setlist.fm](docs/User-Guide.md#performer-profiles-festivals-and-past-setlists) · [Képes magyar útmutató](docs/HASZNALAT-HU.md)

## DJ and random radio

- **DJ set / track transition** uses the selected song as the incoming track. Add the outgoing title and artist to keep both recordings in the submitted DO action.
- **Random radio show** is off by default. In the Resonance panel, choose **Turn on**, then press NovelAI’s **Send** to apply it to the current story. Later continuations can include an occasional track or host introduction when a radio or stream is audible in the scene. To turn it off, choose **Turn off** and press **Send** again.

## Android phone: Firefox + Tampermonkey

The maintainer confirmed the 0.7.19-alpha setup on a physical Android phone on 27 November 2026.

1. In **Firefox for Android**, open **Extensions / Add-ons** and install [Tampermonkey by Jan Biniok](https://addons.mozilla.org/en-US/android/addon/tampermonkey/).
2. Open Tampermonkey’s dashboard, create a script and replace the template with the complete [Resonance browser companion](https://raw.githubusercontent.com/Calagar/Resonance/main/Resonance-for-NovelAI.user.js). Save it, keep one copy enabled and allow it to run on **novelai.net**.
3. Open NovelAI in that same Firefox browser. Enable **Native Bridge 0.9.3-alpha** for the story, importing the supplied `.naiscript` file if needed, then reload the page.
4. Open a **Text Adventure** story. Tap the **waveform icon after SAY**, choose a song and write your action. Tap **Insert**, review the command, then tap NovelAI’s **Send**.

The icon stays beside SAY on narrow screens. See the [illustrated phone instructions](docs/User-Guide.md#07-use-resonance-on-a-phone) for the full setup. iPhone Safari instructions are also provided, but that configuration has not yet been validated.

## Features

- MusicBrainz recording search and LRCLIB lyrics lookup.
- Music modes include DJ transitions, karaoke, live performance, festival performance, **Music in the mind** and **Cinematic soundtrack**.
- The submitted DO action keeps the title and artist as a bracketed music reference.
- Lorebook character detection, category filtering and accent-insensitive character search.
- Optional participants and musical roles; no automatic synthetic Player.
- English first-person DO narration becomes second person: **I am → You are**, **I was → You were**, **my → your**, **myself → yourself**. Quoted dialogue is preserved.
- Completed musical scenes can be saved under **Musical Memories** in the Lorebook.
- A labeled toolbar button that stays hidden until its toolbar is ready. The launcher sits directly after SAY. In the mobile toolbar or when space is limited, it collapses to a 44-pixel icon in the same row. The full label returns when space is available.

Inner music is private to the established experiencer. Cinematic soundtrack is background score for narration; the characters cannot hear it. With supplied lyrics, the Native Bridge requests one fitting fragment of at most 10 quoted words. The generated prose depends on the model following those instructions.

## Optional support

The **Buy Me a Coffee** button sits below Insert, aligned to the right. Support is optional.

![Buy Me a Coffee button below Insert](docs/images/Resonance-support-button-preview.png)

[Support Adam Sas on Buy Me a Coffee](https://buymeacoffee.com/calagar).

## Known issues

- If the editor is remounting or the DO field is unavailable, **Insert** can show a message. Select **DO** manually and reopen the panel if auto-switching fails. The earlier report involving a second song still needs live retesting.
- Live NovelAI generation with 0.9.3-alpha remains unverified.
- MusicBrainz/LRCLIB availability and lyric coverage depend on those services. Choose another recording or continue without lyrics if needed.

For a bug report, include the browser, Native Bridge version, Tampermonkey script version, current DO/SAY mode, and steps to reproduce. Private story or Lorebook content is not needed.

## Local checks

No package dependencies are required. With a recent Node.js installation, run:

```sh
npm test
```

The current checks validate script syntax and metadata, first-person conversion, DO music references, DJ transition context, performer profiles, festival credits, setlist.fm credential handling, radio pacing and simulated Lorebook lifecycle behavior. The 0.7.19-alpha toolbar fixture results are recorded in the changelog.

## License and credits

Created by **Adam Sas**. Copyright 2026.

The scripts and accompanying project materials are available under the **[PolyForm Noncommercial License 1.0.0](LICENSE)** (SPDX: `PolyForm-Noncommercial-1.0.0`). Use, modification and redistribution are allowed for the purposes permitted by those terms. See the complete license and [copyright notice](NOTICE). Commercial licensing requests can be directed to the author.

Resonance is an independent companion project. NovelAI, Tampermonkey, MusicBrainz, LRCLIB, setlist.fm, music and lyrics remain subject to their respective owners’ rights and terms. No songs or lyrics are bundled with this repository.
