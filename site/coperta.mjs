// Coperta unei cărți din Real Time Insights: node coperta.mjs <poza> <slug>
// Taie poza la 2:3 (din centru), o micșorează la 400 × 600, o salvează ca JPEG sub ~60 KB în content/real-time-insights/<slug>.jpg
// și scoate metadatele (EXIF, XMP: locul, data, aparatul), păstrând doar profilul de culoare. Doar pe macOS (sips), fără dependențe.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [poza, slug] = process.argv.slice(2);
const stop = m => { console.error(`Eroare: ${m}`); process.exit(1); };
if (!poza || !slug) stop('folosire: node coperta.mjs <poza> <slug>   (slug = numele fișierului intrării, fără .md)');
if (!existsSync(poza)) stop(`nu găsesc poza ${poza}.`);
if (!existsSync(join(ROOT, 'content/real-time-insights', `${slug}.md`))) stop(`nu există intrarea content/real-time-insights/${slug}.md. Fă întâi intrarea.`);

const sips = (...a) => execFileSync('sips', a, { encoding: 'utf8' });
const dim = f => { const o = sips('-g', 'pixelWidth', '-g', 'pixelHeight', f); return { w: +o.match(/pixelWidth: (\d+)/)[1], h: +o.match(/pixelHeight: (\d+)/)[1] }; };
const tmp = mkdtempSync(join(tmpdir(), 'coperta-'));
try {
  const lucru = join(tmp, 'lucru.png');
  sips('-s', 'format', 'png', poza, '--out', lucru);
  const { w, h } = dim(lucru);
  if (w < 400 || h < 600) console.warn(`Atenție: poza are doar ${w}×${h}; coperta va fi mărită și poate ieși neclară.`);
  // tăietura 2:3 din centru: cât de lată sau cât de înaltă poate fi
  const [cw, ch] = w / h > 2 / 3 ? [Math.round(h * 2 / 3), h] : [w, Math.round(w * 3 / 2)];
  sips('-c', String(ch), String(cw), lucru);
  sips('-z', '600', '400', lucru);
  let buf;
  for (const q of [82, 74, 66, 58, 50]){
    const out = join(tmp, `c${q}.jpg`);
    sips('-s', 'format', 'jpeg', '-s', 'formatOptions', String(q), lucru, '--out', out);
    buf = faraMetadate(readFileSync(out));
    if (buf.length <= 60 * 1024) break;
  }
  const dest = join(ROOT, 'content/real-time-insights', `${slug}.jpg`);
  writeFileSync(dest, buf);
  console.log(`Gata: ${dest.slice(ROOT.length + 1)} (400 × 600, ${Math.round(buf.length / 1024)} KB)`);
} finally { rmSync(tmp, { recursive: true, force: true }); }

// Scoate segmentele APP1 (EXIF, XMP), APP13 (IPTC) și comentariile dintr-un JPEG; păstrează restul (inclusiv APP2, profilul ICC).
function faraMetadate(b){
  const parti = [b.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= b.length && b[i] === 0xff){
    const m = b[i + 1];
    if (m === 0xda) break;                 // începutul imaginii: restul se copiază ca atare
    const len = b.readUInt16BE(i + 2);
    if (![0xe1, 0xed, 0xfe].includes(m)) parti.push(b.subarray(i, i + 2 + len));
    i += 2 + len;
  }
  parti.push(b.subarray(i));
  return Buffer.concat(parti);
}
