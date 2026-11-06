// A minimal static server for local play. Never reaches out to the network.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
};

export function serve(port = Number(process.env.PORT ?? 5173)) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const clean = normalize(decodeURIComponent(url.pathname));
    const path = join(ROOT, clean === sep || clean === '/' ? 'index.html' : clean);
    if (!path.startsWith(ROOT)) {
      res.writeHead(403).end();
      return;
    }
    try {
      const body = await readFile(path);
      res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const server = await serve();
  console.log(`Formicary is at http://127.0.0.1:${server.address().port}`);
}
