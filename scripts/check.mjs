import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Script } from 'node:vm';
import { stripTypeScriptTypes } from 'node:module';

const native = readFileSync(new URL('../Resonance-Native-Bridge.naiscript', import.meta.url), 'utf8');
const userscript = readFileSync(new URL('../Resonance-for-NovelAI.user.js', import.meta.url), 'utf8');
assert.match(native, /^\/\*---\ncompatibilityVersion: naiscript-1\.0\n/);
const version = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
assert.ok(native.includes('\nversion: ' + version + '\n'));
assert.ok(native.includes('const VERSION = "' + version + '";'));
assert.match(userscript, /@version\s+0\.9\.3-alpha/);
assert.match(userscript, /const VERSION = "0\.9\.3-alpha";/);
assert.match(userscript, /@namespace\s+novelai\.resonance/);
assert.doesNotMatch(userscript, /\bPlayer\b/);
new Script(userscript);
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
new AsyncFunction('api', stripTypeScriptTypes(native, {mode:'strip'}));
for (const source of [native, userscript]) {
    assert.match(source, /Author: Adam Sas/);
    assert.match(source, /Copyright \(c\) 2026 Adam Sas/);
    assert.match(source, /SPDX-License-Identifier: PolyForm-Noncommercial-1\.0\.0/);
    assert.doesNotMatch(source, /Resonance Non-Commercial License/);
    assert.doesNotMatch(source, /C:[/\\]|sasit89|BEGIN (?:RSA |OPENSSH )?PRIVATE KEY/);
}
const fullLicense = readFileSync(new URL('../LICENSE', import.meta.url), 'utf8').trimEnd();
assert.ok(fullLicense.length > 4000);
const embeddedLicense = fullLicense.split('\n').map(line => ' *' + (line ? ' ' + line : '')).join('\n');
const nativeLicense = fullLicense.split('\n').map(line => '//' + (line ? ' ' + line : '')).join('\n');
assert.ok(native.includes(nativeLicense) && userscript.includes(embeddedLicense));
assert.match(userscript, /@license\s+PolyForm-Noncommercial-1\.0\.0/);
const guide = readFileSync(new URL('../docs/User-Guide.md', import.meta.url), 'utf8');
for (const [, image] of guide.matchAll(/!\[[^\]]*\]\(images\/([^)]*)\)/g)) {
    assert.ok(readdirSync(new URL('../docs/images/', import.meta.url)).includes(image));
}
console.log('PASS: Script syntax, import manifest, versions, namespace, licenses, image links and source privacy checks.');
