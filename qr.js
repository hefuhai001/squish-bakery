'use strict';
// Minimal QR Code encoder (byte mode, ECC level M, versions 1-10).
const QR = (() => {
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    EXP[i] = x; LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

  const BLOCKS = [
    null,
    { ec: 10, groups: [[1, 16]] },
    { ec: 16, groups: [[1, 28]] },
    { ec: 26, groups: [[1, 44]] },
    { ec: 18, groups: [[2, 32]] },
    { ec: 24, groups: [[2, 43]] },
    { ec: 16, groups: [[4, 27]] },
    { ec: 18, groups: [[4, 31]] },
    { ec: 22, groups: [[2, 38], [2, 39]] },
    { ec: 22, groups: [[3, 36], [2, 37]] },
    { ec: 26, groups: [[4, 43], [1, 44]] },
  ];
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

  function rsGenerator(ec) {
    let g = [1];
    for (let i = 0; i < ec; i++) {
      const next = new Array(g.length + 1).fill(0);
      for (let j = 0; j < g.length; j++) {
        next[j] ^= g[j];
        next[j + 1] ^= mul(g[j], EXP[i]);
      }
      g = next;
    }
    return g;
  }
  function rsEncode(data, ec) {
    const g = rsGenerator(ec), rem = new Uint8Array(ec);
    for (const byte of data) {
      const factor = byte ^ rem[0];
      for (let j = 0; j < ec - 1; j++) rem[j] = rem[j + 1] ^ mul(g[j + 1], factor);
      rem[ec - 1] = mul(g[ec], factor);
    }
    return rem;
  }

  function encodeData(bytes, version) {
    const { ec, groups } = BLOCKS[version];
    const capacity = groups.reduce((n, [count, len]) => n + count * len, 0);
    const bits = [];
    const push = (value, length) => { for (let i = length - 1; i >= 0; i--) bits.push((value >> i) & 1); };
    push(4, 4);
    push(bytes.length, version < 10 ? 8 : 16);
    for (const b of bytes) push(b, 8);
    push(0, Math.min(4, capacity * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }
    for (let pad = 0; data.length < capacity; pad++) data.push(pad % 2 ? 0x11 : 0xec);

    const blocks = [];
    let offset = 0;
    for (const [count, len] of groups) {
      for (let i = 0; i < count; i++) {
        const chunk = data.slice(offset, offset + len);
        offset += len;
        blocks.push({ data: chunk, ec: rsEncode(chunk, ec) });
      }
    }
    const out = [];
    const maxData = Math.max(...blocks.map(b => b.data.length));
    for (let i = 0; i < maxData; i++) for (const b of blocks) if (i < b.data.length) out.push(b.data[i]);
    for (let i = 0; i < ec; i++) for (const b of blocks) out.push(b.ec[i]);
    return out;
  }

  const MASKS = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  function formatBits(mask) {
    const data = (0 << 3) | mask;
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    return ((data << 10) | rem) ^ 0x5412;
  }
  function versionBits(version) {
    let rem = version << 12;
    for (let i = 17; i >= 12; i--) if ((rem >> i) & 1) rem ^= 0x1f25 << (i - 12);
    return (version << 12) | rem;
  }

  function build(version, codewords, mask) {
    const size = version * 4 + 17;
    const mod = Array.from({ length: size }, () => new Array(size).fill(null));
    const set = (r, c, v) => { if (r >= 0 && c >= 0 && r < size && c < size) mod[r][c] = v; };

    const finder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
        const edge = Math.max(Math.abs(r - 3), Math.abs(c - 3));
        set(r0 + r, c0 + c, edge !== 2 && edge <= 3);
      }
    };
    finder(0, 0); finder(0, size - 7); finder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      const dark = i % 2 === 0;
      if (mod[6][i] === null) mod[6][i] = dark;
      if (mod[i][6] === null) mod[i][6] = dark;
    }

    const centers = ALIGN[version];
    for (const r of centers) for (const c of centers) {
      if ((r === 6 && c === 6) || (r === 6 && c === centers[centers.length - 1]) || (r === centers[centers.length - 1] && c === 6)) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
        mod[r + dr][c + dc] = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
      }
    }

    mod[size - 8][8] = true;

    const fmt = formatBits(mask);
    for (let i = 0; i < 15; i++) {
      const bit = ((fmt >> i) & 1) === 1;
      if (i < 6) mod[i][8] = bit;
      else if (i < 8) mod[i + 1][8] = bit;
      else mod[size - 15 + i][8] = bit;
      if (i < 8) mod[8][size - i - 1] = bit;
      else if (i < 9) mod[8][15 - i] = bit;
      else mod[8][14 - i] = bit;
    }

    if (version >= 7) {
      const vbits = versionBits(version);
      for (let i = 0; i < 18; i++) {
        const bit = ((vbits >> i) & 1) === 1;
        mod[Math.floor(i / 3)][i % 3 + size - 11] = bit;
        mod[i % 3 + size - 11][Math.floor(i / 3)] = bit;
      }
    }

    const maskFn = MASKS[mask];
    let bitIndex = 7, byteIndex = 0, row = size - 1, inc = -1;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (;;) {
        for (let c = 0; c < 2; c++) {
          const cc = col - c;
          if (mod[row][cc] !== null) continue;
          let dark = false;
          if (byteIndex < codewords.length) dark = ((codewords[byteIndex] >> bitIndex) & 1) === 1;
          if (maskFn(row, cc)) dark = !dark;
          mod[row][cc] = dark;
          if (--bitIndex === -1) { byteIndex++; bitIndex = 7; }
        }
        row += inc;
        if (row < 0 || row >= size) { row -= inc; inc = -inc; break; }
      }
    }
    return mod;
  }

  function penalty(mod) {
    const n = mod.length;
    let score = 0;
    const runs = line => {
      let total = 0, run = 1;
      for (let i = 1; i <= line.length; i++) {
        if (i < line.length && line[i] === line[i - 1]) run++;
        else { if (run >= 5) total += run - 2; run = 1; }
      }
      return total;
    };
    for (let r = 0; r < n; r++) {
      score += runs(mod[r]);
      score += runs(mod.map(row => row[r]));
    }
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) {
      const v = mod[r][c];
      if (v === mod[r][c + 1] && v === mod[r + 1][c] && v === mod[r + 1][c + 1]) score += 3;
    }
    const pattern = [true, false, true, true, true, false, true, false, false, false, false];
    const rpattern = pattern.slice().reverse();
    const check = line => {
      let total = 0;
      for (let i = 0; i + 11 <= line.length; i++) {
        let a = true, b = true;
        for (let j = 0; j < 11; j++) {
          if (line[i + j] !== pattern[j]) a = false;
          if (line[i + j] !== rpattern[j]) b = false;
        }
        if (a || b) total += 40;
      }
      return total;
    };
    for (let r = 0; r < n; r++) {
      score += check(mod[r]);
      score += check(mod.map(row => row[r]));
    }
    let dark = 0;
    for (const row of mod) for (const v of row) if (v) dark++;
    score += Math.floor(Math.abs(dark * 100 / (n * n) - 50) / 5) * 10;
    return score;
  }

  function make(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let version = 1;
    for (; version <= 10; version++) {
      const capacity = BLOCKS[version].groups.reduce((n, [count, len]) => n + count * len, 0);
      const headerBits = 4 + (version < 10 ? 8 : 16);
      if (headerBits + bytes.length * 8 <= capacity * 8) break;
    }
    if (version > 10) throw new Error('QR text too long');
    const codewords = encodeData(bytes, version);
    let best = null, bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const mod = build(version, codewords, mask);
      const score = penalty(mod);
      if (score < bestScore) { bestScore = score; best = mod; }
    }
    return { size: best.length, modules: best };
  }

  return { make };
})();
