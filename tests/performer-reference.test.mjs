import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../Resonance-for-NovelAI.user.js', import.meta.url), 'utf8');

function excerpt(startMarker, endMarker) {
    const start = source.indexOf(startMarker);
    const end = source.indexOf(endMarker, start + 1);
    assert.ok(start >= 0 && end > start);
    return source.slice(start, end);
}

test('combined performer roles retain separate settings within the same story', () => {
    const saved = new Map();
    const result = runInNewContext(excerpt('    function performanceRoles(', '    function readProfileFields(') + `
        const roles = performanceRoles('Vocals & Guitar & guitar');
        const guitarKey = performerProfileKey('story-1', 'Mira', roles[1]);
        const vocalsKey = performerProfileKey('story-1', 'Mira', roles[0]);
        localStorage.setItem(guitarKey, JSON.stringify({ skill: 'pro', fame: 'local', style: 'Fingerpicking' }));
        localStorage.setItem(vocalsKey, JSON.stringify({ skill: 'beginner', style: 'Soft phrasing' }));
        JSON.stringify([roles, loadPerformerProfile(guitarKey), loadPerformerProfile(vocalsKey),
            loadPerformerProfile(performerProfileKey('story-2', 'Mira', 'Guitar'))]);`, {
        localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) },
        normalize: value => value.toLowerCase(),
        skillLevels: { pro: '', beginner: '' }, fameLevels: { local: '' }
    });
    assert.deepEqual(JSON.parse(result), [
        ['Vocals', 'Guitar'], { skill: 'pro', fame: 'local', style: 'Fingerpicking' },
        { skill: 'beginner', fame: '', style: 'Soft phrasing' }, { skill: '', fame: '', style: '' }
    ]);
});

test('the panel configures the personal key without a menu command and sends it in the setlist.fm header', async () => {
    const fields = new Map(['key', 'search', 'artist', 'year', 'results'].map(name => [
        'setlist-' + name, { replaceChildren() {} }
    ]));
    fields.get('setlist-artist').value = 'Fixture Band';
    fields.get('setlist-year').value = '2025';
    const storage = new Map();
    const requests = [];
    const statuses = [];
    let answer = 'fixture-key';
    runInNewContext('let setlistRevision = 0; const SETLIST_KEY = "key";\n' +
        excerpt('    const setlistStorageAvailable', '    function renderResults('), {
        $: id => fields.get(id), status: (_id, message) => statuses.push(message),
        GM_getValue: (key, fallback) => storage.get(key) ?? fallback,
        GM_setValue: (key, value) => storage.set(key, value),
        GM_deleteValue: key => storage.delete(key),
        prompt: () => answer, storyId: () => 'fixture-story', URLSearchParams,
        request: async (url, headers) => { requests.push({ url, headers }); return { setlist: [] }; },
        renderSetlists: results => assert.equal(results.length, 0)
    });
    const search = fields.get('setlist-search').onclick;
    await search();
    assert.equal(requests.length, 0);
    assert.match(statuses.at(-1), /button above/);
    fields.get('setlist-key').onclick();
    assert.match(statuses.at(-1), /API key saved/);
    await search();
    assert.equal(requests.length, 1);
    const url = new URL(requests[0].url);
    assert.equal(url.origin + url.pathname, 'https://api.setlist.fm/rest/1.0/search/setlists');
    assert.deepEqual(Object.fromEntries(url.searchParams), { artistName: 'Fixture Band', year: '2025' });
    assert.equal(requests[0].headers['x-api-key'], 'fixture-key');
    answer = '';
    fields.get('setlist-key').onclick();
    await search();
    assert.equal(storage.size, 0);
    assert.equal(requests.length, 1);
});
