import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const sourcePath = new URL('../Resonance-Native-Bridge.naiscript', import.meta.url);
const source = readFileSync(sourcePath, 'utf8');
const javaScript = stripTypeScriptTypes(source, { mode: 'strip' });
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
new AsyncFunction('api', javaScript);

async function runtime(options = {}) {
    const hooks = new Map();
    const storage = new Map();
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
    const begin = async (saveMemory = true, id = 'fixture-event') => {
        const event = {
            id, title: 'Fixture composition', artist: 'Fixture artist',
            action: 'I play the song.', mode: 'acoustic',
            performance: 'Singing with acoustic guitar', participants: [], saveMemory
        };
        const result = await hooks.get('onTextAdventureInput')({ rawInputText: `/res ${JSON.stringify(event)}`, continuityId: 'input' });
        if (!result.stopGeneration) {
            await hooks.get('onBeforeContextBuild')({ continuityId: 'generation', dryRun: false });
        }
        return result;
    };
    const respond = (text, final, continuityId = 'generation') => hooks.get('onResponse')({ continuityId, text, final, model: 'glm-4-6' });
    const finish = (continuityId = 'generation') => hooks.get('onGenerationEnd')({ continuityId, model: 'glm-4-6' });
    return { begin, respond, finish, hooks, storage, entries, categories, notices, permissionRequests };
}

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
