const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = process.cwd();
const clients = new Set();
const ignored = new Set(['.git', 'archive', 'tmp', 'node_modules']);
const mime = { '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

function safePath(urlPath) {
  const requested = decodeURIComponent(urlPath.split('?')[0]);
  const target = path.resolve(root, requested.endsWith('/') ? `.${requested}index.html` : `.${requested}`);
  return target.startsWith(root) ? target : null;
}

const server = http.createServer((req, res) => {
  if (req.url === '/__live_reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'Access-Control-Allow-Origin': '*' });
    res.write('data: connected\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  const target = safePath(req.url);
  if (!target) return res.writeHead(403).end('Forbidden');
  fs.stat(target, (error, stat) => {
    if (error || !stat.isFile()) return res.writeHead(404).end('Not found');
    const ext = path.extname(target);
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    if (ext === '.html') {
      let html = fs.readFileSync(target, 'utf8');
      html = html.replace('</body>', '<script>new EventSource("/__live_reload").onmessage=(event)=>{if(event.data==="changed")location.reload();};</script></body>');
      return res.end(html);
    }
    fs.createReadStream(target).pipe(res);
  });
});

function watch(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (ignored.has(entry.name) || entry.name.startsWith('.')) continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) watch(full);
  }
  fs.watch(directory, { persistent: false }, (event, filename) => {
    if (filename && !String(filename).startsWith('.') && !String(filename).includes('dev-server.js')) {
      for (const client of clients) client.write('data: changed\n\n');
    }
  });
}

watch(root);
server.listen(4173, '127.0.0.1', () => console.log('Portfolio live server: http://127.0.0.1:4173/'));
