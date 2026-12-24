// The dev server adds its reload script to the page it serves. The built docs/ must never hold it.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { once } from 'node:events';

const server = spawn(process.execPath, ['scripts/dev.mjs'], { env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'] });
try {
  let out = '';
  while (!out.includes('http://')) out += (await once(server.stdout, 'data'))[0];
  const served = await (await fetch(/http:\S+/.exec(out)[0])).text();
  assert.match(served, /__live/, 'the served page has no reload script');
  for (const file of readdirSync('docs', { recursive: true }).filter((f) => /\.(html|js|css)$/.test(f))) {
    assert.doesNotMatch(readFileSync(`docs/${file}`, 'utf8'), /__live/, `docs/${file} holds the reload script`);
  }
} finally {
  server.kill();
}
