// The game on this computer: `node dev.mjs`. With `node dev.mjs lan`, phones on the same Wi-Fi can open it too.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { networkInterfaces } from 'node:os'; import { join, extname } from 'node:path'; import { fileURLToPath } from 'node:url';
const lan = process.argv[2] === 'lan', port = +process.env.PORT || 8124, root = fileURLToPath(new URL('.', import.meta.url)), TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.gltf': 'model/gltf+json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
createServer(async (q, r) => {
  try {
    const path = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (path.includes('..') || !/^\/($|[\w-]+\.(js|html)$|(assets|lib)\/[\w/.-]+$)/.test(path)) return r.writeHead(404).end(); // only the game itself
    const file = join(root, path === '/' ? 'index.html' : path), data = await readFile(file); r.writeHead(200, { 'content-type': TYPE[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' }).end(data);
  } catch (e) { r.writeHead(e.code === 'ENOENT' || e.code === 'EISDIR' ? 404 : 400).end(); }
}).listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => { console.log(`Coralin: http://localhost:${port}`); if (lan) for (const a of Object.values(networkInterfaces()).flat()) if (a.family === 'IPv4' && !a.internal) console.log(`On your phone: http://${a.address}:${port}`); });
