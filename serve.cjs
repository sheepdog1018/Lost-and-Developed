const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
};

const server = http.createServer((request, response) => {
  const url = request.url.split('?')[0];
  const route = url === '/' ? '/index.html' : url;
  const allowed = /^\/(?:index\.html|style\.css|script\.js|assets\/(?:audio|images)\/[a-z0-9-]+\.(?:mp3|webp|png))$/;
  if (!allowed.test(route)) {
    response.writeHead(404).end();
    return;
  }
  const file = path.join(__dirname, route.slice(1));
  fs.stat(file, (error, stats) => {
    if (error || !stats.isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      'Content-Type': types[path.extname(file)],
      'Content-Length': stats.size,
    });
    fs.createReadStream(file).on('error', () => response.destroy()).pipe(response);
  });
});

if (require.main === module) {
  server.listen(8000, '127.0.0.1', () => {
    console.log('Open http://127.0.0.1:8000 in your browser. Press Ctrl+C here to stop.');
  });
}

module.exports = server;
