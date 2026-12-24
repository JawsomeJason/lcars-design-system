#!/usr/bin/env node
// Serves docs/ on localhost, rebuilds when a source changes, and reloads the open page.
// `PORT=6100 npm run dev` fixes the port. The reload script is added to each page as it is served, never written to docs/.
import { execFile } from 'node:child_process';
import { watch } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(root, 'docs');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.txt': 'text/plain' };

const client = `<script>{
  const events = new EventSource('/__live');
  events.addEventListener('reload', () => location.reload());
  events.addEventListener('failed', (e) => {
    const box = document.querySelector('#live-error') ?? document.body.appendChild(document.createElement('pre'));
    box.id = 'live-error';
    box.role = 'alert';
    box.style.cssText = 'position:fixed;inset:auto 0 0;z-index:9999;margin:0;padding:1rem;max-height:50vh;overflow:auto;background:#300;color:#fff;font:14px/1.4 monospace;white-space:pre-wrap';
    box.textContent = 'Build failed. This is the last good page.\\n\\n' + JSON.parse(e.data);
  });
}</script>`;

const pages = new Set();
let failure = '';
const send = (page, event, data = '') => page.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

const build = () => new Promise((done) => {
  execFile(process.execPath, [join(root, 'scripts/build.mjs')], (error, stdout, stderr) => {
    const recovered = failure && !error;
    failure = error ? stderr || error.message : '';
    if (failure) {
      console.error(failure);
      for (const page of pages) send(page, 'failed', failure);
    } else if (recovered || stdout.includes('wrote docs/')) {
      console.log(stdout.trim() || 'fixed');
      for (const page of pages) send(page, 'reload');
    }
    done();
  });
});

let timer, building = false, again = false;
const rebuild = async () => {
  if (building) { again = true; return; }
  building = true;
  do { again = false; await build(); } while (again);
  building = false;
};
const changed = () => { clearTimeout(timer); timer = setTimeout(rebuild, 60); };

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (pathname === '/__live') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    res.write('retry: 500\n\n');
    pages.add(res);
    req.on('close', () => pages.delete(res));
    if (failure) send(res, 'failed', failure);
    return;
  }
  try {
    const file = join(docs, decodeURIComponent(pathname.endsWith('/') ? `${pathname}index.html` : pathname));
    if (!file.startsWith(docs + sep)) throw new Error('outside docs');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(extname(file) === '.html' ? body.toString().replace('</body>', () => `${client}</body>`) : body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
  }
});

await build();
for (const dir of ['scripts', 'css', 'js', 'fonts', 'tokens']) watch(join(root, dir), { recursive: true }, changed);
watch(root, (_, name) => name === 'package.json' && changed());
server.listen(Number(process.env.PORT ?? 0), '127.0.0.1', () => console.log(`http://localhost:${server.address().port}/`));
