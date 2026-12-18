export function initBuffer(state) {
  state.data = [];
  state.len = 0;
  return state;
}

export function appendByte(state, x) {
  state.data[state.len] = x & 0xff;
  state.len += 1;
}

export function appendU32(state, x) {
  appendByte(state, x & 0xff);
  appendByte(state, (x >>> 8) & 0xff);
  appendByte(state, (x >>> 16) & 0xff);
  appendByte(state, (x >>> 24) & 0xff);
}
