// Setul final B (Alex, 2026-12-07): face glossy-b-tinted.svg din glossy-b-dark.svg (tonuri de gri pe negru neutru).
// iOS colorează singur varianta tinted după luminozitate: alb = tentă plină, negru = fundal.
import { readFileSync, writeFileSync } from 'node:fs';
const D = process.argv[2];
let s = readFileSync(`${D}/glossy-b-dark.svg`, 'utf8');
// € de mână: gri închis pe cardul deschis (ca scribble-ul din referință)
s = s.replace(/<linearGradient id="sB"[\s\S]*?<\/linearGradient>/, `<linearGradient id="sB" gradientUnits="userSpaceOnUse" x1="-110" y1="-110" x2="90" y2="110"><stop offset="0" stop-color="#6A6A6A"/><stop offset="1" stop-color="#4A4A4A"/></linearGradient>`);
// fundal neutru: negru cu o lumină discretă sus-stânga
s = s.replace(/<g id="fond">[\s\S]*?<\/g>/, `<linearGradient id="fT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#262626"/><stop offset="1" stop-color="#000000"/></linearGradient><g id="fond"><rect width="1024" height="1024" fill="url(#fT)"/></g>`);
const map = {
  '#8CA0F2': '#8E8E8E', '#5670DC': '#6A6A6A', '#2B44B8': '#4E4E4E', // teancul
  '#DDE4FF': '#E2E2E2', '#B9C5F5': '#BDBDBD',                       // marginea luminoasă
  '#F7B79A': '#B4B4B4', '#F28C3B': '#9C9C9C',                       // banderola
  '#EEF2F8': '#EFEFEF', '#CBD4E3': '#D2D2D2', '#9AA6C2': '#A2A2A2', // cardul
  '#AEB9E8': '#A6A6A6', '#8396E6': '#858585', '#E9EDF6': '#E6E6E6',  // foile de dedesubt
};
for (const [a, b] of Object.entries(map)) s = s.replaceAll(a, b);
s = s.replace(/<title>[^<]*<\/title>/, '<title>Financial Growth · B · Teancul cu banderolă · tinted</title>');
// plasă de siguranță: tot conținutul trece prin desaturare completă
s = s.replace('<use href="#fond"/>', '<filter id="gri"><feColorMatrix type="saturate" values="0"/></filter><g filter="url(#gri)"><use href="#fond"/>').replace(/<\/svg>\s*$/, '</g></svg>');
writeFileSync(`${D}/glossy-b-tinted.svg`, s);
console.log('ok');
