import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';

const files = new Map([
  ['/', 'index.html'],
  ...['index.html', 'style.css', 'story.js', 'sound.js', 'game.js', 'expansion-data.js', 'expansion-ui.js',
    'assets/watch.jpg', 'assets/workshop.jpg', 'assets/glasshouse.jpg', 'assets/tower.jpg',
    'assets/engine.jpg', 'assets/chart.jpg', 'assets/archive.jpg', 'assets/sluice.jpg',
    'assets/boathouse.jpg', 'assets/transmitter.jpg']
    .map(file => [`/${file}`, file]),
]);
const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  jpg: 'image/jpeg',
};
const useLan = process.argv.includes('--lan');
const portArgument = process.argv.find(argument => argument.startsWith('--port='));
const port = portArgument ? Number(portArgument.slice('--port='.length)) : 8080;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('请用 --port=8080 这样的格式指定有效端口。');
}

const server = createServer(async (request, response) => {
  const file = files.get((request.url || '').split('?')[0]);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  if (!file) {
    response.writeHead(404).end();
    return;
  }
  const path = new URL(file, import.meta.url);
  const info = await stat(path).catch(() => null);
  if (!info?.isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'Content-Type': types[file.split('.').at(-1)],
    'Content-Length': info.size,
    'Cache-Control': 'no-cache',
  });
  if (request.method === 'HEAD') response.end();
  else createReadStream(path).on('error', () => response.destroy()).pipe(response);
});

server.listen(port, useLan ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`电脑预览 http://127.0.0.1:${port}/`);
  if (useLan) {
    for (const network of Object.values(networkInterfaces()).flat()) {
      if (network?.family === 'IPv4' && !network.internal) console.log(`同一 Wi-Fi 下手机可打开 http://${network.address}:${port}/`);
    }
  }
});
