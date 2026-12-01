import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { test } from 'node:test';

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
    const entries = new Map();
    const categories = new Map();
    const notices = [];
    const permissionRequests = [];
    let permission = options.permission ?? true;
    let sequence = 0;
    const requirePermission = () => {
        if (!permission) throw new Error('Missing permission: lorebookEdit');
    };
    const api = {
        v1: {
            log() {},
            uuid: () => `fixture-${++sequence}`,
            random: { int: () => 87251 },
            storyStorage: {
                get: async key => story.get(key),
                set: async (key, value) => story.set(key, value)
            },
            historyStorage: {
                get: async key => history.get(key),
                set: async (key, value) => history.set(key, value)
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
            ui: {
                register: async () => {},
                toast: async (message, settings) => {
                    if (options.toastFails) throw new Error('Toast unavailable');
                    notices.push({ message, settings });
                }
            },
            lorebook: {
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
            await hooks.get('onBeforeContextBuild')({ continuityId: 'generation', dryRun: false });
        }
        return result;
    };
    const respond = (text, final, continuityId = 'generation') => hooks.get('onResponse')({ continuityId, text, final, model: 'glm-4-6' });
    const finish = (continuityId = 'generation') => hooks.get('onGenerationEnd')({ continuityId, model: 'glm-4-6' });
    return { begin, respond, finish, hooks, storage, story, history, entries, categories, notices, permissionRequests };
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
assert.equal(saved.displayName, 'Fixture composition — Musical scene');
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
await retried.hooks.get('onHistoryNavigated')({ cause: 'retry' });
assert.equal([...retried.entries.values()][0].enabled, false);
await retried.hooks.get('onBeforeContextBuild')({ continuityId: 'generation', dryRun: false });
retried.respond(['Replacement scene.'], true);
await retried.finish();
assert.equal(retried.entries.size, 1);
assert.equal([...retried.entries.values()][0].enabled, true);
assert.match([...retried.entries.values()][0].text, /Replacement scene\./);

console.log('PASS: 11 Lorebook lifecycle scenarios, including streamed text, permissions, errors, cancellation, retries and duplicate end events.');
