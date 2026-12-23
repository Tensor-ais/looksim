/**
 * 클라이언트 리소스와 서버 번들 조립.
 * @namespace build
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const types = {
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.txt': 'text/plain',
};
// 테스트와 기존 HTML은 리소스를 동일한 상대 경로로 참조한다.
fs.rmSync('dist', {
  recursive: true,
  force: true,
});
fs.mkdirSync('dist/server', {
  recursive: true,
});
fs.mkdirSync('server', {
  recursive: true,
});
fs.copyFileSync('src/index.html', 'dist/index.html');
fs.copyFileSync('src/server/api.mjs', 'server/api.mjs');
for (const directory of ['game', 'render', 'network', 'ui', 'styles', 'assets']) {
  for (const file of fs.readdirSync('src/' + directory))
    fs.cpSync('src/' + directory + '/' + file, 'dist/' + file, {
      recursive: true,
      force: false,
      errorOnExist: true,
    });
}
const assets = {};
for (const file of fs.readdirSync('dist', {
  recursive: true,
})) {
  const route = file.split(path.sep).join('/');
  if (
    route === 'lookism-title.png' ||
    (route.startsWith('portraits/') && route.endsWith('.webp')) ||
    route.startsWith('server/') ||
    !types[path.extname(file)]
  )
    continue;
  assets['/' + route] = [types[path.extname(file)], fs.readFileSync('dist/' + file).toString('base64')];
}
const api = fs.readFileSync('src/server/api.mjs', 'utf8');
const handler = fs.readFileSync('src/server/worker.mjs', 'utf8');
fs.writeFileSync(
  'dist/server/index.js',
  api + '\nconst assets=' + JSON.stringify(assets) + ';\n' + handler,
);
console.log('Built', Object.keys(assets).length, 'assets + Worker');
