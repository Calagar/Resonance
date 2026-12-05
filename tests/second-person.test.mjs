import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../Resonance-for-NovelAI.user.js', import.meta.url), 'utf8');
const start = source.indexOf('    function toSecondPerson(');
const end = source.indexOf('    function setInput(', start);
assert.ok(start >= 0 && end > start);
const toSecondPerson = runInNewContext('(' + source.slice(start, end).trim() + ')');

const cases = [
    ['I am ready.', 'You are ready.'],
    ['I was alone, but I am ready.', 'You were alone, but you are ready.'],
    ["I'm listening to my song.", "You're listening to your song."],
    ["As I'm walking, I've found my way.", "As you're walking, you've found your way."],
    ["I've found it. I'll play it. I'd like to sing.", "You've found it. You'll play it. You'd like to sing."],
    ['I’m humming. I’ve stopped. I’ll listen. I’d rather wait.', 'You’re humming. You’ve stopped. You’ll listen. You’d rather wait.'],
    ["I wasn't ready, and I was not alone.", "You weren't ready, and you were not alone."],
    ['I wasn’t ready.', 'You weren’t ready.'],
    ['I still am here. I really was listening.', 'You still are here. You really were listening.'],
    ['I myself am ready. I no longer was afraid.', 'You yourself are ready. You no longer were afraid.'],
    ['She hands me my guitar; the song is mine, and I steady myself.', 'She hands you your guitar; the song is yours, and you steady yourself.'],
    ['Am I ready? Was I alone? Wasn’t I singing?', 'Are you ready? Were you alone? Weren’t you singing?'],
    ['I look up at 8 am.', 'You look up at 8 am.'],
    ['My melody is mine. Me and Mira listen.', 'Your melody is yours. You and Mira listen.'],
    ['I study a myriad of melodies.', 'You study a myriad of melodies.'],
    ['I whisper "I am fine; this is my song" and I listen.', 'You whisper "I am fine; this is my song" and you listen.'],
    ["I whisper 'I'm fine; this is mine' and I listen.", "You whisper 'I'm fine; this is mine' and you listen."],
    ['I recall “I’m here with my friends” and I smile.', 'You recall “I’m here with my friends” and you smile.'],
    ['I recall ‘I’m here’ and I smile.', 'You recall ‘I’m here’ and you smile.'],
    ['I stop.\nI am listening to myself.', 'You stop.\nYou are listening to yourself.'],
    ['You are already listening.', 'You are already listening.'],
    ['We remember our song.', 'We remember our song.'],
    ['I am \uE0000\uE001 here.', 'You are \uE0000\uE001 here.']
];
for (const [input, expected] of cases) assert.equal(toSecondPerson(input), expected, input);

const protectedCases = [
    ['I start singing Stand By Me on stage.', ['Stand By Me', 'Ben E. King'], 'You start singing Stand By Me on stage.'],
    ["I play Sweet Child O' Mine for Mira.", ["Sweet Child O’ Mine", "Guns N' Roses"], "You play Sweet Child O' Mine for Mira."],
    ['I hum Love Me Do and my heart races.', ['love me do'], 'You hum Love Me Do and your heart races.'],
    ['I walk into the old mine and hum.', [], 'You walk into the old mine and hum.'],
    ['I sing the bridge, i.e. the quiet part, and it is mine.', [], 'You sing the bridge, i.e. the quiet part, and it is yours.']
];
for (const [input, phrases, expected] of protectedCases) assert.equal(toSecondPerson(input, phrases), expected, input);

console.log('PASS: 28 DO narration conversion cases, including protected song titles.');
