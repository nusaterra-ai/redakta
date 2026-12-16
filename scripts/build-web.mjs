// Build the Workbench site without packaging local models, binaries or archived designs.
import './check-workbench.mjs';
import { cpSync, mkdtempSync, appendFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const out = mkdtempSync(join(tmpdir(), 'workbench-web-'));
const files = ['index.html', 'redakta-obsidian.js', 'redakta-obsidian.css', '_headers',
  'assets/favicon.svg', 'paper/redakta-uupdp-2026.pdf'];
for (const type of ['digital', 'scanned']) {
  for (const state of ['before', 'after']) files.push('assets/' + type + '-' + state + '.webp');
}
for (const name of files) cpSync(new URL('../web/'+name, import.meta.url), join(out,name));
if (process.argv.includes('--preview')) {
  appendFileSync(join(out, '_headers'),'\n/*\n  X-Robots-Tag: noindex, nofollow\n');
  writeFileSync(join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
}
console.log(out);
