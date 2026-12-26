import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const entryPoint = resolve(rootDir, 'src/main.js');
const outfile = resolve(rootDir, 'public/app.js');

const start = Date.now();
await build({
  entryPoints: [entryPoint],
  outfile,
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  platform: 'browser',
  charset: 'utf8',
  logLevel: 'info'
});

const sizeKb = (statSync(outfile).size / 1024).toFixed(1);
console.log(`Built public/app.js (${sizeKb} KB) in ${Date.now() - start}ms`);

// Version the complete offline set together, including changes to the worker itself.
const worker = readFileSync(resolve(rootDir, 'scripts/service-worker.js'), 'utf8');
const assets = {};
for (const file of ['index.html', 'app.js', 'styles.css', 'paris.svg', 'manifest.webmanifest', 'parlez-192.png', 'parlez-512.png']) {
  const bytes = readFileSync(resolve(rootDir, 'public', file));
  assets[file === 'index.html' ? '/' : '/' + file] = 'sha256-' + createHash('sha256').update(bytes).digest('base64');
}
const release = createHash('sha256').update(worker).update(JSON.stringify(assets)).digest('hex').slice(0, 16);
writeFileSync(resolve(rootDir, 'public/sw.js'),
  `const release = '${release}';\nconst assets = ${JSON.stringify(assets)};\n${worker}`);
