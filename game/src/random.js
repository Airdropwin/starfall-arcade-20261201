export function makeRandom(seed = 1) {
  let state = (Number(seed) >>> 0) || 1;
  return {
    next() {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    },
    range(min, max) { return min + this.next() * (max - min); },
    pick(items) { return items[Math.floor(this.next() * items.length)]; },
  };
}

export function hashSeed(seed, offset = 0) {
  let value = ((Number(seed) >>> 0) + (offset >>> 0)) >>> 0;
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d);
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b);
  return (value ^ (value >>> 16)) >>> 0;
}
