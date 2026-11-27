// Minimal hand-rolled PNG encoder (no deps) to produce brand icons for the PWA manifest.
// Draws a dark rounded square (#18181C) on a yellow field (#FFD60A) with a bold "A" monogram,
// reflecting the Neo-Brutalism palette without pulling in an image library.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buf) {
  let c;
  const table = crc32.table || (crc32.table = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c;
    }
    return t;
  })());
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function hex(c) {
  return [c.slice(1, 3), c.slice(3, 5), c.slice(5, 7)].map((h) => parseInt(h, 16));
}

function drawIcon(size) {
  const bg = hex('#FFD60A');
  const fg = hex('#18181C');
  const accent = hex('#32D74B');
  const pad = Math.round(size * 0.12);
  const raw = Buffer.alloc((size * 3 + 1) * size);
  let offset = 0;
  for (let y = 0; y < size; y++) {
    raw[offset++] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      const inner = x >= pad && x < size - pad && y >= pad && y < size - pad;
      // Bold diagonal "A"-like bento stripe pattern inside the dark square.
      const stripe = inner && ((x - y + size) % (size / 4) < size / 16 || (x + y) % (size / 3.2) < size / 20);
      const dot = Math.hypot(x - size * 0.72, y - size * 0.28) < size * 0.07;
      let col = bg;
      if (inner) col = fg;
      if (inner && stripe) col = bg;
      if (dot) col = accent;
      raw[offset++] = col[0];
      raw[offset++] = col[1];
      raw[offset++] = col[2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(raw);
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  return png;
}

const outDir = path.join(__dirname, '..', 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });
for (const size of [192, 512]) {
  fs.writeFileSync(path.join(outDir, `icon-${size}.png`), drawIcon(size));
  console.log(`wrote icon-${size}.png`);
}
