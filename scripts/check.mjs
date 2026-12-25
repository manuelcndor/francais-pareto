import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const files = [join(rootDir, 'server.js')];
for (const dir of ['src', 'scripts', 'tests']) {
  const fullDir = join(rootDir, dir);
  try {
    for (const entry of readdirSync(fullDir)) {
      if (entry.endsWith('.js') || entry.endsWith('.mjs')) {
        files.push(join(fullDir, entry));
      }
    }
  } catch {
    // Directory may not exist
  }
}

for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

console.log(`Syntax OK (${files.length} files checked)`);
