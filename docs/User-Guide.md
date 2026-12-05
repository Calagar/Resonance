# Resonance — Setup & User Guide

Native Bridge 0.9.5-alpha · Tampermonkey 0.9.4-alpha · Adam Sas

Add songs, performances, inner music and cinematic soundtracks to NovelAI stories. Requires the companion Tampermonkey script.

This guide covers Native Bridge 0.9.5-alpha and browser companion 0.9.4-alpha. Download the [Native Bridge](../Resonance-Native-Bridge.naiscript) and [browser companion](../Resonance-for-NovelAI.user.js) from this same package. The [test report](TEST-REPORT.md) distinguishes actual live observations from local checks and remaining uncertainty.

Quick route: [install the Bridge](#03-enable-the-native-bridge-in-novelai), [choose music](#04-find-a-song-and-choose-a-mode), [configure performers](#performer-profiles-festivals-and-past-setlists), [insert and send](#06-write-your-action-and-send), then [follow musical memories](#musical-memory-synchronization). Grounded is optional; see [using both scripts together](#using-resonance-with-grounded).

## Alpha status

The maintainer confirmed 0.7.19-alpha on a physical Android phone using Firefox with Tampermonkey. Later scoped model, interface and memory checks are recorded in the [verification report](TEST-REPORT.md). Authenticated external-service availability and iPhone Safari are separate from those checks. If Insert is unavailable, select DO manually and check that the action field is editable. Resonance supplies written musical context; it does not play audio or synchronize an audio playhead.

## 01. Set up Tampermonkey on a computer

1. Install the standard **Tampermonkey** extension for your browser from [tampermonkey.net](https://www.tampermonkey.net/). The beta version is not required.
2. In **desktop Chrome 138 or newer**, right-click the Tampermonkey toolbar icon and choose **Manage extension**. Enable **Allow User Scripts**. [Official permission guide](https://www.tampermonkey.net/faq.php?locale=en&q=Q209).
3. In **Edge or older Chromium browsers**, use the browser-specific instructions in that guide; where required, open `edge://extensions` or `chrome://extensions` and enable **Developer mode**. Firefox does not use Chrome’s toggle.
4. Keep Tampermonkey enabled and allow it to run on **novelai.net**. Reload NovelAI after changing these settings.

## 02. Install the Resonance userscript

1. Open the Tampermonkey menu and choose **Dashboard**.
2. Click the **+** tab / **Add a new script** option.
3. Select and replace all template code with the complete contents of `Resonance-for-NovelAI.user.js`, including the metadata at the top.
4. Use the editor’s **Save** command. In the dashboard, confirm that **Resonance for NovelAI** is enabled. Keep one enabled copy of Resonance.
5. Reload NovelAI. If Tampermonkey asks about external connections, the script uses **musicbrainz.org** for recordings, artists and festival editions, **lrclib.net** for lyrics and **api.setlist.fm** for optional past concert searches.

The paste-and-save installation flow is covered in the [official Tampermonkey installation instructions](https://www.tampermonkey.net/faq.php?locale=en&q=Q102). Other Tampermonkey options can stay at their defaults.

## 03. Enable the Native Bridge in NovelAI

1. Open a story and press **Alt+X** to open NovelAI’s **User Scripts** window. You can also find it in the left sidebar’s goose menu or the right sidebar’s Advanced tab.
2. Download [Resonance-Native-Bridge.naiscript](../Resonance-Native-Bridge.naiscript), import it through the User Scripts window, and enable it. Keep one enabled copy of the Native Bridge.
3. Choose **To This Story** to use it only in this story, or **To My Account** to load it across your stories. If replacing an existing copy in that scope, check the version and choose **Replace**. Use one effective Native Bridge for the current story.
4. Allow the required **Lorebook editing permission (`lorebookEdit`)** for musical memories. Open **Text Adventure** and select **DO** mode.

Native script setup: [NovelAI scripting guide](https://docs.novelai.net/en/scripting/introduction/). Lorebook editing permission: [NovelAI Lorebook API](https://docs.novelai.net/en/scripting/lorebook-api/).

## 04. Find a song and choose a mode

Resonance appears only in an open story. The launcher and panel stay hidden on the NovelAI dashboard and close when you leave the story. During loading, the button stays hidden until the bottom toolbar is ready, then appears directly in its final position. It also stays hidden while the toolbar is being rebuilt.

Click the **Resonance** button to open the panel. It sits directly after SAY in the editor’s bottom toolbar. With enough room it shows the waveform icon and full name. In the mobile toolbar or when space is limited, only the icon remains in the same row; the label returns automatically when there is enough room. The button waits for the toolbar instead of appearing in a screen corner during loading. Search by song title or artist and select a recording. Choose a **Music mode**, such as acoustic singing, a duet, instrumental music, radio or headphones.

**Music in the mind:** the song is remembered or imagined by the character identified in your action. It makes no external sound, and other characters cannot hear or react to it. **Cinematic soundtrack:** the song is background score for the narration, like music in a film. The characters cannot hear it, and no singer, instrument or playback device is required in the scene.

![Full Resonance button inside the supplied conversation toolbar layout](images/Resonance-desktop-toolbar-preview.png)

*Local reconstruction using the supplied toolbar markup. The labeled button sits after SAY and moves with the editor; it is not a live NovelAI screenshot.*

![Cinematic soundtrack mode and its explanation in Resonance 0.7.12-alpha](images/Resonance-guide-04-soundtrack.png)

*Choose Cinematic soundtrack for a film-style background score that the characters cannot hear. Local interface preview with fictional sample data.*

![Music in the mind mode and its explanation in Resonance 0.7.12-alpha](images/Resonance-guide-05-inner-music.png)

*Choose Music in the mind for remembered or imagined music. Identify the experiencer in your action. Local interface preview.*

> I walk into the abandoned station as the selected track underscores the scene, like a film soundtrack.

![Resonance panel with a selected sample song and acoustic singing mode](images/Resonance-guide-01-song.png)

*Example: select a song, then choose how the music enters the scene.*

## 05. Add characters if you want

Click **Refresh** to load detected Lorebook characters. Generation must be idle and the DO input must be empty. Use **Character category** to filter the list, then choose **Add participant** or **Add listener**. Browse characters or enter a name manually. **Musical roles are optional in every mode.** Leave **No assigned role — follow the action** selected when the character is simply present or the action already explains their involvement. Choose a musical role only when it fits the scene. Changing the mode does not change an assigned role.

**Participants are optional.** Leave both lists empty when your DO action already describes the scene. Resonance never adds Player automatically. A real Lorebook character named Player can still appear if detected.

![Resonance panel with Mira as performer and Elias as listener](images/Resonance-guide-02-characters.png)

*Example characters: Mira performs; Elias listens. Up to 20 participants can be added across both groups.*

## Performer profiles, festivals and past setlists

### Set skill, reputation and playing style

1. Go to **Participants / performers → + Add participant**. Enter a character name or select one with **Browse characters**.
2. In **Musical role (optional)**, select **Acoustic guitar**, **Piano**, **DJ** or another role. Select **Other** to enter a custom instrument. The **Performance profile** appears after you provide both a name and role.
3. Open **Performance profile**. Choose **Beginner**, **Intermediate**, **Advanced** or **Professional** under **Skill**. **Use story context** leaves the choice to the model.
4. Choose reputation separately, from **Unknown** to **World star**. Enter a short description in **Playing style**, such as “precise fingerpicking with soft dynamics” or “quick, clean transitions without heavy effects.”

A role such as **Vocals & acoustic guitar** opens a profile for each part. Mira can be a professional guitarist with a local reputation and a beginner vocalist in the same scene. The browser remembers settings per story, character and role. The Bridge uses the settings as generation guidance.

### Add unfamiliar or unnamed performers

Under **Participants / performers**, choose **+ Add guest performer**. Replace the description with something like “a street violinist,” “an unknown DJ” or “a local jazz band.” Select their instrument or musical role and open **Performance profile** to set their ability, reputation and style.

You can mix guests and established characters in the same scene. Give multiple guests distinct descriptions so each role remains clear. Guest descriptions and profiles apply to the current panel session. Choose a song and write your action, for example “I stop beside the fountain and listen to the street violinist,” then use **Insert → Send**.

![Performance profile for a professional acoustic guitarist who is locally known](images/Resonance-guide-profile.jpg)

![Separate beginner vocals and advanced acoustic guitar profiles in the actual NovelAI test page](images/Resonance-guide-skills.png)

*Current companion UI, captured in the isolated audit browser with a fictional guest performer. The companion was loaded directly for this audit; Tampermonkey installation and privileged API-key storage were not freshly tested in that browser. Each part of a combined role keeps its own skill and style.*

### Use a real or fictional festival

1. Choose **Festival performance** as the music mode. For a DJ set or another mode, open **Festival & stage** and tick **Use a festival setting**.
2. Enter a festival name manually, or search MusicBrainz and pick an edition. The lookup can fill the date and a documented venue and show performer credits when the edition has those records. It uses no setlist.fm key.
3. Enter the stage, your act’s spot in the show and any other names you want in the story’s lineup. **Find a real artist** adds a MusicBrainz artist or band to the scene as a participant. Choose their role in the scene yourself.
4. Choose a song, write your DO action, then use **Insert → Send**. The Bridge distinguishes documented credits from the lineup you supply for the story. MusicBrainz coverage varies by edition. [MusicBrainz event search documentation](https://musicbrainz.org/doc/MusicBrainz_API/Search/EventSearch).

![Festival and stage settings for a fictional opening act at Riverlight Festival](images/Resonance-guide-festival.jpg)

### Set up the optional setlist.fm API

1. Sign in to setlist.fm and register an app in **Settings → Apps**. Use your own API key. If asked for an application description, you can enter “Resonance is a noncommercial NovelAI companion that displays past concert setlists for writing reference and links to the original listings.” [setlist.fm app settings](https://www.setlist.fm/settings/apps).
2. In NovelAI, open **Resonance → Past concert setlists → Set setlist.fm API key**. Enter the key in the prompt. Look for **API key saved in Tampermonkey**. To change it, open the same prompt and enter the replacement. Submit an empty value to remove the saved key.
3. Enter an artist and optionally a four-digit year, then choose **Find past concerts**. Open a result to see the songs and the link to the original concert listing.

The userscript stores the key in Tampermonkey and sends it in the `x-api-key` request header to `api.setlist.fm` for the past concert search. Setlists are displayed in the panel as references. This search covers past concert records. If the service rejects the key, reopen the prompt and check that you used the key from your setlist.fm app. [Search endpoint](https://api.setlist.fm/docs/1.0/resource__1.0_search_setlists.html) · [setlist.fm terms](https://www.setlist.fm/help/terms).

![Past concert setlists section showing Set setlist.fm API key above the search inputs](images/Resonance-guide-setlist.jpg)

*The three images above show the userscript running locally with example data.*

## 06. Write your action and send

1. Choose whether to include lyrics. You can review or edit the reference under **Lyrics & recording variants**. Only include lyrics you are authorized to use.
2. Leave **Save musical memory to Lorebook** checked if you want to save the completed scene in the **Musical Memories** category.
3. Write your character’s action in **Your action (DO)**. Insert converts English first-person narration to second person, for example `I am listening to my song` becomes `You are listening to your song`. Quoted dialogue is preserved.
4. Click **Insert**. If NovelAI is in SAY mode, Resonance automatically selects DO and waits for the DO field before inserting. Resonance prepares a `/res` command in NovelAI’s DO input. Review it, then press **Send** to generate the scene.

The memory is saved after the generated response finishes, not when the checkbox is selected or Insert is pressed. Look in **Musical Memories** for **song title — Musical scene**. The Native Bridge displays a save confirmation or an error. For cinematic soundtracks, the entry explicitly says the characters did not hear the score. Inner music is recorded as a private experience, not as sound witnessed by everyone.

With lyrics supplied, the Native Bridge asks for one brief, exact lyric fragment where the mode allows it: audible singing, an established inner recollection, or the cinematic background score. Inner or soundtrack lyrics do not become character dialogue or make anyone sing. Instrumental and humming modes do not request lyric quotations. The generated response still depends on the model following the instructions.

> I strum the opening chords and begin to sing, keeping my voice low as Elias listens.

![Resonance action field, memory option and Insert button](images/Resonance-guide-03-insert.png)

*Insert prepares the command. NovelAI’s Send button starts generation.*

## 07. Use Resonance on a phone

Use **Native Bridge 0.9.5-alpha** with **Tampermonkey userscript 0.9.4-alpha**. Transfer the supplied files to your phone for setup. Import the Native Bridge file in NovelAI and install the userscript in Tampermonkey.

**The two parts are installed separately.** The Native Bridge is saved inside NovelAI, at account or story level. Tampermonkey and its Resonance userscript must also be installed in the browser you use on the phone; installing them on your computer does not install them on the phone.

### Android: Firefox and Tampermonkey

**Confirmed working on a physical Android phone by the project maintainer on 27 November 2026.** Use this setup for the current mobile release.

1. Install **Firefox for Android**. In Firefox, open the three-dot menu and choose **Extensions** / **Add-ons**. Find [Tampermonkey by Jan Biniok](https://addons.mozilla.org/en-US/android/addon/tampermonkey/) and add it. [Mozilla extension installation guide](https://support.mozilla.org/en-US/kb/find-and-install-add-ons-firefox-android).
2. Open Tampermonkey’s dashboard or script editor in Firefox and add a new script. Replace the template with the complete [Resonance browser companion](https://raw.githubusercontent.com/Calagar/Resonance/main/Resonance-for-NovelAI.user.js), including its metadata header. Save it, keep one copy of Resonance enabled and allow it to run on **novelai.net**.
3. Open **novelai.net in that same Firefox browser** and sign in to your NovelAI account. Continue with the shared steps below.

### iPhone: Safari and Tampermonkey

This setup has not yet been validated with Resonance on a physical iPhone.

1. Install [Tampermonkey by Jan Biniok from the App Store](https://apps.apple.com/app/tampermonkey/id6738342400). The iOS version is a paid app; check your local App Store price.
2. Open **Settings → Apps → Safari → Extensions → Tampermonkey** and enable it. On older iOS versions, Safari may appear directly in Settings. Allow the extension to run on **novelai.net**. [Apple Safari extension guide](https://support.apple.com/guide/iphone/get-extensions-iphab0432bf6/ios).
3. Open Tampermonkey’s script editor, add a new script, and replace the template with the complete `Resonance-for-NovelAI.user.js` source. Save and enable it.
4. Open **novelai.net in Safari**, sign in, and continue with the shared steps below.

### Finish setup in NovelAI

1. Open your story and confirm that **Native Bridge 0.9.5-alpha** is enabled. Use the **User Scripts** window in the goose menu or the Advanced tab. If it is missing, import the supplied `Resonance-Native-Bridge.naiscript` file there. If you saved it as a story script on your computer, open that same story.
2. Allow **Lorebook editing** when Resonance requests it for musical memory saving.
3. Select **Text Adventure → DO mode** and reload the whole page. Look for the labeled **Resonance** button in the bottom editor toolbar. On narrow screens it becomes a waveform icon immediately after SAY, in the same row. Wait for the bottom toolbar to finish loading; the button appears only there. Start in a normal browser tab.
4. Choose a song, optionally add participants, and write your DO action. Tap **Insert**, then NovelAI’s **Send**. The workflow is the same as on a computer.

The phone panel fits the visible screen area and provides larger touch controls. Scroll inside the panel to reach the lower options and Insert button. If the screen is too narrow for all native controls, the native groups can reflow while the Resonance icon stays beside SAY; the launcher never gets its own separate row.

![Resonance phone panel in a 390-pixel-wide touch browser emulation](images/Resonance-mobile-preview.png)

*Phone layout preview with sample character data. This was rendered in desktop browser emulation, not captured on a physical phone.*

![Compact Resonance icon directly after SAY in a reconstructed mobile toolbar](images/Resonance-mobile-toolbar-preview.png)

*Version 0.7.19-alpha in a local reconstruction of the mobile toolbar inspected on live NovelAI. The launcher collapses to its waveform icon beside SAY without creating a separate Resonance row. The maintainer subsequently confirmed operation in Firefox for Android with Tampermonkey.*

If the icon is still missing, open Tampermonkey’s menu on the NovelAI page and choose **Open Resonance 0.9.4-alpha**. It opens the panel after successful initialization or shows the captured startup error. Report the exact message. If this menu item is missing too, check whether the current userscript is executing in that tab. [Tampermonkey menu command reference](https://www.tampermonkey.net/documentation.php?q=GM_registerMenuCommand).

### What about mobile Chrome?

**The standard Chrome phone app cannot run the current Tampermonkey panel.** Requesting the desktop version of a website does not add extension support. The Web Store’s **Add to Desktop** option installs an extension on a computer, not on the phone. [Google extension installation help](https://support.google.com/chrome/answer/2664769).

For Android, use the confirmed Firefox + Tampermonkey setup above. The Safari instructions are provided for iPhone users, but remain unverified with Resonance. A separate Chrome-only song selector with copy-and-paste commands has not been implemented and is not included in the package.

**Phone testing status:** the maintainer confirmed successful use on a physical Android phone with Firefox + Tampermonkey on 27 November 2026. The live NovelAI page was also inspected at desktop and mobile viewport widths. A local reconstruction of the observed desktop/mobile toolbar passed 16 successive size changes between 320 and 1280 CSS pixels, including icon collapse, label restoration, clicks and popup bounds, plus editor-only width changes. iPhone Safari and other mobile browsers remain unverified; independent live generation testing has not been performed.

## 08. If something is missing

- **No button:** check Allow User Scripts / the browser-specific execution permission, extension site access, and the enabled userscript. Reload NovelAI and use Text Adventure DO mode.
- **No characters:** enable the Native Bridge, clear the DO input, wait for generation to finish, and click Refresh. Manual names remain available.
- **No lyrics:** try Reload lyrics or another recording, or continue without lyrics when prompted.
- **Changed stories:** select the song and participants again; the previous story’s selections are cleared.

Resonance supplies musical text context for the next generation. Audio playback is not included. Search and lyric availability depend on MusicBrainz and LRCLIB.

**Visible RES_SYNC_BEGIN data or a missing phone button:** update the phone’s Tampermonkey script to 0.9.4-alpha, save it, keep one copy enabled, and reload the entire NovelAI page. The companion supports input and textarea action fields, waits for the editor toolbar and hides valid internal sync packets even while the action field is unavailable.

<small>Resonance screenshots show the real userscript interface rendered locally with fictional sample data. Desktop panel examples show the earlier 0.7.6-alpha interface; the phone panel preview shows 0.7.12-alpha, and the toolbar previews show 0.7.19-alpha. These images are illustrations. Android Firefox + Tampermonkey operation was confirmed separately by the maintainer on 27 November 2026. The live toolbar structure was inspected that day; independent live generation testing has not been performed. Tampermonkey setup instructions link to its official documentation. Setup references checked on 26 November 2026.</small>

Optional support: https://buymeacoffee.com/calagar

## Optional support

The larger Buy Me a Coffee button is below Insert, aligned to the right. It opens the author’s support page in a separate tab.

![Support button below Insert](images/Resonance-support-button-preview.png)

## Musical memory synchronization

**Ongoing music continuity:** the updated Native Bridge carries a submitted performance into later normal continuations. It remembers evidenced sections and already covered lyric-reference lines, uses later reference lines instead of resending the opening, and updates the same saved performance. This is narrative continuity, not an audio player or a timed playhead. Undo/redo/retry restore the corresponding state. Use **End music continuity** or "/res-stop" to end the guidance. Previously written scenes without a saved progression state cannot establish an exact position automatically. The model still writes the prose, so the state and instructions reduce repetition without guaranteeing every generated sentence.

Enable **Save musical memory to Lorebook** when inserting a performance. Each submitted performance gets a separate occurrence, even if the song or client event ID repeats. The entry records the scene header, participants and accepted narrative. When Grounded is available, its current story-clock snapshot is also recorded. Unspecified dates or venues stay unspecified.

New memories are linked to accepted source text and their music reference. Undo, redo, retry, history jumps and script reload reconcile those sources. A discarded or modified source makes only that occurrence inactive; redo can restore it. Retry reuses the occurrence while retaining its branch versions. A later performance of the same song gets its own entry.

After manually editing or deleting story text, use **Resonance → Sync musical memories**, or start the next normal continuation. Synchronization does not run on every keystroke. Source edits deactivate a stale memory instead of silently turning unrelated replacement prose into a new performance.

For entries saved by earlier Resonance versions, use **Adopt earlier Resonance memories** once. Recognizable legacy entries in **Musical Memories** keep their IDs and are matched to narrative text. Missing or ambiguous source text leaves them inactive. Other authored entries are unchanged. Legacy adoption can restore source-linked memories on redo; it cannot reconstruct all original retry settings from old text.

New source records and occurrence IDs persist with the story. Managed entries are deactivated rather than permanently deleted, preserving history recovery. This feature adds no model calls. Lorebook editing permission is required for synchronization.

![Native Bridge confirmation after a fictional performance was accepted and saved](images/Resonance-guide-saved.png)

![The same performance after a later accepted continuation: one memory and two passages](images/Resonance-guide-continuity.png)

*Actual Native Bridge 0.9.5-alpha UI in the separate Text Adventure audit. A passage count records accepted narrative continuations, not seconds of music. An unspecified section stays unspecified until supported by the text.*

### A practical memory workflow

1. Insert the performance once, with **Save musical memory to Lorebook** enabled, then Send.
2. Wait for the main reply **and** the Native Bridge's save/error status. A visible Send button alone is not proof that all script callbacks have finished.
3. Use a normal DO/SAY or empty continuation for the next part of that same performance. Do not insert the opening again unless you intend a new occurrence.
4. The ongoing status should advance while the same managed memory is updated. A supported ending, explicit stop or substantial time transition stops carried music; a quoted or merely planned ending does not establish that it actually happened.
5. To perform the same song at another venue or later time, insert it again as a new event. Separate occurrences can share a song title without overwriting one another.
6. After source edits or history navigation, inspect current/inactive memory counts and use **Sync musical memories** if needed.

The Bridge's current venue comes from supported place evidence. Time headers do not replace venue names. Known supplied lyric quotations are omitted from new/updated managed memories to reduce replay cues; source text remains unchanged. This is conservative matching, not guaranteed removal of every lyric-like sentence or migration of all older entries.

## DJ sets and random radio

For a DJ transition, choose **DJ set / track transition**. The selected recording is the incoming track. Fill in the outgoing title and artist so both sides of the blend are established. Add a performer with role **DJ** or **Turntables**, open Performance profile, and set skill/style independently from reputation. A world-famous DJ can still have a separately defined instrument skill; reputation is not a universal talent bonus.

Write a concrete action, for example: “I listen while the visiting DJ blends the outgoing track into the incoming track with a gradual bass swap.” Insert, review the DO command, and Send. DJ continuation hints do not request lyric quotations. An incoming track, venue, audience or skill in the command remains intended context; the generated narrative establishes what actually happened.

**Random radio show** is optional and off by default. Open that section and choose **Turn on**, then submit the prepared command with NovelAI's Send. It applies to the current story. Later eligible continuations can introduce an occasional recording or host segment when a radio/stream is actually audible. Choose **Turn off** and Send to stop it. It is not a background audio service, exact broadcast timetable or a promise of a new song every turn. Private inner music and cinematic score do not give NPCs a radio to hear.

## Manual tracks and external services

When a recording cannot be found, expand **Track details & musical profile** and enter its title and original artist manually. Use a short musical description rather than inventing an API result. Add an authorized reference under **Lyrics & recording variants**, or continue without lyrics. This also supports fictional songs.

| Service | Used for | Personal key |
| --- | --- | --- |
| MusicBrainz | Recording/artist search and documented festival-edition metadata | Not requested by Resonance for these public lookups. |
| LRCLIB | Lyrics lookup for the selected recording | Not requested by Resonance. Coverage varies. |
| setlist.fm | Optional historical concert setlists, displayed as references | Each user registers and configures their own key in the panel. |

The setlist.fm key belongs in **Past concert setlists → Set setlist.fm API key**, not in a DO command, story text, Lorebook entry or shared screenshot. It is stored through Tampermonkey and sent to the API in its dedicated header. A missing manager/storage capability means the page is not running with the full supported Tampermonkey setup. See the [official API documentation](https://api.setlist.fm/docs/1.0/index.html) for registration, key handling and service terms.

Imported festival credits and real-world setlists are reference records. They do not automatically book your character, create a future festival lineup, or prove that a real artist attended your fictional event. Supply the fictional billing and role yourself. Verify a record's linked source if exact dates or credits matter.

## Using Resonance with Grounded

Grounded is optional. When both are enabled, Resonance supplies music/performance context and Grounded supplies NPC, player, perception and time boundaries. Grounded does not turn an imagined soundtrack into audible music or give an absent NPC knowledge of a performance.

Use **Native Bridge 0.9.5-alpha** with the new Grounded response gate. It saves and advances music from the document additions actually accepted at the end of generation, including corrections made by another script. A wholly withheld new musical response must not create an occurrence. If Grounded holds a reply, inspect its **View held reply** control instead of repeatedly inserting the same song. Grounded checking adds its own extra model request and latency; Resonance memory synchronization does not.

For a practical first test, let a guest musician perform while your protagonist listens. Use separate beginner-vocals and advanced-guitar profiles, save the memory, then continue normally. Inspect both scripts' completion statuses before trying Undo/Redo. Keep development tests in their own story, and preserve a native .story backup before cleanup.

## Troubleshooting memories and continuity

| Symptom | What to check |
| --- | --- |
| The song keeps restarting | Insert once per intended occurrence, then continue normally. Check that ongoing state exists. Narrative section/line recognition is conservative and the model can still repeat. |
| The wrong instrument or performer appears | Check the selected mode, participant role, per-instrument profile and written action. Intended context does not guarantee model compliance. |
| No memory was saved | Check the checkbox, Lorebook permission and completion/error status. A held, cancelled or removed new response should not create a ghost entry. |
| A memory becomes inactive after editing | Its recorded source or music reference changed. Sync follows evidence rather than silently attaching it to unrelated replacement text. |
| Duplicate-looking song titles | Compare occurrence IDs, venue/time and source. Repeated performances intentionally have separate entries; ongoing passages should update one occurrence. |
| No precise musical position | A passage counter is not a playhead. The Bridge does not invent seconds or a section just because another turn occurred. |
| Private thoughts reach NPCs | Keep inner music/score modes distinct from audible performance, describe the experiencer, and report the exact new passage and model. Knowledge separation remains model-dependent. |
| An API lookup fails | Check the selected recording, service availability, Tampermonkey connection permissions and optional personal key. Manual track entry remains available. |

For reports, include both script versions, browser, main model, DO/SAY mode, selected music mode and a fictional/redacted reproduction. Never include your API key or private account data.

