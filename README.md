# Resonance

**Music. Characters. Memories.**

Add real songs, character performances, inner music and cinematic soundtracks to NovelAI stories. Resonance supplies text context for generation; it does not play audio.

**Browser companion: 0.7.18-alpha · Native Bridge: 0.7.17-alpha.** The live NovelAI desktop/mobile toolbar structure was inspected on 27 November 2026. The patched companion passed local resize checks using that structure; it has not yet been run on live NovelAI or a physical phone. A recurring report of Insert staying disabled for a later song remains under investigation; see [known issues](#known-issues).

![Resonance in the editor toolbar](docs/images/Resonance-desktop-toolbar-preview.png)

*Local interface reconstruction with sample data; not a live NovelAI screenshot.*

## Download and install

Both parts are required:

For the easiest download, get the **[complete ZIP package](https://github.com/Calagar/Resonance/archive/refs/heads/main.zip)** and extract it. The importable `.naiscript` file and the Tampermonkey `.user.js` file are both in its top-level folder.

| Part | Version | File |
| --- | --- | --- |
| Native Bridge, imported inside NovelAI | 0.7.17-alpha | [Download .naiscript](https://raw.githubusercontent.com/Calagar/Resonance/main/Resonance-Native-Bridge.naiscript) |
| Browser companion, installed in Tampermonkey | 0.7.18-alpha | [Install .user.js](https://raw.githubusercontent.com/Calagar/Resonance/main/Resonance-for-NovelAI.user.js) |

1. Install Tampermonkey in your browser and allow it to run on novelai.net. In desktop Chrome, follow the [official userscript permission guide](https://www.tampermonkey.net/faq.php?locale=en&q=Q209).
2. Install the browser companion from the .user.js link. Keep one enabled copy.
3. Open NovelAI’s **User Scripts** window and import **Resonance-Native-Bridge.naiscript**. Enable it for your account or the intended story. Keep one enabled Native Bridge in the story.
4. Allow Lorebook editing when requested if you want to save musical memories. Open a Text Adventure story and reload NovelAI.
5. Open **Resonance** in the bottom editor toolbar. Choose a song and mode, optionally add characters, and write your action.
6. Click **Insert**. It prepares the command and attempts to switch SAY to DO automatically. Review it and press NovelAI’s **Send** to generate the scene.

The [illustrated setup and user guide](docs/User-Guide.md) includes desktop configuration, Android Firefox, iPhone Safari, participants, lyrics and Lorebook memories.

## Features

- MusicBrainz recording search and LRCLIB lyrics lookup.
- Sixteen music modes, including live performance, radio, headphones, **Music in the mind**, and **Cinematic soundtrack**.
- Lorebook character detection, category filtering and accent-insensitive character search.
- Optional participants and musical roles; no automatic synthetic Player.
- English first-person DO narration becomes second person: **I am → You are**, **I was → You were**, **my → your**, **myself → yourself**. Quoted dialogue is preserved.
- Completed musical scenes can be saved under **Musical Memories** in the Lorebook.
- A labeled toolbar button that stays hidden until its toolbar is ready. On narrow screens its extra row reserves space inside the editor, so the button stays visible after resizing.

Inner music is private to the established experiencer. Cinematic soundtrack is background score for narration; the characters cannot hear it. With supplied lyrics, the Native Bridge requests one fitting fragment of at most 10 quoted words. The generated prose depends on the model following those instructions.

## Optional support

The **Buy Me a Coffee** button sits below Insert, aligned to the right. Support is optional.

![Buy Me a Coffee button below Insert](docs/images/Resonance-support-button-preview.png)

[Support Adam Sas on Buy Me a Coffee](https://buymeacoffee.com/calagar).

## Known issues

- **Insert may remain disabled when preparing another song.** The user has reported this in the live NovelAI editor. The current companion includes automatic SAY-to-DO switching, but the recurring live behavior has not been verified as resolved. Select **DO** manually and reopen the panel as a temporary workaround.
- The live editor’s desktop and mobile toolbar DOM was inspected in a signed-in session. The patched companion was tested locally, including 14 successive desktop/mobile size changes from 320 to 1280 CSS pixels. Full live companion operation, generation and physical Android/iPhone operation remain unverified.
- MusicBrainz/LRCLIB availability and lyric coverage depend on those services. Choose another recording or continue without lyrics if needed.

For a bug report, include the browser, Native Bridge version, Tampermonkey script version, current DO/SAY mode, and steps to reproduce. Private story or Lorebook content is not needed.

## Local checks

No package dependencies are required. With a recent Node.js installation, run:

```sh
npm test
```

The checks validate script syntax and metadata, first-person conversion, and simulated Lorebook lifecycle behavior. These checks were run with Node.js 26.12.0. Browser-fixture checks also covered toolbar mounting, delayed loading, SAY-to-DO insertion and field replacement. The resize regression initially reproduced the clipped button with the old CSS; after the fix, it checked viewport bounds, ancestor bounds, native-control overlap, button clicks and popup bounds through 14 size changes. Live NovelAI generation has not been tested.

## License and credits

Created by **Adam Sas**. Copyright 2026.

The scripts and accompanying project materials are available under the **[PolyForm Noncommercial License 1.0.0](LICENSE)** (SPDX: `PolyForm-Noncommercial-1.0.0`). Use, modification and redistribution are allowed for the purposes permitted by those terms. See the complete license and [copyright notice](NOTICE). Commercial licensing requests can be directed to the author.

Resonance is an independent companion project. NovelAI, Tampermonkey, MusicBrainz, LRCLIB, music and lyrics remain subject to their respective owners’ rights and terms. No songs or lyrics are bundled with this repository.
