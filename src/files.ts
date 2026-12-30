export function download(name: string, data: string | Uint8Array<ArrayBuffer>, type = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function copyText(t: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* repli */ }
  const a = document.createElement('textarea');
  a.value = t; a.style.cssText = 'position:fixed;opacity:0';
  // Dans une fenêtre modale, seul ce qu'elle contient peut recevoir le focus.
  (document.querySelector('dialog[open]') ?? document.body).appendChild(a);
  a.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* refusé */ }
  a.remove();
  return ok;
}

const TABLE = Uint32Array.from({ length: 256 }, (_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; return c; });
const crc = (b: Uint8Array) => { let c = ~0; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };

/** Archive ZIP fabriquée sur l'appareil (fichiers non compressés, noms en UTF-8). */
export function zip(files: [string, string][]): Uint8Array<ArrayBuffer> {
  const enc = new TextEncoder(), d = new Date();
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  const head = (size: number, w: (v: DataView) => void) => { const u = new Uint8Array(size); w(new DataView(u.buffer)); return u; };
  const body: Uint8Array[] = [], dir: Uint8Array[] = [];
  let at = 0;
  for (const [name, text] of files) {
    const n = enc.encode(name), b = enc.encode(text), c = crc(b);
    const common = (v: DataView, o: number) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 6, time, true); v.setUint16(o + 8, date, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, b.length, true); v.setUint32(o + 18, b.length, true); v.setUint16(o + 22, n.length, true); };
    body.push(head(30, (v) => { v.setUint32(0, 0x04034b50, true); common(v, 4); }), n, b);
    dir.push(head(46, (v) => { v.setUint32(0, 0x02014b50, true); v.setUint16(4, 0x0314, true); common(v, 6); v.setUint32(38, ((name.endsWith('.sh') ? 0o100755 : 0o100644) << 16) >>> 0, true); v.setUint32(42, at, true); }), n);
    at += 30 + n.length + b.length;
  }
  const size = dir.reduce((s, x) => s + x.length, 0);
  const parts = [...body, ...dir, head(22, (v) => { v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true); })];
  const out = new Uint8Array(parts.reduce((s, x) => s + x.length, 0));
  let p = 0;
  for (const x of parts) { out.set(x, p); p += x.length; }
  return out;
}
