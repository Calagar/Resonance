import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';

const sourcePath = new URL('../Resonance-Native-Bridge.naiscript', import.meta.url);
const source = readFileSync(sourcePath, 'utf8');
const javaScript = stripTypeScriptTypes(source, { mode: 'strip' });
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
new AsyncFunction('api', javaScript);

async function runtime(options = {}) {
    const hooks = new Map();
    const storage = new Map();
    const story = options.story ?? new Map();
    const history = options.history ?? new Map();
    const entries = options.entries ?? new Map();
    const categories = options.categories ?? new Map();
    const documentRows = options.documentRows ?? [];
    let responseSection;
    let sectionSequence = Math.max(0, ...documentRows.map(row => row.sectionId));
    const notices = [];
    const permissionRequests = [];
    let permission = options.permission ?? true;
    let panel;
    let messageHandler;
    const historyWrites = [];
    const historyReads = [];
    let sequence = 0;
    const requirePermission = () => {
        if (!permission) throw new Error('Missing permission: lorebookEdit');
    };
    const api = {
        v1: {
            log() {},
            uuid: () => randomUUID(),
            document: { scan: async () => structuredClone(documentRows), history: { currentNodeId: async () => options.nodeId ?? 100 } },
            random: { int: () => 87251 },
            storyStorage: {
                get: async key => story.get(key),
                set: async (key, value) => story.set(key, value)
            },
            historyStorage: {
                get: async (key, nodeId) => {
                    historyReads.push({ key, nodeId });
                    return options.readHistory ? options.readHistory(key, nodeId, history) : history.get(key);
                },
                set: async (key, value, nodeId) => { historyWrites.push({ key, nodeId }); history.set(key, value); }
            },
            tempStorage: {
                set: async (key, value) => storage.set(key, value),
                get: async key => storage.get(key),
                remove: async key => storage.delete(key)
            },
            permissions: {
                has: async name => {
                    assert.equal(name, 'lorebookEdit');
                    return permission;
                },
                request: async name => {
                    permissionRequests.push(name);
                    permission = options.grantPermission ?? true;
                    return permission;
                }
            },
            hooks: { register: (name, handler) => hooks.set(name, handler) },
            messaging: { onMessage: handler => { messageHandler = handler; return 'subscription'; } },
            ui: {
                register: async ([value]) => { panel = value; },
                toast: async (message, settings) => {
                    if (options.toastFails) throw new Error('Toast unavailable');
                    notices.push({ message, settings });
                }
            },
            lorebook: {
                entries: async () => [...entries.values()],
                categories: async () => [...categories.values()],
                createCategory: async category => {
                    requirePermission();
                    categories.set(category.id, { ...category });
                    return category.id;
                },
                entry: async id => entries.get(id) || null,
                createEntry: async entry => {
                    requirePermission();
                    if (options.writeFails) throw new Error('Fixture Lorebook write failed');
                    entries.set(entry.id, { ...entry });
                    return entry.id;
                },
                updateEntry: async (id, entry) => {
                    requirePermission();
                    assert.ok(entries.has(id));
                    entries.set(id, { ...entries.get(id), ...entry });
                }
            }
        }
    };
    await new AsyncFunction('api', javaScript)(api);
    const begin = async (saveMemory = true, id = 'fixture-event', overrides = {}) => {
        const event = {
            id, title: 'Fixture composition', artist: 'Fixture artist',
            action: 'I play the song.', mode: 'acoustic',
            performance: 'Singing with acoustic guitar', participants: [], saveMemory, ...overrides
        };
        const result = await hooks.get('onTextAdventureInput')({ rawInputText: `/res ${JSON.stringify(event)}`, continuityId: 'input' });
        if (!result.stopGeneration) {
            documentRows.push({ sectionId: ++sectionSequence, section: { text: result.inputText } });
            responseSection = undefined;
            await hooks.get('onBeforeContextBuild')({ continuityId: 'generation', dryRun: false });
        }
        return result;
    };
    const respond = (text, final, continuityId = 'generation') => {
        if (continuityId === 'generation') {
            if (!documentRows.some(row => row.sectionId === responseSection)) {
                responseSection = ++sectionSequence;
                documentRows.push({ sectionId: responseSection, section: { text: '' } });
            }
            documentRows.find(row => row.sectionId === responseSection).section.text += Array.isArray(text) ? text.join('') : text;
        }
        return hooks.get('onResponse')({ continuityId, text, final, model: 'glm-4-6' });
    };
    const finish = (continuityId = 'generation') => hooks.get('onGenerationEnd')({ continuityId, model: 'glm-4-6' });
    let continuationCount = 0;
    const normalStart = async () => {
        const id = `normal-${++continuationCount}`;
        await hooks.get('onGenerationRequested')({ continuityId: id });
        const context = await hooks.get('onBeforeContextBuild')({ continuityId: id, dryRun: false });
        return { id, context };
    };
    const normalFinish = async (run, text, final = true) => {
        documentRows.push({ sectionId: ++sectionSequence, section: { text } });
        await hooks.get('onResponse')({ continuityId: run.id, text: [text], final });
        await finish(run.id);
    };
    return { begin, respond, finish, hooks, storage, story, history, entries, categories, notices, permissionRequests, documentRows,
        normalStart, normalFinish, historyWrites, historyReads,
        adopt: () => panel.content.find(part => part.text === 'Adopt earlier Resonance memories').callback(),
        button: text => panel.content.find(part => part.text === text).callback(),
        message: (data, fromScriptId = 'ad2508a3-f41d-4354-a3ba-835b2e610b32') => messageHandler?.({ data, fromScriptId }) };
}

test('the DO input retains the music reference and single-line formatting', async () => {
    const app = await runtime();
    const result = await app.begin(false, 'visible-reference', {
        title: 'Szám címe', artist: 'Előadó', action: 'You start playing.'
    });
    assert.deepEqual(result, {
        inputText: 'You start playing. [Music reference: “Szám címe” — Előadó]', stopGeneration: false
    });
    const next = await app.begin(false, 'multiline', {
        title: 'First\nSecond', artist: 'The Artist', action: 'You start.\r\nYou listen.'
    });
    assert.equal(next.inputText, 'You start. You listen. [Music reference: “First Second” — The Artist]');
    assert.equal(await app.hooks.get('onTextAdventureInput')({rawInputText: 'Open the door.'}), undefined);
});

test('DJ sets retain both tracks and add transition guidance without lyrics', async () => {
    const app = await runtime();
    const insertion = await app.begin(false, 'dj-set', {
        mode: 'dj', performance: 'DJ set / track transition', title: 'Incoming',
        artist: 'New artist', outgoingTitle: 'Outgoing', outgoingArtist: 'Old artist',
        lyrics: 'fixture lyric text'
    });
    assert.match(insertion.inputText, /\[Music reference: “Incoming” — New artist; mixing from “Outgoing” — Old artist\]/);
    const result = await app.hooks.get('onBeforeContextBuild')({continuityId: 'generation', dryRun: false});
    const context = result.temporaryLorebookEntries[0].content;
    assert.match(context, /Outgoing track: Outgoing — Old artist/);
    assert.match(context, /DJ cueing or blending recordings/);
    assert.doesNotMatch(context, /fixture lyric text/);
});

test('performance skill, reputation and style apply to each instrument independently', async () => {
    const app = await runtime();
    const result = await app.begin(false, 'performance-profile', {
        mode: 'band', participants: [
            {name: 'Mira', role: 'Vocals & acoustic guitar', profiles: [
                {instrument: 'Vocals', skill: 'professional', fame: 'world', style: 'soft phrasing'},
                {instrument: 'acoustic guitar', skill: 'beginner', fame: 'unknown', style: 'simple fingerpicking'},
                {instrument: 'Piano', skill: 'advanced', style: 'irrelevant instrument'}
            ]},
            {name: 'Ivo', role: 'Listener', profiles: [{instrument: 'Listener', skill: 'professional', style: 'invalid listener profile'}]}
        ]
    });
    assert.equal(result.stopGeneration, false);
    const {temporaryLorebookEntries:[entry]} = await app.hooks.get('onBeforeContextBuild')({continuityId: 'generation'});
    assert.match(entry.content, /Vocals: skill: professional.*world star.*soft phrasing/);
    assert.match(entry.content, /acoustic guitar: skill: beginner.*unknown.*simple fingerpicking/);
    assert.match(entry.content, /reputation provides no skill on another instrument/);
    assert.doesNotMatch(entry.content, /irrelevant instrument|invalid listener profile/);
});

test('festival credits remain distinct from story bookings, and festival settings work with DJ mode', async () => {
    const app = await runtime();
    const result = await app.begin(true, 'festival-and-dj', {
        mode: 'dj', outgoingTitle: 'Previous recording', outgoingArtist: 'Previous artist',
        participants: [{name: 'Example DJ', role: 'DJ', artistId: 'c3da9a4d-a22f-4a4b-9bfd-da7f5519d955',
            profiles: [{instrument: 'DJ', skill: 'advanced', fame: 'local', style: 'gradual blends'}]}],
        festival: {name: 'Reference Festival', date: '2025', venue: 'Harbor Park', stage: 'Side Stage',
            slot: 'Opening act', billing: 'Fictional guest', sourceId: 'c3da9a4d-a22f-4a4b-9bfd-da7f5519d956',
            sourceArtists: ['Documented headliner', 'Documented headliner']}
    });
    assert.match(result.inputText,/mixing from “Previous recording”/);
    const {temporaryLorebookEntries:[entry]} = await app.hooks.get('onBeforeContextBuild')({continuityId: 'generation'});
    for (const phrase of ['Festival setting: Reference Festival', 'Edition dates: 2025', 'Harbor Park',
        'Story stage: Side Stage', 'Story billing slot: Opening act',
        'Documented performers from MusicBrainz (partial reference): Documented headliner',
        'Other performers in the fictional lineup: Fictional guest', 'gradual blends',
        'fictional appearance in this story', 'different stage does not automatically hear']) {
        assert.ok(entry.content.includes(phrase), phrase);
    }
    assert.doesNotMatch(entry.content,/Documented headliner, Documented headliner/);
    app.respond(['A fictional festival performance.'], true);
    await app.finish();
    assert.match([...app.entries.values()][0].text,/Festival setting: Reference Festival · Side Stage · Harbor Park/);
});

test('incidental performers carry their roles and profiles without a Lorebook identity', async () => {
    const app = await runtime();
    const result = await app.begin(false, 'guest-show', {
        mode: 'concert',
        action: 'You listen to the musicians beside the station.',
        participants: [
            { name: 'A street violinist', role: 'Violin', guest: true,
                artistId: 'c3da9a4d-a22f-4a4b-9bfd-da7f5519d955',
                profiles: [{ instrument: 'Violin', skill: 'advanced', fame: 'unknown', style: 'expressive bowing' }] },
            { name: 'A local band', role: '', guest: true },
            { name: 'Mira', role: 'Piano' }
        ]
    });
    assert.equal(result.stopGeneration, false);
    const { temporaryLorebookEntries: [entry] } = await app.hooks.get('onBeforeContextBuild')({ continuityId: 'generation' });
    assert.match(entry.content, /A street violinist: Violin \(guest performer for this scene/);
    assert.match(entry.content, /Violin: skill: advanced.*expressive bowing/);
    assert.match(entry.content, /A local band: Performer \(guest performer for this scene/);
    assert.match(entry.content, /Mira: Piano/);
    assert.doesNotMatch(entry.content, /MusicBrainz artist identity/);
    assert.equal(app.entries.size, 0);
    assert.match(entry.content, /without assuming a Lorebook identity or prior relationship/);
});

test('repeated song performances remain separate across venues, reload, undo and redo', async () => {
    const app = await runtime();
    app.documentRows.push({ sectionId: 900, section: { text: '[Location: Small Cafe | Day 1 | Evening]' } });
    await app.begin(true, 'reused-client-id');
    app.respond(['Mira sings at the small cafe.'], true);
    await app.finish();
    app.documentRows.push({ sectionId: 901, section: { text: '[Location: Festival Stage | Day 8 | Night]' } });
    await app.begin(true, 'reused-client-id');
    app.respond(['Mira sings the song again on the festival stage.'], true);
    await app.finish();
    assert.equal(app.entries.size, 2);
    const entries = [...app.entries.values()];
    assert.notEqual(entries[0].id, entries[1].id);
    assert.match(entries[0].text, /Small Cafe/);
    assert.match(entries[1].text, /Festival Stage/);
    const accepted = structuredClone(app.documentRows);
    app.documentRows.pop();
    app.entries.set('manual-entry', { id: 'manual-entry', text: 'An authored memory.', enabled: true });
    const reloaded = await runtime(app);
    await reloaded.hooks.get('onScriptsLoaded')();
    assert.equal(reloaded.entries.get(entries[0].id).enabled, true);
    assert.equal(reloaded.entries.get(entries[1].id).enabled, false);
    assert.equal(reloaded.entries.get('manual-entry').enabled, true);
    reloaded.documentRows.splice(0, reloaded.documentRows.length, ...accepted);
    await reloaded.hooks.get('onHistoryNavigated')({ cause: 'redo' });
    assert.equal(reloaded.entries.get(entries[1].id).enabled, true);
    reloaded.documentRows.at(-1).section.text = 'The performance was deleted and replaced by an unrelated conversation.';
    await reloaded.hooks.get('onGenerationRequested')({ continuityId: 'next-turn' });
    assert.equal(reloaded.entries.get(entries[1].id).enabled, false);
    assert.equal(reloaded.entries.get(entries[0].id).enabled, true);
});

test('retry after reload restores music and keeps both branch versions of one occurrence', async () => {
    const first = await runtime();
    await first.begin();
    first.respond(['The original accepted performance.'], true);
    await first.finish();
    const original = structuredClone(first.documentRows);
    const originalEntry = [...first.entries.values()][0];
    const reloaded = await runtime(first);
    reloaded.documentRows.pop();
    await reloaded.hooks.get('onHistoryNavigated')({ cause: 'retry', previousNodeId: 42 });
    assert.equal(reloaded.entries.get(originalEntry.id).enabled, false);
    assert.ok(reloaded.storage.get('res.active'));
    await reloaded.hooks.get('onBeforeContextBuild')({ continuityId: 'generation', dryRun: false });
    reloaded.respond(['The replacement accepted performance.'], true);
    await reloaded.finish();
    assert.equal(reloaded.entries.size, 1);
    assert.match(reloaded.entries.get(originalEntry.id).text, /replacement accepted/);
    reloaded.documentRows.splice(0, reloaded.documentRows.length, ...original);
    await reloaded.hooks.get('onHistoryNavigated')({ cause: 'jump' });
    assert.equal(reloaded.entries.get(originalEntry.id).enabled, true);
    assert.match(reloaded.entries.get(originalEntry.id).text, /original accepted/);
    assert.doesNotMatch(reloaded.entries.get(originalEntry.id).text, /replacement accepted/);
});

test('appending later prose preserves a saved occurrence, while source deletion disables it', async () => {
    const app = await runtime();
    await app.begin();
    app.respond(['A complete performance.'], true);
    await app.finish();
    const entryId = [...app.entries.keys()][0];
    app.documentRows.at(-1).section.text += ' The next scene begins.';
    await app.hooks.get('onHistoryNavigated')({ cause: 'jump' });
    assert.equal(app.entries.get(entryId).enabled, true);
    app.documentRows.at(-1).section.text = 'The next scene begins.';
    await app.hooks.get('onHistoryNavigated')({ cause: 'undo' });
    assert.equal(app.entries.get(entryId).enabled, false);
});

test('retry tolerates a removed previous node without restoring unrelated in-memory music', async () => {
    const missing = 158223460730988;
    const app = await runtime({ readHistory: (key, nodeId, history) => {
        if (nodeId === missing) throw new Error('Promise rejected: No history node found for node ' + missing);
        return history.get(key);
    } });
    await app.begin();
    app.respond(['The original performance was accepted.'], true);
    await app.finish();
    const entryId = [...app.entries.keys()][0];
    app.documentRows.pop();
    await assert.doesNotReject(app.hooks.get('onHistoryNavigated')({ cause: 'retry', previousNodeId: missing, nodeId: 100 }));
    assert.equal(app.storage.has('res.active'), false);
    assert.equal(app.entries.get(entryId).enabled, false);
    assert.equal(app.notices.some(notice => notice.settings?.type === 'error'), false);
});

test('missing destination nodes on undo redo and jump do not abort memory reconciliation', async () => {
    for (const cause of ['undo', 'redo', 'jump']) {
        const app = await runtime({ readHistory: (key, nodeId, history) => {
            if (nodeId === 404) throw new Error('No history node found for node 404');
            return history.get(key);
        } });
        await app.begin(); app.respond(['A complete performance.'], true); await app.finish();
        const entryId = [...app.entries.keys()][0]; app.documentRows.pop();
        await assert.doesNotReject(app.hooks.get('onHistoryNavigated')({ cause, previousNodeId: 100, nodeId: 404 }));
        assert.equal(app.storage.has('res.active'), false);
        assert.equal(app.entries.get(entryId).enabled, false);
        assert.match(app.storage.get('res.performance.status'), /No ongoing music/);
        assert.ok(app.historyReads.some(read => read.key === 'res.performance.v1' && read.nodeId === 404));
    }
});

test('a late retry callback cannot restore music after a newer history navigation', async () => {
    let release, entered;
    const started = new Promise(resolve => { entered = resolve; });
    const delayed = new Promise(resolve => { release = resolve; });
    const app = await runtime({ readHistory: async (key, nodeId, history) => {
        if (key === 'res.memories.last.v2' && nodeId === 42) { entered(); await delayed; }
        return history.get(key);
    } });
    await app.begin(); app.respond(['A complete performance.'], true); await app.finish();
    const oldRetry = app.hooks.get('onHistoryNavigated')({ cause: 'retry', previousNodeId: 42, nodeId: 100 });
    await started;
    await app.hooks.get('onHistoryNavigated')({ cause: 'undo', previousNodeId: 100, nodeId: 101 });
    release(); await oldRetry;
    assert.equal(app.storage.has('res.active'), false);
    assert.doesNotMatch(app.storage.get('res.status'), /restored for retry/);
});

test('history errors other than a missing node remain visible', async () => {
    const app = await runtime({ readHistory: (key, nodeId, history) => {
        if (nodeId === 42) throw new Error('Storage permission denied');
        return history.get(key);
    } });
    await assert.rejects(app.hooks.get('onHistoryNavigated')({ cause: 'retry', previousNodeId: 42, nodeId: 100 }), /Storage permission denied/);
});

test('a performance can retain the Grounded story clock without inventing a real-world date', async () => {
    // Script storage is isolated, so Grounded shares its clock as a message rather than through history storage.
    const history = new Map([['grounded.clock.v1', { base: { date: '1999-01-01', minute: 60, elapsed: 0 }, records: [] }]]);
    const app = await runtime({ history });
    app.message({ type: 'grounded.clock.v1', time: { date: '', minute: null, elapsed: 0, calendarMonths: 12 } });
    await app.begin();
    app.respond(['Mira plays again after a year in the city.'], true);
    await app.finish();
    const entry = [...app.entries.values()][0];
    assert.match(entry.text, /Grounded clock at recording:.*12 additional calendar months/);
    assert.match(entry.text, /exact days unspecified/);
    assert.doesNotMatch(entry.text, /1999-01-01/);
});

test('retry after reload restores the music event when memory saving is off', async () => {
    const first = await runtime();
    await first.begin(false);
    first.respond(['The original performance.'], true);
    await first.finish();
    assert.equal(first.entries.size, 0);
    const reloaded = await runtime(first);
    reloaded.documentRows.pop();
    await reloaded.hooks.get('onHistoryNavigated')({ cause: 'retry', previousNodeId: 42 });
    assert.equal(reloaded.storage.get('res.active')?.title, 'Fixture composition');
});

test('character detection ignores English "no", historical ages and keeps Hungarian nő profiles', async () => {
    const entries = new Map([
        ['place', { id: 'place', displayName: 'Valdoria', keys: ['Valdoria'], text: 'Valdoria is no longer a united realm. It has old roads, tall towers and a dark age behind it. No one rules it.' }],
        ['person', { id: 'person', displayName: 'Kata', keys: ['Kata'], text: 'Kata egy nő. Személyiség: kedves és kíváncsi. Kor: 28 years old.' }]
    ]);
    const app = await runtime({ entries });
    await app.button('Refresh characters');
    const payload = JSON.parse(app.storage.get('res.characters').slice('RES_SYNC_BEGIN:'.length, -':RES_SYNC_END'.length));
    assert.deepEqual(payload.entries.map(entry => entry.name), ['Kata']);
});

test('retrying a later ordinary continuation does not restore an older music event', async () => {
    const app = await runtime();
    await app.begin();
    app.respond(['A complete performance.'], true);
    await app.finish();
    await app.hooks.get('onGenerationRequested')({ continuityId: 'ordinary-turn' });
    await app.hooks.get('onResponse')({ continuityId: 'ordinary-turn', text: ['A later conversation.'], final: true });
    await app.finish('ordinary-turn');
    const reloaded = await runtime(app);
    await reloaded.hooks.get('onHistoryNavigated')({ cause: 'retry', previousNodeId: 99 });
    assert.equal(reloaded.storage.has('res.active'), false);
});

test('legacy adoption preserves entry IDs, disables missing sources, and ignores authored entries', async () => {
    const app = await runtime();
    app.categories.set('legacy-category', { id: 'legacy-category', name: 'Musical Memories' });
    const legacy = narrative => '[Previous musical scene]\nType: memory\nMusic: Artist — Song\n\nRecorded narrative:\n' + narrative +
        '\n\nOnly events established by the accepted narrative occurred.\nOnly actual witnesses remember the event firsthand.\nIntended participants are not necessarily actual participants.\nReview after story edits or retries.\n\n[/Previous musical scene]';
    app.entries.set('legacy-present', { id: 'legacy-present', category: 'legacy-category', displayName: 'Song — Musical scene', keys: ['Song'], enabled: true, text: legacy('The cafe performance happened.') });
    app.entries.set('legacy-removed', { id: 'legacy-removed', category: 'legacy-category', displayName: 'Song — Musical scene', keys: ['Song'], enabled: true, text: legacy('The festival performance happened.') });
    app.entries.set('manual', { id: 'manual', category: 'legacy-category', enabled: true, text: 'An authored memory.' });
    app.documentRows.push({ sectionId: 1, section: { text: 'The cafe performance happened.' } });
    await app.adopt();
    assert.equal(app.entries.size, 3);
    assert.equal(app.entries.get('legacy-present').enabled, true);
    assert.equal(app.entries.get('legacy-removed').enabled, false);
    assert.equal(app.entries.get('manual').text, 'An authored memory.');
    app.documentRows.push({ sectionId: 2, section: { text: 'The festival performance happened.' } });
    await app.hooks.get('onHistoryNavigated')({ cause: 'redo' });
    assert.equal(app.entries.get('legacy-removed').enabled, true);
    await app.adopt();
    assert.equal(app.story.get('res.memories.index.v2').length, 2);
});

test('ongoing music advances from accepted lyrics, keeps one memory, and restores progress on history navigation', async () => {
    const app = await runtime();
    const firstLine = 'Silver paper lanterns cross the water';
    const secondLine = 'Amber shadows gather near the doorway';
    const thirdLine = 'Morning footsteps drift beyond the garden';
    await app.begin(true, 'ongoing-song', { lyrics: [firstLine, secondLine, thirdLine].join('\n') });
    app.respond([`Mira sings, "${firstLine}." The verse begins.`], true);
    await app.finish();
    const firstHistory = structuredClone(app.history);
    assert.equal(app.history.get('res.performance.v1').lyricCursor, 1);
    const second = await app.normalStart();
    const context = second.context.temporaryLorebookEntries[0].content;
    assert.match(context, /RESONANCE_MUSIC_CONTINUITY/);
    assert.match(context, /same performance occurrence, not a fresh start/);
    assert.doesNotMatch(context, new RegExp(firstLine));
    assert.match(context, new RegExp(secondLine));
    await app.normalFinish(second, `Mira moves into the chorus and sings, "${secondLine}."`);
    assert.equal(app.entries.size, 1, 'A continuation updates the same performance memory');
    assert.equal(app.history.get('res.performance.v1').lyricCursor, 2);
    assert.equal(app.history.get('res.performance.v1').phase, 'chorus');
    const secondHistory = structuredClone(app.history);
    const secondDocument = structuredClone(app.documentRows);
    app.documentRows.pop();
    app.history.clear(); for (const [key, value] of firstHistory) app.history.set(key, value);
    await app.hooks.get('onHistoryNavigated')({ cause: 'undo' });
    assert.doesNotMatch([...app.entries.values()][0].text, /moves into the chorus/);
    const restored = await app.normalStart();
    assert.match(restored.context.temporaryLorebookEntries[0].content, /Previously covered lyric-reference lines: 1/);
    app.history.clear(); for (const [key, value] of secondHistory) app.history.set(key, value);
    app.documentRows.splice(0, app.documentRows.length, ...secondDocument);
    await app.hooks.get('onHistoryNavigated')({ cause: 'redo' });
    const third = await app.normalStart();
    const thirdContext = third.context.temporaryLorebookEntries[0].content;
    assert.match(thirdContext, /Previously covered lyric-reference lines: 2/);
    assert.match(thirdContext, new RegExp(thirdLine));
    assert.doesNotMatch(thirdContext, new RegExp(firstLine + '|' + secondLine));
    await app.normalFinish(third, 'The song ends.');
    assert.equal(app.history.get('res.performance.v1'), null);
    assert.match([...app.entries.values()][0].text, /Narrative music progress: finished/);
    const afterEnd = await app.normalStart();
    assert.equal(afterEnd.context, undefined);
});

test('a cancelled continuation does not advance music progress or rewrite the saved memory', async () => {
    const app = await runtime();
    await app.begin();
    app.respond(['The verse begins. Mira plays.'], true);
    await app.finish();
    const progress = structuredClone(app.history.get('res.performance.v1'));
    const entry = structuredClone([...app.entries.values()][0]);
    const next = await app.normalStart();
    await app.normalFinish(next, 'The chorus begins.', false);
    assert.deepEqual(app.history.get('res.performance.v1'), progress);
    assert.deepEqual([...app.entries.values()][0], entry);
});

test('dialogue, hypothetical endings and a physical bridge do not terminate or reposition the music', async () => {
    for (const text of ['Mira says, "The song ends."', 'If the song ends, Nora will leave.',
        'Nora remembers how the song ended.', 'Mira moves to the bridge of the ship.',
        'Mira says, “The chorus begins.”', "Mira says, 'The song ends.'", 'The song ends tomorrow.',
        'There is no evidence the song ended.']) {
        const app = await runtime();await app.begin(false);app.respond(['The verse begins. Mira plays.'],true);await app.finish();
        const next=await app.normalStart();await app.normalFinish(next,text);
        assert.equal(app.history.get('res.performance.v1')?.phase,'verse',text);
    }
});

test('only unquoted standalone place headers identify a memory venue',async()=>{
    const app=await runtime();app.documentRows.push({sectionId:1000,section:{text:'[Location: Riverside Cafe]\nMira says, "The old poster reads:\n[Location: Hidden Vault]\n"\n[Date: 2026-12-03]'}});
    await app.begin();app.respond(['Mira plays quietly.'],true);await app.finish();
    assert.match([...app.entries.values()][0].text,/Scene context: \[Location: Riverside Cafe\]/);
    assert.doesNotMatch([...app.entries.values()][0].displayName,/Hidden Vault|Date:/);
});

test('the live concludes wording and manual explicit endings stop continuity without ending a mere phrase',async()=>{
    for(const text of ['As the song concludes with a final, lingering chord, Mira lets the sound fade naturally.',
        'The performance draws to a close.', 'Mira finishes the song.']){
        const app=await runtime();await app.begin(false);app.respond([text],true);await app.finish();
        assert.equal(app.history.get('res.performance.v1'),null,text);
    }
    const app=await runtime();await app.begin(false);app.respond(['Mira finishes the delicate fingerpicked pattern.'],true);await app.finish();
    assert.ok(app.history.get('res.performance.v1'),'Finishing a pattern is not finishing the song');
    app.documentRows.push({sectionId:1000,section:{text:'The song concludes.'}});
    assert.equal((await app.normalStart()).context,undefined,'An authored ending after the last stored passage also stops carried music');
});

test('a later between-songs pause or an actual next-song transition retires the earlier track',async()=>{
    for(const text of ['The soft clink of porcelain fills the space between songs. Mira begins to strum before transitioning into the next song.',
        'Mira transitions into the next song.']){
        const app=await runtime();await app.begin(false);app.respond(['The verse begins. Mira plays.'],true);await app.finish();
        const next=await app.normalStart();await app.normalFinish(next,text);assert.equal(app.history.get('res.performance.v1'),null,text);
    }
});

test('managed memories omit known quoted lyrics without changing the source or ordinary dialogue',async()=>{
    const app=await runtime();const lyrics='Silver paper lanterns cross the water\nAmber shadows gather near the doorway';
    await app.begin(true,'lyrics-memory',{lyrics});
    const prose='Mira sings, "Silver paper lanterns cross the water..." Nora says, "Please leave that chair by the window."';
    app.respond([prose],true);const before=structuredClone(app.documentRows);await app.finish();
    const entry=[...app.entries.values()][0];assert.doesNotMatch(entry.text,/Silver paper lanterns cross the water/);
    assert.match(entry.text,/previously quoted lyric fragment omitted/);
    assert.match(entry.text,/Please leave that chair by the window/);assert.deepEqual(app.documentRows,before);
    app.documentRows.pop();await app.hooks.get('onHistoryNavigated')({cause:'undo'});assert.equal(app.entries.get(entry.id).enabled,false);
});

test('following mornings and overnight end carry-over, while quoted or planned jumps do not', async () => {
    for(const [text,ends] of [['The following morning, Mira returns.',true],['Overnight, snow covers the hall.',true],
        ['Mira says, "Listen:\nOne year later, the hall opens.\n"',false],['After a year, I will return.',false]]){
        const app=await runtime();await app.begin(false);app.respond(['The verse begins. Mira plays.'],true);await app.finish();
        app.documentRows.push({sectionId:1000,section:{text}});
        assert.equal(!!(await app.normalStart()).context,!ends,text);
    }
});

test('an instrumental or DJ continuation cannot reintroduce a supplied lyric reference', async () => {
    for(const mode of ['instrumental','hum','dj']){
        const app=await runtime();await app.begin(false,'non-vocal',{mode,lyrics:'Silver paper lanterns cross the water\nAmber shadows gather near the doorway'});
        app.respond(['The verse begins. Silver paper lanterns cross the water.'],true);await app.finish();
        const next=await app.normalStart();assert.doesNotMatch(next.context.temporaryLorebookEntries[0].content,/Amber shadows/);
    }
});

test('a later time header does not replace the memory venue, and editing its venue invalidates the source', async () => {
    const app=await runtime();app.documentRows.push({sectionId:1000,section:{text:'[Location: Riverside Cafe]\n[Date: 2026-12-03]\n[Time: 20:30 UTC+01:00]'}});
    await app.begin();app.respond(['Mira plays a short passage.'],true);await app.finish();
    const entry=[...app.entries.values()][0];assert.match(entry.displayName,/Riverside Cafe/);
    app.documentRows[0].section.text=app.documentRows[0].section.text.replace('Riverside Cafe','Different Hall');
    await app.hooks.get('onHistoryNavigated')({cause:'jump'});assert.equal(app.entries.get(entry.id).enabled,false);
});

test('control-only native handoffs do not create musical memories or consume ongoing progress and radio pacing', async () => {
    const first=await runtime();await first.begin();first.respond(['<|us','er|>'],true);await first.finish();
    assert.equal(first.entries.size,0);assert.equal(first.history.has('res.performance.v1'),false);
    const app=await runtime();await app.begin();app.respond(['The verse begins. Mira plays.'],true);await app.finish();
    const state=structuredClone(app.history.get('res.performance.v1'));
    const next=await app.normalStart();await app.normalFinish(next,'<|user|>');assert.deepEqual(app.history.get('res.performance.v1'),state);
    const radio=await runtime();await radio.hooks.get('onTextAdventureInput')({rawInputText:'/res-radio on'});
    const turn=await radio.normalStart();await radio.normalFinish(turn,'<|user|>');assert.equal(radio.history.has('res.radio.history.v1'),false);
});

test('a later explicit year jump does not carry an old performance into the new scene', async () => {
    for (const jump of ['One year later, Mira returns to the hall.', 'After a year, Mira returns.', '[Time skip: 1 year]', 'The next morning, Mira returns.']) {
    const app = await runtime();
    await app.begin(false);
    app.respond(['The verse begins. Mira plays.'], true);
    await app.finish();
    app.documentRows.push({ sectionId: 1000, section: { text: jump } });
    const next = await app.normalStart();
    assert.equal(next.context, undefined);
    }
});

test('completed memory and progress writes target the captured generation node', async () => {
    const app = await runtime({ nodeId: 321 });
    await app.begin();
    app.respond(['The verse begins. Mira plays.'], true);
    await app.finish();
    const writes = app.historyWrites.filter(row => ['res.performance.v1', 'res.memories.last.v2'].includes(row.key));
    assert.ok(writes.length >= 2);
    assert.ok(writes.every(row => row.nodeId === 321));
});

test('a continuation removed before its end callback does not append ghost narrative to a memory', async () => {
    const app = await runtime();
    await app.begin();
    app.respond(['The verse begins. Mira plays.'], true);
    await app.finish();
    const entry = structuredClone([...app.entries.values()][0]);
    const progress = structuredClone(app.history.get('res.performance.v1'));
    const next = await app.normalStart();
    await app.hooks.get('onResponse')({ continuityId: next.id, text: ['A discarded chorus begins.'], final: true });
    await app.finish(next.id);
    assert.deepEqual([...app.entries.values()][0], entry);
    assert.deepEqual(app.history.get('res.performance.v1'), progress);
});

test('musical memories and progress follow accepted text after another script corrects the draft',async()=>{
    const app=await runtime();await app.begin();
    app.respond(['Mira announces an undisclosed secret.'],true);
    app.documentRows.at(-1).section.text='Mira asks an ordinary question.';
    await app.finish();assert.match([...app.entries.values()][0].text,/Mira asks an ordinary question/);
    assert.doesNotMatch([...app.entries.values()][0].text,/announces an undisclosed secret/);
    const next=await app.normalStart();await app.hooks.get('onBeforeContextBuild')({continuityId:next.id,dryRun:false});
    const section={sectionId:1000,section:{text:'The chorus begins. Mira asks what happened.'}};app.documentRows.push(section);
    await app.hooks.get('onResponse')({continuityId:next.id,text:['Mira reveals another secret.'],final:true});await app.finish(next.id);
    assert.match(app.history.get('res.performance.v1').narrative,/chorus begins/);
    assert.doesNotMatch([...app.entries.values()][0].text,/reveals another secret/);
});

test('a fully withheld new musical reply creates no ghost memory',async()=>{
    const app=await runtime();await app.begin();app.respond(['A proposed but unaccepted reply.'],true);app.documentRows.pop();
    await app.finish();assert.equal(app.entries.size,0);assert.equal(app.history.has('res.performance.v1'),false);
});

test('inactive radio tolerates callbacks without a continuity ID', async () => {
    const app = await runtime();
    await app.hooks.get('onGenerationRequested')({});
    assert.equal(await app.hooks.get('onBeforeContextBuild')({}), undefined);
    assert.equal(app.hooks.get('onContextBuilt')({messages: []}), undefined);
    assert.doesNotThrow(() => app.hooks.get('onResponse')({text: []}));
    await app.hooks.get('onGenerationEnd')({});
    assert.equal(app.history.size, 0);
});

test('random radio is story-specific, opt-in and paced by completed turns', async () => {
    const app = await runtime();
    const request = app.hooks.get('onGenerationRequested');
    const build = app.hooks.get('onBeforeContextBuild');
    const fallback = app.hooks.get('onContextBuilt');
    const input = app.hooks.get('onTextAdventureInput');
    const historyKey = 'res.radio.history.v1';
    await request({continuityId: 'off'});
    assert.equal(await build({continuityId: 'off'}), undefined);
    assert.deepEqual(await input({rawInputText: '/res-radio on'}), {
        inputText: '', stopGeneration: true, stopFurtherScripts: true
    });
    const anotherStory = await runtime();
    await anotherStory.hooks.get('onGenerationRequested')({continuityId: 'other'});
    assert.equal(await anotherStory.hooks.get('onBeforeContextBuild')({continuityId: 'other'}), undefined);
    await request({continuityId: 'cancel'});
    app.respond(['partial'], false, 'cancel');
    await app.finish('cancel');
    assert.equal(app.history.has(historyKey), false);
    let lastCue = -3;
    let lastTitle = '';
    let moments = 0;
    for (let n = 0; n < 40; n++) {
        const continuityId = `radio-${n}`;
        await request({continuityId});
        assert.equal(await build({continuityId, dryRun: true}), undefined);
        const result = await build({continuityId});
        if (result) {
            const context = result.temporaryLorebookEntries[0].content;
            const title = context.match(/Featured track: (.+)/)[1];
            assert.notEqual(title, lastTitle);
            assert.ok(n - lastCue >= 3);
            assert.match(context, /existing radio or stream would naturally be audible/);
            assert.match(context, /Do not quote lyrics/);
            const injected = fallback({continuityId, messages: [{role: 'user', content: 'Keep this'}]});
            assert.equal(injected.messages[0].content, context);
            assert.equal(injected.messages[1].content, 'Keep this');
            assert.equal(fallback({continuityId, messages: injected.messages}), undefined);
            lastTitle = title;
            lastCue = n;
            moments++;
        }
        app.respond(['Complete'], false, continuityId);
        app.respond([], true, continuityId);
        await app.finish(continuityId);
    }
    assert.ok(moments >= 2);
    assert.equal(app.history.get(historyKey).turn, 40);
    const reloaded = await runtime({story: app.story, history: app.history});
    await reloaded.hooks.get('onGenerationRequested')({continuityId: 'reload'});
    reloaded.respond(['Complete'], true, 'reload');
    await reloaded.finish('reload');
    assert.equal(app.history.get(historyKey).turn, 41);
    await input({rawInputText: '/res-radio off'});
    await request({continuityId: 'off-again'});
    assert.equal(await build({continuityId: 'off-again'}), undefined);
    app.respond(['Complete'], true, 'off-again');
    await app.finish('off-again');
    assert.equal(app.history.get(historyKey).turn, 41);
});

if (process.argv.includes('--reproduce')) {
    const streamed = await runtime();
    await streamed.begin();
    streamed.respond(['Mira ', 'sings.'], false);
    streamed.respond([], true);
    await streamed.finish();
    assert.equal(streamed.entries.size, 0);
    const restricted = await runtime({ permission: false });
    await restricted.begin();
    restricted.respond(['Mira sings.'], true);
    await restricted.finish();
    assert.equal(restricted.entries.size, 0);
    assert.equal(restricted.permissionRequests.length, 0);
    console.log(JSON.stringify({ reproduced: true, emptyFinalStream: streamed.storage.get('res.status'), missingPermission: restricted.storage.get('res.status') }, null, 2));
    process.exit(0);
}

const streamed = await runtime();
await streamed.begin();
streamed.respond(['Mira ', 'sings'], false);
streamed.respond([' softly.'], false);
streamed.respond([], true);
await streamed.finish();
assert.equal(streamed.entries.size, 1);
const saved = [...streamed.entries.values()][0];
assert.match(saved.text, /Recorded narrative:\nMira sings softly\./);
assert.match(saved.displayName, /^Fixture composition — Location and story time unspecified · /);
assert.equal(saved.enabled, true);
assert.equal(streamed.categories.get(saved.category).name, 'Musical Memories');
await streamed.finish();
assert.equal(streamed.entries.size, 1);
assert.equal(streamed.notices.length, 1);
assert.match(streamed.notices[0].message, /Musical Memories/);

const finalOnly = await runtime();
await finalOnly.begin();
finalOnly.respond(['The song ', 'ends.'], true);
await finalOnly.finish();
assert.match([...finalOnly.entries.values()][0].text, /Recorded narrative:\nThe song ends\./);

const granted = await runtime({ permission: false });
assert.equal((await granted.begin()).stopGeneration, false);
assert.deepEqual(granted.permissionRequests, ['lorebookEdit']);
granted.respond(['A completed scene.'], true);
await granted.finish();
assert.equal(granted.entries.size, 1);

const denied = await runtime({ permission: false, grantPermission: false });
assert.equal((await denied.begin()).stopGeneration, true);
assert.equal(denied.storage.has('res.active'), false);
assert.equal(denied.entries.size, 0);
assert.match(denied.storage.get('res.status'), /Lorebook.*permission/i);
assert.equal(denied.notices[0].settings.type, 'error');

const disabled = await runtime({ permission: false });
await disabled.begin(false);
disabled.respond(['A completed scene.'], true);
await disabled.finish();
assert.equal(disabled.entries.size, 0);
assert.equal(disabled.categories.size, 0);
assert.equal(disabled.permissionRequests.length, 0);

const cancelled = await runtime();
await cancelled.begin();
cancelled.respond(['Incomplete scene'], false);
await cancelled.finish();
assert.equal(cancelled.entries.size, 0);
assert.match(cancelled.storage.get('res.status'), /Musical memory not saved/);
assert.equal(cancelled.notices[0].settings.type, 'error');

const empty = await runtime();
await empty.begin();
empty.respond([], true);
await empty.finish();
assert.equal(empty.entries.size, 0);

const otherGeneration = await runtime();
await otherGeneration.begin();
otherGeneration.respond(['Unrelated scene'], true, 'other-generation');
await otherGeneration.finish('other-generation');
assert.equal(otherGeneration.entries.size, 0);
otherGeneration.respond(['Correct scene'], true);
await otherGeneration.finish();
assert.equal(otherGeneration.entries.size, 1);

const writeFailure = await runtime({ writeFails: true });
await writeFailure.begin();
writeFailure.respond(['A completed scene.'], true);
await writeFailure.finish();
assert.equal(writeFailure.entries.size, 0);
assert.match(writeFailure.storage.get('res.status'), /Musical memory failed: Fixture Lorebook write failed/);
assert.equal(writeFailure.notices[0].settings.type, 'error');

const brokenToast = await runtime({ toastFails: true });
await brokenToast.begin();
brokenToast.respond(['A completed scene.'], true);
await brokenToast.finish();
assert.equal(brokenToast.entries.size, 1);
assert.match(brokenToast.storage.get('res.status'), /Musical Memories/);

const retried = await runtime();
await retried.begin();
retried.respond(['First scene.'], true);
await retried.finish();
retried.documentRows.pop();
await retried.hooks.get('onHistoryNavigated')({ cause: 'retry' });
assert.equal([...retried.entries.values()][0].enabled, false);
await retried.hooks.get('onBeforeContextBuild')({ continuityId: 'generation', dryRun: false });
retried.respond(['Replacement scene.'], true);
await retried.finish();
assert.equal(retried.entries.size, 1);
assert.equal([...retried.entries.values()][0].enabled, true);
assert.match([...retried.entries.values()][0].text, /Replacement scene\./);

console.log('PASS: 11 Lorebook lifecycle scenarios, including streamed text, permissions, errors, cancellation, retries and duplicate end events.');
