import { build } from 'esbuild';
import { statSync } from 'node:fs';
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
