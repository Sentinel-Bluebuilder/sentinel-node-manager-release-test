// ─── Two builds of one commit: are the installed files the same? ───
//   node tools/compare-builds.mjs <first dist> <second dist> <win|mac|linux> <commit> <out dir>
// Writes REPRODUCED-<os>-<arch>.json only when every file is equal; the release workflow signs it with the rest.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const [first, second, os, commit, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
let failed = false;
for (const arch of ['x64', 'arm64']) {
  const name = `FILES-${os}-${arch}.json`;
  const raw = readFileSync(path.join(first, name));
  const a = JSON.parse(raw);
  const b = new Map(JSON.parse(readFileSync(path.join(second, name), 'utf8')).files.map((f) => [f.path, f.sha256]));
  const wrong = a.files.filter((f) => b.get(f.path) !== f.sha256).map((f) => f.path);
  const known = new Set(a.files.map((f) => f.path));
  wrong.push(...[...b.keys()].filter((p) => !known.has(p)).map((p) => `only in the second build: ${p}`));
  console.log(`${os} ${arch}: ${a.files.length} files, ${wrong.length} different`);
  for (const w of wrong.slice(0, 50)) console.log(`  ${w}`);
  if (wrong.length || a.commit !== commit) { failed = true; continue; }
  const result = { schema: 1, version: a.version, commit, list: createHash('sha256').update(raw).digest('hex'), same: a.files.length, total: a.files.length };
  writeFileSync(path.join(out, `REPRODUCED-${os}-${arch}.json`), JSON.stringify(result));
}
process.exit(failed ? 1 : 0);
