// bit0 source/buffer.js initBuffer
// bit1 source/buffer.js appendByte
// bit2 source/buffer.js appendU32

import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const self = fileURLToPath(import.meta.url);
const selfText = fs.readFileSync(self, 'utf8');

const bits = [];
for (const line of selfText.split(/\r?\n/)) {
  const m = line.match(/^\s*\/\/\s*bit(\d+)\s+(\S+)\s+(\S+)/);
  if (m) bits.push({ bit: Number(m[1]), file: m[2], fn: m[3] });
}

const CHECKS = {
  0: [
    'export function initBuffer(state) {',
    'state.data = [];',
    'state.len = 0;',
  ],
  1: [
    'export function appendByte(state, x) {',
    'state.data[state.len] = x & 0xff;',
    'state.len += 1;',
  ],
  2: [
    'export function appendU32(state, x) {',
    'appendByte(state, x & 0xff);',
    'appendByte(state, (x >>> 8) & 0xff);',
    'appendByte(state, (x >>> 16) & 0xff);',
    'appendByte(state, (x >>> 24) & 0xff);',
  ],
};

const active = [];
let bad = 0;

for (const { bit, file, fn } of bits) {
  if (!fs.existsSync(file)) {
    console.log(`BITFIELD-INVALID bit${bit} FILE-MISSING`);
    bad += 1;
    continue;
  }
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).map((l) => l.trim());
  const def = new RegExp(`^(?:export\\s+)?function\\s+${fn}\\s*\\(`);
  const defs = lines.filter((l) => def.test(l)).length;
  if (defs !== 1) {
    console.log(`BITFIELD-INVALID bit${bit} DEF-COUNT=${defs}`);
    bad += 1;
    continue;
  }
  console.log(`BIT${bit} ${file} ${fn}`);
  active.push({ bit, lines });
}

if (bad > 0) process.exit(255);

let mask = 0;
for (const { bit, lines } of active) {
  const ok = CHECKS[bit].every((snap) => lines.filter((l) => l === snap).length === 1);
  if (ok) mask |= 1 << bit;
}

console.log(`MASK ${mask}`);
const all = (1 << bits.length) - 1;
process.exit(mask === all ? 42 : mask);
