#!/usr/bin/env node
// Downloads the reference frames (research/canon/frames.json) and candidate fonts (research/type/fonts.json)
// into reference/, which git ignores. Frames are Paramount's and fonts are third-party: never commit them.
// Skips files already present, so a rerun only fetches what is missing.
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const agent = { 'User-Agent': 'lcars-design-system-research/0.1 (fan project)' };

async function fetchAll(list, dir) {
  await mkdir(dir, { recursive: true });
  for (const { file, url } of list) {
    const path = join(dir, file);
    if (await access(path).then(() => true, () => false)) continue;
    const res = await fetch(url, { headers: agent });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    await writeFile(path, Buffer.from(await res.arrayBuffer()));
    console.log('fetched', file);
  }
}

const read = async (p) => JSON.parse(await readFile(join(root, p), 'utf8'));
await fetchAll(await read('research/canon/frames.json'), join(root, 'reference/frames'));
await fetchAll(await read('research/type/fonts.json'), join(root, 'reference/fonts'));
