// Writes public/images/grain.png: a 256x256 tileable grayscale noise. Regenerate: npm run gen:grain
import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";
const N = 256;
let s = 0x9e3779b9;
const rnd = () => ((s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x1b873593) >>> 0), s / 4294967296);
const raw = Buffer.alloc((N + 1) * N);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) raw[y * (N + 1) + 1 + x] = Math.floor(rnd() * 256);
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const tb = Buffer.from(t), o = Buffer.alloc(12 + d.length); o.writeUInt32BE(d.length, 0); tb.copy(o, 4); Buffer.from(d).copy(o, 8); o.writeUInt32BE(crc(Buffer.concat([tb, Buffer.from(d)])), 8 + d.length); return o; };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 0;
const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
mkdirSync(new URL("../public/images/", import.meta.url), { recursive: true });
writeFileSync(new URL("../public/images/grain.png", import.meta.url), png);
console.log(`wrote public/images/grain.png ${(png.length / 1024).toFixed(1)} KB`);
