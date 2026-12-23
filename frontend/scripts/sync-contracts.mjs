// Copies the shared validation rules from the backend. With --check, only reports a difference.
import { readFileSync, writeFileSync } from 'node:fs';

const from = new URL('../../backend/src/contracts.ts', import.meta.url);
const to = new URL('../src/app/contracts.ts', import.meta.url);
const read = (url) => readFileSync(url, 'utf8').replace(/\r\n/g, '\n');
const source = read(from);

if (process.argv.includes('--check')) {
  if (source !== read(to)) {
    console.error('src/app/contracts.ts is out of date. Run: npm run sync:contracts');
    process.exit(1);
  }
} else {
  writeFileSync(to, source);
}
