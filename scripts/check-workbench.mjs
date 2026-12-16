import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const html = read('web/index.html');
const version = read('Cargo.toml').match(/^version = "([^"]+)"/m)[1];
const base = 'https://github.com/nusaterra-ai/redakta/releases/download/v' + version + '/NusaTerra-Workbench-v' + version + '-';
const links = Array.from(html.matchAll(/href="([^"]+\/releases\/download\/[^"]+)"/g), m => m[1]);
const expected = [];
for (const edition of ['all-in-one','lite']) {
  for (const file of ['windows-x64-EDITION-setup.exe','windows-x64-EDITION.zip','macos-arm64-EDITION.dmg','linux-x64-EDITION.tar.gz']) {
    const url = base + file.replace('EDITION', edition);
    expected.push(url, url + '.sha256');
  }
}
assert.deepEqual(links.sort(), expected.sort());
assert.match(html, /AGPL-3.0/);
assert.doesNotMatch(html, /0 SOCKETS|ZERO RECOVERABLE|releases\/latest/);
assert.equal(html.match(/class="finding-row"/g).length, 5);
console.log('Verified eight package and checksum pairs, edition disclosure and sample size.');
