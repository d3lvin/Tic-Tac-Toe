// Optional zero-dependency dev server (Node built-ins only).
// The game has NO dependencies — this just serves the files over http://
// because ES modules can't load from file:// URLs.
//
//   node serve.mjs        → http://localhost:4173
//
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

// Trailing separator matters: the startsWith() guard below relies on it so a
// request like /../XOXOsecret can't resolve to a sibling directory.
const root = fileURLToPath(new URL('.', import.meta.url));
const port = process.env.PORT || 4173;
const host = process.env.HOST || '127.0.0.1'; // loopback only; not exposed to LAN

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

createServer(async (req, res) => {
  let path = decodeURIComponent(req.url.split('?')[0]);
  if (path === '/') path = '/index.html';
  const filePath = normalize(join(root, path));
  // Confine every request to the project directory (root ends with a separator,
  // so a sibling like <root>secret cannot pass this check).
  if (!filePath.startsWith(root)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const data = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': TYPES[extname(filePath).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, host, () => console.log(`Tic-Tac-Toe running at http://localhost:${port}`));
