import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(path.join(tmpdir(), 'mistsea-demo-'));

mkdirSync(path.join(tmp, 'demo'), { recursive: true });
mkdirSync(path.join(tmp, 'source'), { recursive: true });
copyFileSync(path.join(here, 'tower.mjs'), path.join(tmp, 'demo', 'tower.mjs'));
copyFileSync(path.join(here, 'source', 'buffer.js'), path.join(tmp, 'source', 'buffer.js'));

const bufferPath = path.join(tmp, 'source', 'buffer.js');
const pristine = readFileSync(bufferPath, 'utf8');
const towerPath = path.join(tmp, 'demo', 'tower.mjs');
const failures = [];

function runTower() {
  return spawnSync(process.execPath, [towerPath], { cwd: tmp, encoding: 'utf8' });
}

function scenario(n, title, expected, mutate) {
  writeFileSync(bufferPath, pristine);
  if (mutate) mutate();
  const r = runTower();
  const out = `${r.stdout ?? ''}${r.stderr ?? ''}`.trimEnd();
  const ok = expected(r, out);
  if (!ok) failures.push(n);
  console.log(`${n}. ${title}`);
  for (const line of out.split(/\r?\n/)) console.log(`   ${line}`);
  console.log(`   exit ${r.status}  ${ok ? 'PASS' : 'FAIL'}`);
  console.log('');
}

try {
  scenario(1, 'Healthy source', (r, out) => r.status === 42 && out.includes('MASK 7'));

  scenario(2, 'Change one line in appendByte', (r, out) => r.status === 5 && out.includes('MASK 5'), () => {
    writeFileSync(bufferPath, pristine.replace(
      'state.data[state.len] = x & 0xff;',
      'state.data[state.len] = x & 0x7f;',
    ));
  });

  scenario(3, 'Rename initBuffer', (r, out) => r.status === 255 && out.includes('BITFIELD-INVALID bit0 DEF-COUNT=0'), () => {
    writeFileSync(bufferPath, pristine.replace(
      'export function initBuffer(state) {',
      'export function resetBuffer(state) {',
    ));
  });

  scenario(4, 'Remove source file', (r, out) => r.status === 255 && (out.match(/FILE-MISSING/g) || []).length === 3, () => {
    rmSync(bufferPath);
  });

  scenario(5, 'Restore source', (r, out) => r.status === 42 && out.includes('MASK 7'));

  if (failures.length) {
    console.log(`DEMO-FAIL scenarios=${failures.join(',')}`);
    process.exitCode = 1;
  } else {
    console.log('DEMO-PASS');
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
