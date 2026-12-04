# Resonance for NovelAI

**Music. Characters. Memories.**

Bring songs, character performances, DJ transitions, radio, inner music and cinematic scores into NovelAI stories. Resonance supplies musical text context; it does not play audio.

**Native Bridge 0.9.4-alpha · Tampermonkey companion 0.9.3-alpha**

**[Install the browser companion](https://raw.githubusercontent.com/Calagar/Resonance/main/Resonance-for-NovelAI.user.js)** · **[Download the Native Bridge](https://raw.githubusercontent.com/Calagar/Resonance/main/Resonance-Native-Bridge.naiscript)** · **[Illustrated user guide](docs/User-Guide.md)** · **[What changed](CHANGELOG.md)**

## Two components, one workflow

| Component | Purpose |
| --- | --- |
| Browser companion, installed in Tampermonkey | Adds the Resonance music picker beside NovelAI's DO/SAY controls. Searches recordings, configures performers, prepares music references and inserts an action for you to review. |
| Native Bridge, imported in NovelAI | Reads the submitted reference, supplies music guidance and character data, maintains ongoing performance context and optionally saves source-linked Musical Memories. |

Install both in the same browser and NovelAI account. Existing users should update both components to these versions; the companion and Bridge have separate version numbers.

## Install or update

1. Install [Tampermonkey](https://www.tampermonkey.net/) for your browser. Open the companion download above and install or update it. Keep one copy enabled for `novelai.net`.
2. Save the complete Native Bridge `.naiscript` file. In NovelAI, open **User Scripts → Import** and choose **To My Account** or **To This Story**. From the dashboard, imports go to account scripts. Replace the existing Bridge copy.
3. Save your story and reload NovelAI. Check the Bridge version in User Scripts. A story-specific older copy can override your account script.
4. Open Resonance beside **SAY**. On narrow screens the launcher uses a waveform icon. Select a track, choose its mode and configure any performers.
5. Write your own action, click **Insert**, review the resulting DO command, then press NovelAI's **Send**. Insert prepares the input; Send starts generation.

If you use the native Code tab, the [editor-only Bridge](Resonance-Native-Bridge-EDITOR-ONLY.js) contains the complete code without the import manifest. Set the Info version to `0.9.4-alpha` after replacing the full body.

See the [desktop and phone setup guide](docs/User-Guide.md). Earlier Firefox/Android setup was maintainer-confirmed; the latest full mobile matrix and iPhone Safari setup have not been independently revalidated in this release audit.

## Music modes and performers

- **Live performance, acoustic music, instrumental music, duets and karaoke:** establish the recording, who performs and how it sounds.
- **DJ set / track transition:** choose the incoming recording and enter the outgoing title and artist. Configure the DJ's ability and mixing style.
- **Radio and headphones:** establish an audible source or a private listening experience. Optional **Random radio show** introduces occasional tracks or host segments in eligible audible scenes.
- **Music in the mind:** private music belongs to the established experiencer.
- **Cinematic soundtrack:** score the narration without making the music audible to characters.
- **Festival performance:** set a real or fictional edition, venue, stage, slot and lineup; optional lookups can supply documented references.

The submitted action retains the recording title and artist as a music reference. The Bridge requests brief relevant lyric use when an authorized lyric reference is supplied; actual generated prose remains model-dependent.

### Skill is separate from reputation

Add a detected Lorebook character or choose **+ Add guest performer** for an unfamiliar musician, an unnamed DJ or a local band. Assign a musical role, then open **Performance profile**. Ability, reputation and style are independent per story, character and role. A person can have beginner vocals and advanced acoustic guitar; fame does not automatically make every instrument skill exceptional.

![Separate vocal and guitar profiles](docs/images/Resonance-guide-skills.png)

Combined roles keep separate profiles. Custom instruments are supported through **Other**. These profiles guide the narrative rather than calculate a guaranteed performance result.

## Festivals and external APIs

| Service | Used for | Personal key |
| --- | --- | --- |
| MusicBrainz | Recording and artist search; documented festival/event editions, venues and available performer credits | Not required |
| LRCLIB | Available lyric references for a selected recording | Not required |
| setlist.fm | Optional references to past concert setlists, searched by artist and optional year | Your own setlist.fm key |

All three are optional for manually entered track details. Search coverage and availability depend on the service. Missing festival records do not establish that an event or performer never existed. A fictional lineup you enter remains story information, distinct from documented credits.

For setlist.fm, register your own application at [setlist.fm app settings](https://www.setlist.fm/settings/apps). In Resonance, open **Past concert setlists → Set setlist.fm API key**. The key is stored in Tampermonkey and sent to `api.setlist.fm` in its request header. Enter an empty value in the same prompt to remove it. The optional key is not needed for MusicBrainz festival lookup or normal manual music insertion. Never put it in a story, screenshot or bug report.

The [illustrated API instructions](docs/User-Guide.md#set-up-the-optional-setlistfm-api) include an application-description example, key setup, search fields and troubleshooting.

## Ongoing music and Musical Memories

Insert a performance once, then continue normally. The Bridge can keep that occurrence active, record evidenced section changes and omit previously covered lyric-reference lines from later hints. Use **End music continuity** or `/res-stop` to stop it. A recognized ending or later explicit long time transition also stops carried music. A passage count is not an audio playhead or an invented duration.

Enable **Save musical memory to Lorebook** for performances you want to retain. Each new occurrence receives its own record, so the same song performed at a different venue is a separate memory. Accepted continuation passages update the ongoing occurrence. Venue and explicit date/time are stored separately when established.

![One performance memory with two accepted passages](docs/images/Resonance-guide-continuity.png)

Undo, Redo and Retry reconcile managed memories with their source narrative. Removed or edited sources can make an entry inactive; **Sync musical memories** refreshes after manual edits. Earlier unlinked memories require review before adoption. The Bridge preserves authored entries and reads accepted document additions before saving, so a response corrected or withheld by another script is not archived from its earlier raw draft.

## Using Resonance with Grounded

[Grounded](https://github.com/Calagar/Grounded) is optional. It supplies NPC, time and perception guidance; Resonance supplies musical context and memory synchronization. Keep inner music and cinematic score separate from audible performances. Grounded's experimental checking can delay a reply and adds its own extra model request. Inspect completion status before navigating history.

## Alpha status and troubleshooting

Scoped GLM 4.6 and Xialong Text Adventure checks covered a fictional guest performance, accepted corrected prose and one memory's Undo/Redo passage count. The companion was loaded directly in that isolated audit browser. A fresh complete Tampermonkey setup, authenticated APIs and every script order were not all retested. See the [verification report](docs/TEST-REPORT.md).

If the picker is absent, check that Tampermonkey is enabled on NovelAI and wait for the editor toolbar. If Insert cannot find the action field, select **DO** manually and reopen Resonance. If a lookup fails, try manual track details. If a memory looks stale after editing, use **Sync musical memories** and inspect its source occurrence.

For bug reports, include both component versions, browser, model, DO/SAY mode, music mode and a fictional or redacted reproduction. See the [full guide](docs/User-Guide.md) for detailed controls, screenshots and mobile setup.

## License and support

Copyright © 2026 Adam Sas. Distributed under the [PolyForm Noncommercial License 1.0.0](LICENSE). See [NOTICE](NOTICE).

[Optional support on Buy Me a Coffee](https://buymeacoffee.com/calagar).
