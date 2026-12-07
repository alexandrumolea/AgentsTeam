// Iconița Financial Growth, stil glossy (referinta-stil-glossy.png). 3 variante x (luminos, dark).
import { writeFileSync, mkdirSync } from 'node:fs';
const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });

const IND = '#2B44B8', OR = '#F28C3B', PE = '#F7B79A';

function fond(dark) {
  if (!dark) return `
    <radialGradient id="f1" cx="0.08" cy="0.05" r="0.75"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
    <radialGradient id="f2" cx="1" cy="0" r="0.85"><stop offset="0" stop-color="#9ED2F3" stop-opacity=".85"/><stop offset="1" stop-color="#9ED2F3" stop-opacity="0"/></radialGradient>
    <radialGradient id="f3" cx="0" cy="1" r="0.8"><stop offset="0" stop-color="${PE}" stop-opacity=".75"/><stop offset="1" stop-color="${PE}" stop-opacity="0"/></radialGradient>
    <radialGradient id="f4" cx="1" cy="1" r="0.85"><stop offset="0" stop-color="#C7B8F0" stop-opacity=".85"/><stop offset="1" stop-color="#C7B8F0" stop-opacity="0"/></radialGradient>
    <g id="fond"><rect width="1024" height="1024" fill="#F3F1F8"/><rect width="1024" height="1024" fill="url(#f2)"/><rect width="1024" height="1024" fill="url(#f3)"/><rect width="1024" height="1024" fill="url(#f4)"/><rect width="1024" height="1024" fill="url(#f1)"/></g>`;
  return `
    <radialGradient id="f2" cx="1" cy="0" r="0.85"><stop offset="0" stop-color="#1D3A5E" stop-opacity=".9"/><stop offset="1" stop-color="#1D3A5E" stop-opacity="0"/></radialGradient>
    <radialGradient id="f3" cx="0" cy="1" r="0.8"><stop offset="0" stop-color="#4A2E2A" stop-opacity=".8"/><stop offset="1" stop-color="#4A2E2A" stop-opacity="0"/></radialGradient>
    <radialGradient id="f4" cx="1" cy="1" r="0.85"><stop offset="0" stop-color="#2E2860" stop-opacity=".9"/><stop offset="1" stop-color="#2E2860" stop-opacity="0"/></radialGradient>
    <g id="fond"><rect width="1024" height="1024" fill="#16171E"/><rect width="1024" height="1024" fill="url(#f2)"/><rect width="1024" height="1024" fill="url(#f3)"/><rect width="1024" height="1024" fill="url(#f4)"/></g>`;
}

function comune(dark) {
  return `
    <linearGradient id="ind" x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="${dark ? '#8CA0F2' : '#7D93EE'}"/><stop offset=".45" stop-color="${dark ? '#5670DC' : '#4D66D6'}"/><stop offset="1" stop-color="${IND}"/></linearGradient>
    <linearGradient id="indRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".5" stop-color="#DDE4FF" stop-opacity=".7"/><stop offset="1" stop-color="#B9C5F5" stop-opacity=".8"/></linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".28"/><stop offset=".45" stop-color="#FFFFFF" stop-opacity=".04"/><stop offset=".46" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
    <linearGradient id="orV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PE}"/><stop offset="1" stop-color="${OR}"/></linearGradient>
    <linearGradient id="card" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${dark ? '#EEF2F8' : '#FFFFFF'}"/><stop offset="1" stop-color="${dark ? '#CBD4E3' : '#E8ECF4'}"/></linearGradient>
    <linearGradient id="pagini" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9EDF6"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
    <filter id="blur18" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="blur28" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="28"/></filter>
    <filter id="blur14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>`;
}

// scribble portocaliu: gradient în coordonate absolute ale grupului
const scribGrad = (id, x1, y1, x2, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${PE}"/><stop offset=".55" stop-color="#F49A5A"/><stop offset="1" stop-color="${OR}"/></linearGradient>`;

const umbraPodea = (dark, cx = 512, cy = 892, rx = 330) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="34" fill="${dark ? '#000000' : '#2A2F6E'}" opacity="${dark ? '.55' : '.2'}" filter="url(#blur28)"/>`;

// carte cu umbră proprie, folosit ca „față”
function cardAlb({ w, h, rx, dark, continut, umbraOff = [16, 24] }) {
  const x = -w / 2, y = -h / 2;
  return `
    <rect x="${x + umbraOff[0]}" y="${y + umbraOff[1]}" width="${w}" height="${h}" rx="${rx}" fill="${dark ? '#000' : '#1E2A6B'}" opacity="${dark ? '.5' : '.28'}" filter="url(#blur18)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#card)"/>
    <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="${rx - 3}" fill="none" stroke="#FFFFFF" stroke-width="6" opacity="${dark ? '.75' : '1'}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${dark ? '#9AA6C2' : '#C9D1E6'}" stroke-width="2" opacity=".7"/>
    ${continut}`;
}

// ---------- A · Registrul ----------
function A(dark) {
  const w = 420, h = 660, x = -w / 2, y = -h / 2, rx = 54;
  const registru = `
  <g transform="translate(628 440) rotate(7)">
    <rect x="${x + 18}" y="${y + 12}" width="${w}" height="${h}" rx="${rx}" fill="url(#pagini)" stroke="#FFFFFF" stroke-width="4"/>
    <path d="M${x + w + 6} ${y + 70}V${y + h - 50}M${x + w + 12} ${y + 80}V${y + h - 56}" stroke="#C3CBDF" stroke-width="3" stroke-linecap="round"/>
    <path d="M${x + 70} ${y + h + 6}H${x + w - 40}" stroke="#C3CBDF" stroke-width="3" stroke-linecap="round"/>
    <clipPath id="aCop"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>
    <g clip-path="url(#aCop)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#ind)"/>
      <rect x="${x + 290}" y="${y - 10}" width="56" height="${h + 20}" fill="url(#orV)"/>
      <rect x="${x + 290}" y="${y - 10}" width="8" height="${h + 20}" fill="#FFFFFF" opacity=".35"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sheen)"/>
    </g>
    <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="${rx - 3}" fill="none" stroke="url(#indRim)" stroke-width="7"/>
    <path d="M${x + 58} ${y + 104}Q${x + 58} ${y + 58} ${x + 104} ${y + 58}" fill="none" stroke="#FFFFFF" stroke-width="22" stroke-linecap="round" opacity=".8"/>
  </g>`;
  // linie de creștere desenată de mână: o buclă mică, apoi urcă, cu vârf de săgeată
  const scrib = `<g transform="translate(-4 4) scale(1.1)">
    <path d="M-128 118C-90 112 -44 66 -44 10C-44 -42 -114 -36 -106 22C-98 84 -40 100 0 58C34 22 70 -30 108 -86" fill="none" stroke="url(#sA)" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M42 -96L112 -92L110 -22" fill="none" stroke="url(#sA)" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const fata = `<g transform="translate(372 598) rotate(-6)">${cardAlb({ w: 360, h: 470, rx: 56, dark, continut: scrib })}</g>`;
  return { defs: scribGrad('sA', -120, 110, 110, -90), corp: umbraPodea(dark) + registru + fata };
}

// ---------- B · Teancul cu banderolă ----------
function B(dark) {
  const w = 560, h = 330, x = -w / 2, y = -h / 2, rx = 48;
  const foaie = (dy, fill, op) => `<rect x="${x}" y="${y + dy}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity="${op}" stroke="#FFFFFF" stroke-width="4"/>`;
  const teanc = `
  <g transform="translate(590 372) rotate(-9)">
    ${foaie(52, dark ? '#AEB9E8' : '#D6DCF5', 1)}
    ${foaie(26, dark ? '#8396E6' : '#A9B6EE', 1)}
    <clipPath id="bTop"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>
    <g clip-path="url(#bTop)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#ind)"/>
      <rect x="${x + 40}" y="${y + 40}" width="${w - 80}" height="${h - 80}" rx="26" fill="none" stroke="#FFFFFF" stroke-width="6" opacity=".28"/>
      <circle cx="${x + 140}" cy="0" r="62" fill="#FFFFFF" opacity=".16"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sheen)"/>
    </g>
    <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="${rx - 3}" fill="none" stroke="url(#indRim)" stroke-width="7"/>
    <path d="M${x + 56} ${y + 96}Q${x + 56} ${y + 56} ${x + 96} ${y + 56}" fill="none" stroke="#FFFFFF" stroke-width="22" stroke-linecap="round" opacity=".8"/>
    <rect x="${x + 360}" y="${y - 8}" width="66" height="${h + 52 + 16}" rx="10" fill="url(#orV)"/>
    <rect x="${x + 360}" y="${y - 8}" width="9" height="${h + 52 + 16}" rx="4" fill="#FFFFFF" opacity=".4"/>
  </g>`;
  // € scris de mână: arc deschis + două bare ușor înclinate
  const euro = `
    <path d="M78 -86C52 -112 6 -120 -32 -96C-82 -64 -90 22 -54 76C-22 122 40 122 80 86" fill="none" stroke="url(#sB)" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-118 -14C-60 -20 -8 -24 46 -26M-118 42C-66 38 -20 34 30 32" fill="none" stroke="url(#sB)" stroke-width="38" stroke-linecap="round"/>`;
  const fata = `<g transform="translate(378 616) rotate(-6)">${cardAlb({ w: 360, h: 440, rx: 56, dark, continut: euro })}</g>`;
  return { defs: scribGrad('sB', -110, -110, 90, 110), corp: umbraPodea(dark) + teanc + fata };
}

// ---------- C · Treptele de sticlă ----------
function C(dark) {
  const baza = 846, wd = 250;
  const t = [{ x: 178, h: 300 }, { x: 362, h: 480 }, { x: 546, h: 660 }];
  const r = (i) => ({ x: t[i].x, y: baza - t[i].h, w: wd, h: t[i].h });
  const s3 = r(2), s2 = r(1), s1 = r(0), rx = 50;
  const tr = `rotate(-4 512 600)`;
  const indigo = `
    <rect x="${s3.x + 14}" y="${s3.y + 10}" width="${s3.w}" height="${s3.h}" rx="${rx}" fill="url(#pagini)" stroke="#FFFFFF" stroke-width="4"/>
    <clipPath id="cS3"><rect x="${s3.x}" y="${s3.y}" width="${s3.w}" height="${s3.h}" rx="${rx}"/></clipPath>
    <g clip-path="url(#cS3)">
      <rect x="${s3.x}" y="${s3.y}" width="${s3.w}" height="${s3.h}" fill="url(#ind)"/>
      <rect x="${s3.x + 150}" y="${s3.y - 10}" width="46" height="${s3.h + 20}" fill="url(#orV)"/>
      <rect x="${s3.x + 150}" y="${s3.y - 10}" width="7" height="${s3.h + 20}" fill="#FFFFFF" opacity=".35"/>
      <rect x="${s3.x}" y="${s3.y}" width="${s3.w}" height="${s3.h}" fill="url(#sheen)"/>
    </g>
    <rect x="${s3.x + 3}" y="${s3.y + 3}" width="${s3.w - 6}" height="${s3.h - 6}" rx="${rx - 3}" fill="none" stroke="url(#indRim)" stroke-width="7"/>
    <path d="M${s3.x + 48} ${s3.y + 92}Q${s3.x + 48} ${s3.y + 48} ${s3.x + 92} ${s3.y + 48}" fill="none" stroke="#FFFFFF" stroke-width="20" stroke-linecap="round" opacity=".8"/>`;
  // treapta din mijloc: sticlă (vezi indigo-ul încețoșat prin ea)
  const sticla = `
    <rect x="${s2.x + 14}" y="${s2.y + 22}" width="${s2.w}" height="${s2.h}" rx="${rx}" fill="${dark ? '#000' : '#1E2A6B'}" opacity="${dark ? '.45' : '.22'}" filter="url(#blur18)"/>
    <clipPath id="cS2"><rect x="${s2.x}" y="${s2.y}" width="${s2.w}" height="${s2.h}" rx="${rx}"/></clipPath>
    <g clip-path="url(#cS2)">
      <use href="#fond" transform="rotate(4 512 600)"/>
      <g filter="url(#blur14)">${indigo}</g>
      <rect x="${s2.x}" y="${s2.y}" width="${s2.w}" height="${s2.h}" fill="${dark ? '#DCE4FA' : '#EEF2FF'}" opacity="${dark ? '.55' : '.42'}"/>
      <rect x="${s2.x}" y="${s2.y}" width="${s2.w}" height="${s2.h}" fill="url(#sheen)"/>
    </g>
    <rect x="${s2.x + 3}" y="${s2.y + 3}" width="${s2.w - 6}" height="${s2.h - 6}" rx="${rx - 3}" fill="none" stroke="#FFFFFF" stroke-width="6" opacity=".95"/>
    <path d="M${s2.x + 48} ${s2.y + 92}Q${s2.x + 48} ${s2.y + 48} ${s2.x + 92} ${s2.y + 48}" fill="none" stroke="#FFFFFF" stroke-width="20" stroke-linecap="round" opacity=".85"/>`;
  const alb = `<g transform="translate(${s1.x + s1.w / 2} ${s1.y + s1.h / 2})">${cardAlb({ w: s1.w, h: s1.h, rx, dark, continut: '', umbraOff: [14, 22] })}</g>`;
  // săgeata desenată de mână, peste trepte
  const sageata = `
    <path d="M232 470C300 440 372 400 452 330C530 262 600 210 700 150" fill="none" stroke="${dark ? '#000' : '#7A3A10'}" stroke-opacity="${dark ? '.35' : '.18'}" stroke-width="46" stroke-linecap="round" filter="url(#blur14)" transform="translate(6 16)"/>
    <path d="M232 470C300 440 372 400 452 330C530 262 600 210 700 150" fill="none" stroke="url(#sC)" stroke-width="44" stroke-linecap="round"/>
    <path d="M618 136L706 146L680 230" fill="none" stroke="url(#sC)" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>`;
  return { defs: scribGrad('sC', 230, 470, 706, 146), corp: umbraPodea(dark, 512, 880, 360) + `<g transform="${tr}">${indigo}${sticla}${alb}</g>` + sageata };
}

const variante = { a: ['Registrul', A], b: ['Teancul cu banderolă', B], c: ['Treptele de sticlă', C] };
for (const [k, [nume, fn]] of Object.entries(variante)) {
  for (const dark of [false, true]) {
    const { defs, corp } = fn(dark);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <title>Financial Growth · glossy ${k.toUpperCase()} · ${nume}${dark ? ' · dark' : ''}</title>
  <defs>${fond(dark)}${comune(dark)}${defs}</defs>
  <use href="#fond"/>
  ${corp}
</svg>`;
    writeFileSync(`${OUT}/glossy-${k}${dark ? '-dark' : ''}.svg`, svg);
  }
}
console.log('ok');
