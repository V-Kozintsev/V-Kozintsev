// Генерирует анимированные SVG для README: баннер (десктоп и телефон) и заголовки разделов.
// Запуск: node tools/build-svg.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (name, svg) => {
  mkdirSync(join(root, 'assets'), { recursive: true });
  writeFileSync(join(root, 'assets', name), svg.replace(/\n\s*\n/g, '\n'));
  console.log('assets/' + name, (svg.length / 1024).toFixed(1) + ' KB');
};

// Детерминированный генератор случайных чисел, чтобы окна не «прыгали» между сборками.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

const SANS = "'Segoe UI', 'Helvetica Neue', Ubuntu, Roboto, Arial, sans-serif";
const MONO = "Consolas, 'SF Mono', 'JetBrains Mono', 'DejaVu Sans Mono', Menlo, monospace";

const C = {
  text: '#F5F1E8',
  muted: '#8B93B0',
  cyan: '#5EF2FF',
  warm: '#FFB547',
  orange: '#FF7A3D',
  wall: '#121A30',
  wallEdge: '#1B2542',
  dark: '#1A2440',
};

const css = `
  .tw{animation:tw 4s ease-in-out infinite}
  @keyframes tw{0%,100%{opacity:.15}50%{opacity:.9}}
  .fl{animation:fl 7s steps(1,end) infinite}
  @keyframes fl{0%,100%{opacity:1}31%{opacity:.25}33%{opacity:1}64%{opacity:1}65%{opacity:.2}79%{opacity:.2}80%{opacity:1}}
  .on{animation:on 11s steps(1,end) infinite}
  @keyframes on{0%,100%{opacity:0}40%{opacity:1}86%{opacity:0}}
  .glow{animation:glow 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
  @keyframes glow{0%,100%{opacity:.85}50%{opacity:1}}
  .blink{animation:blink 4.5s infinite;transform-box:fill-box;transform-origin:center}
  @keyframes blink{0%,44%,48%,100%{transform:scaleY(1)}46%{transform:scaleY(.1)}}
  .rage{animation:rage 9s infinite}
  @keyframes rage{0%,68%,80%,100%{opacity:0}69%,79%{opacity:1}}
  .calm{animation:calm 9s infinite}
  @keyframes calm{0%,68%,80%,100%{opacity:1}69%,79%{opacity:0}}
  .shake{animation:shake 9s infinite}
  @keyframes shake{0%,68%,80%,100%{transform:translate(0,0)}70%{transform:translate(-1.5px,0)}72%{transform:translate(1.5px,0)}74%{transform:translate(-1px,0)}76%{transform:translate(1px,0)}}
  .caret{animation:caret 1s steps(1,end) infinite}
  @keyframes caret{0%,100%{opacity:1}50%{opacity:0}}
  .dot{animation:dot 2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
  @keyframes dot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.7)}}
  .ring{animation:ring 2s ease-out infinite;transform-box:fill-box;transform-origin:center}
  @keyframes ring{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(2.6)}}
  .roll{animation:roll 16s linear infinite}
  @keyframes roll{0%{transform:translateX(0)}100%{transform:translateX(var(--dx))}}
  .eye{animation:eye 1.2s steps(1,end) infinite}
  @keyframes eye{0%,100%{opacity:1}50%{opacity:.35}}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}
`;

function stars(n, w, h, minX = 0) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = (minX + rnd() * (w - minX)).toFixed(1);
    const y = (8 + rnd() * h).toFixed(1);
    const r = (0.6 + rnd() * 1.1).toFixed(2);
    const d = (rnd() * 4).toFixed(2);
    s += `<circle class="tw" cx="${x}" cy="${y}" r="${r}" fill="#CFE3FF" style="animation-delay:-${d}s"/>`;
  }
  return s;
}

// Панельный дом: стены, кромка крыши, сетка окон; часть окон горит, часть мерцает или включается.
function building(x, top, w, ground, opts = {}) {
  const { cols, rows, padX = 14, padTop = 16, gapX, gapY = 24, ww = 12, wh = 15 } = opts;
  const step = gapX ?? (w - padX * 2 - ww) / (cols - 1);
  let s = `<rect x="${x}" y="${top}" width="${w}" height="${ground - top}" fill="${C.wall}"/>`;
  s += `<rect x="${x}" y="${top}" width="${w}" height="3" fill="${C.wallEdge}"/>`;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = (x + padX + c * step).toFixed(1);
      const wy = top + padTop + r * gapY;
      if (wy + wh > ground - 18) continue;
      const roll = rnd();
      const base = `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="1.5"`;
      if (roll < 0.30) {
        s += `${base} fill="url(#win)"/>`;
      } else if (roll < 0.38) {
        s += `${base} fill="${C.dark}"/>${base} fill="url(#win)" class="fl" style="animation-delay:-${(rnd() * 7).toFixed(2)}s"/>`;
      } else if (roll < 0.46) {
        s += `${base} fill="${C.dark}"/>${base} fill="url(#winCool)" class="on" style="animation-delay:-${(rnd() * 11).toFixed(2)}s"/>`;
      } else {
        s += `${base} fill="${C.dark}"/>`;
      }
    }
  }
  return s;
}

function lamp(x, ground, h = 110) {
  const top = ground - h;
  return `
  <g>
    <polygon points="${x + 26},${top + 10} ${x - 30},${ground} ${x + 96},${ground}" fill="url(#cone)" class="glow"/>
    <ellipse cx="${x + 32}" cy="${ground}" rx="78" ry="10" fill="url(#pool)" class="glow"/>
    <rect x="${x - 2}" y="${top}" width="4" height="${h}" fill="#2A3352"/>
    <path d="M${x} ${top + 2} q 2 -16 26 -10" stroke="#2A3352" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="${x + 16}" y="${top - 12}" width="22" height="8" rx="3" fill="#2A3352"/>
    <circle cx="${x + 27}" cy="${top - 2}" r="16" fill="url(#bulb)" class="glow"/>
    <rect x="${x + 20}" y="${top - 5}" width="14" height="4" rx="2" fill="#FFE2A8"/>
  </g>`;
}

// «Умный экран» из игры: вежливое лицо, которое иногда срывается в красную ярость.
function screen(x, ground, w = 54, h = 84) {
  const top = ground - h - 16;
  const cx = x + w / 2;
  const ey = top + h * 0.38;
  return `
  <g class="shake">
    <rect x="${cx - 4}" y="${top + h}" width="8" height="16" fill="#2A3352"/>
    <rect x="${x - 10}" y="${top - 10}" width="${w + 20}" height="${h + 20}" rx="14" fill="url(#halo)" class="calm"/>
    <rect x="${x - 10}" y="${top - 10}" width="${w + 20}" height="${h + 20}" rx="14" fill="url(#haloRed)" class="rage"/>
    <rect x="${x}" y="${top}" width="${w}" height="${h}" rx="7" fill="url(#scr)" class="calm"/>
    <rect x="${x}" y="${top}" width="${w}" height="${h}" rx="7" fill="url(#scrRed)" class="rage"/>
    <rect x="${x}" y="${top}" width="${w}" height="${h}" rx="7" fill="none" stroke="#B9FBFF" stroke-opacity=".5"/>
    <g class="calm" fill="#0B2A3A">
      <g class="blink"><circle cx="${cx - 10}" cy="${ey}" r="3.6"/><circle cx="${cx + 10}" cy="${ey}" r="3.6"/></g>
      <path d="M${cx - 12} ${ey + 12} q 12 11 24 0" stroke="#0B2A3A" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>
    <g class="rage" stroke="#3A0505" stroke-width="3" fill="none" stroke-linecap="round">
      <path d="M${cx - 15} ${ey - 7} l 9 4 M${cx + 15} ${ey - 7} l -9 4"/>
      <circle cx="${cx - 10}" cy="${ey + 1}" r="2.6" fill="#3A0505" stroke="none"/><circle cx="${cx + 10}" cy="${ey + 1}" r="2.6" fill="#3A0505" stroke="none"/>
      <path d="M${cx - 12} ${ey + 19} q 12 -10 24 0"/>
    </g>
  </g>`;
}

// Робот-пылесос: тёмный диск с оранжевым ободом и бирюзовыми «глазами».
function vacuums(xFrom, xTo, y, n, dur = 16) {
  let g = '';
  for (let i = 0; i < n; i++) {
    const delay = (dur / n) * i;
    g += `<g class="roll" style="--dx:${xTo - xFrom}px;animation-duration:${dur}s;animation-delay:-${delay.toFixed(2)}s">
      <ellipse cx="${xFrom}" cy="${y + 4}" rx="17" ry="4" fill="#000" opacity=".35"/>
      <ellipse cx="${xFrom}" cy="${y}" rx="15" ry="6" fill="#FF8A3D"/>
      <ellipse cx="${xFrom}" cy="${y - 2}" rx="13" ry="5" fill="#1C2236"/>
      <circle class="eye" cx="${xFrom - 4}" cy="${y - 2}" r="1.5" fill="#7DF9FF"/><circle class="eye" cx="${xFrom + 4}" cy="${y - 2}" r="1.5" fill="#7DF9FF"/>
    </g>`;
  }
  return g;
}

// Печать строки посимвольно (SMIL, дискретно): ширина маски растёт по символу.
function typing({ id, x, y, size, phrases, cycle, charW }) {
  // Для каждой фразы своя доля цикла: печать, пауза, стирание.
  const slot = cycle / phrases.length;
  let defs = '';
  let body = '';
  const caretX = []; // [time, x]
  phrases.forEach((p, i) => {
    const n = [...p.text].length;
    const width = n * charW;
    const t0 = i * slot;
    const typeDur = Math.min(slot * 0.4, n * 0.065);
    const eraseDur = 0.45;
    const holdEnd = t0 + slot - eraseDur;
    const times = [0];
    const vals = [0];
    const push = (t, v) => { times.push(t); vals.push(v); };
    if (t0 > 0) push(t0, 0);
    for (let k = 1; k <= n; k++) push(t0 + (typeDur * k) / n, k * charW);
    push(holdEnd, width);
    const eraseSteps = 8;
    for (let k = 1; k <= eraseSteps; k++) push(holdEnd + (eraseDur * k) / eraseSteps, width * (1 - k / eraseSteps));
    if (times[times.length - 1] < cycle) push(cycle, 0);
    // Каретке нужны только события внутри своей доли цикла.
    for (let k = 0; k < times.length; k++) {
      if (times[k] >= t0 - 1e-9 && times[k] < t0 + slot - 1e-9) caretX.push([times[k], vals[k]]);
    }
    const keyTimes = times.map((t) => (t / cycle).toFixed(4)).join(';');
    defs += `<clipPath id="${id}${i}"><rect x="${x}" y="${y - size}" height="${size * 1.6}" width="0"><animate attributeName="width" dur="${cycle}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${keyTimes}" values="${vals.map((v) => v.toFixed(1)).join(';')}"/></rect></clipPath>`;
    body += `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" textLength="${width}" lengthAdjust="spacingAndGlyphs" clip-path="url(#${id}${i})" xml:space="preserve">${p.parts}</text>`;
  });
  // Каретка идёт за концом текущей фразы.
  caretX.sort((a, b) => a[0] - b[0]);
  const kt = caretX.map(([t]) => (t / cycle).toFixed(4)).join(';');
  const kv = caretX.map(([, v]) => (x + 2 + v).toFixed(1)).join(';');
  body += `<rect class="caret" y="${y - size + 3}" width="${Math.round(size * 0.55)}" height="${size + 2}" rx="1" fill="${C.cyan}" x="${x + 2}"><animate attributeName="x" dur="${cycle}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${kt}" values="${kv}"/></rect>`;
  return { defs, body };
}

const commonDefs = `
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#090D1B"/><stop offset=".55" stop-color="#0F1630"/><stop offset="1" stop-color="#1A1236"/>
    </linearGradient>
    <radialGradient id="moonGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8FB7FF" stop-opacity=".25"/><stop offset="1" stop-color="#8FB7FF" stop-opacity="0"/></radialGradient>
    <linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD27A"/><stop offset="1" stop-color="#FF9A3D"/></linearGradient>
    <linearGradient id="winCool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A6F6FF"/><stop offset="1" stop-color="#4FC9E8"/></linearGradient>
    <linearGradient id="warmText" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFC75F"/><stop offset="1" stop-color="#FF6F3C"/></linearGradient>
    <linearGradient id="cyanText" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7DF9FF"/><stop offset="1" stop-color="#4FA8FF"/></linearGradient>
    <radialGradient id="bulb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE9B8"/><stop offset=".35" stop-color="#FFB547" stop-opacity=".9"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></radialGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC266" stop-opacity=".34"/><stop offset="1" stop-color="#FF9A3D" stop-opacity="0"/></linearGradient>
    <radialGradient id="pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFB547" stop-opacity=".45"/><stop offset="1" stop-color="#FFB547" stop-opacity="0"/></radialGradient>
    <radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset=".4" stop-color="#5EF2FF" stop-opacity=".45"/><stop offset="1" stop-color="#5EF2FF" stop-opacity="0"/></radialGradient>
    <radialGradient id="haloRed" cx=".5" cy=".5" r=".5"><stop offset=".4" stop-color="#FF3B3B" stop-opacity=".6"/><stop offset="1" stop-color="#FF3B3B" stop-opacity="0"/></radialGradient>
    <linearGradient id="scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B6FCFF"/><stop offset="1" stop-color="#4FD8EE"/></linearGradient>
    <linearGradient id="scrRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A7A"/><stop offset="1" stop-color="#E5262B"/></linearGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151C33"/><stop offset="1" stop-color="#0A0E1B"/></linearGradient>
    <linearGradient id="fadeL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#090D1B" stop-opacity=".95"/><stop offset="1" stop-color="#090D1B" stop-opacity="0"/></linearGradient>`;

function badgeDot(x, y, label, size = 15) {
  return `
    <circle class="ring" cx="${x}" cy="${y - size * 0.33}" r="5" fill="none" stroke="#4ADE80" stroke-width="1.5"/>
    <circle class="dot" cx="${x}" cy="${y - size * 0.33}" r="4.5" fill="#4ADE80"/>
    <text x="${x + 14}" y="${y}" font-family="${MONO}" font-size="${size}" fill="${C.muted}">${label}</text>`;
}

const phrases = [
  { text: 'frontend → React · Next.js · TypeScript', parts: `<tspan fill="${C.cyan}">frontend</tspan><tspan fill="${C.muted}"> → </tspan><tspan fill="${C.text}">React · Next.js · TypeScript</tspan>` },
  { text: 'backend  → Laravel · Payload CMS · Docker', parts: `<tspan fill="${C.cyan}">backend </tspan><tspan fill="${C.muted}"> → </tspan><tspan fill="${C.text}">Laravel · Payload CMS · Docker</tspan>` },
  { text: 'gamedev  → Godot 4 · 3D-рогалик для Steam', parts: `<tspan fill="${C.warm}">gamedev </tspan><tspan fill="${C.muted}"> → </tspan><tspan fill="${C.text}">Godot 4 · 3D-рогалик для Steam</tspan>` },
];

// ---------- Десктопный баннер ----------
{
  seed = 7;
  const W = 1200, H = 380, G = 350;
  const t = typing({ id: 'ty', x: 86, y: 268, size: 19, phrases, cycle: 13.5, charW: 11 });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">Виктор Козинцев — Frontend-разработчик и Game Dev</title>
  <desc id="d">Ночной двор: панельные дома с мерцающими окнами, фонарь и умный экран из игры ERROR: HUMAN. React, Next.js, TypeScript, Laravel, Godot 4.</desc>
  <style>${css}</style>
  <defs>${commonDefs}${t.defs}
    <clipPath id="card"><rect width="${W}" height="${H}" rx="22"/></clipPath>
  </defs>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    ${stars(46, W, 150, 520)}
    <circle cx="1060" cy="70" r="70" fill="url(#moonGlow)"/>
    <circle cx="1060" cy="70" r="17" fill="#E9F0FF" opacity=".92"/>
    <circle cx="1067" cy="64" r="15" fill="#10172F" opacity=".9"/>
    ${building(600, 214, 150, G, { cols: 5, rows: 6 })}
    ${building(770, 118, 190, G, { cols: 6, rows: 9 })}
    ${building(980, 176, 230, G, { cols: 7, rows: 7 })}
    <rect x="0" y="${G}" width="${W}" height="${H - G}" fill="url(#ground)"/>
    <rect x="0" y="${G}" width="${W}" height="1.5" fill="#26304F"/>
    ${lamp(745, G, 120)}
    ${screen(1100, G)}
    ${vacuums(1230, 560, G + 14, 3, 18)}
    <rect width="640" height="${H}" fill="url(#fadeL)"/>
    <text x="64" y="92" font-family="${MONO}" font-size="16" fill="${C.cyan}" opacity=".85">~/v-kozintsev <tspan fill="${C.muted}">$ whoami</tspan></text>
    <text x="62" y="160" font-family="${SANS}" font-size="60" font-weight="800" fill="${C.text}" letter-spacing="-1">Виктор Козинцев</text>
    <text x="64" y="208" font-family="${SANS}" font-size="28" font-weight="600" fill="${C.text}">Frontend-разработчик <tspan fill="${C.muted}" font-weight="400">·</tspan> <tspan fill="url(#warmText)">Game Dev</tspan></text>
    <text x="64" y="268" font-family="${MONO}" font-size="19" fill="${C.cyan}">›</text>
    ${t.body}
    ${badgeDot(70, 322, 'открыт к проектам и вакансиям')}
  </g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="22" fill="none" stroke="#26304F"/>
</svg>`;
  out('banner.svg', svg);
}

// ---------- Баннер для телефона ----------
{
  seed = 11;
  const W = 720, H = 520, G = 492;
  const mob = phrases.map((p) => p);
  const t = typing({ id: 'tm', x: 70, y: 262, size: 21, phrases: mob, cycle: 13.5, charW: 12.2 });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">Виктор Козинцев — Frontend-разработчик и Game Dev</title>
  <desc id="d">Ночной двор с мерцающими окнами и умным экраном из игры ERROR: HUMAN.</desc>
  <style>${css}</style>
  <defs>${commonDefs}${t.defs}
    <clipPath id="card"><rect width="${W}" height="${H}" rx="26"/></clipPath>
  </defs>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    ${stars(40, W, 300)}
    <circle cx="630" cy="70" r="60" fill="url(#moonGlow)"/>
    <circle cx="630" cy="70" r="15" fill="#E9F0FF" opacity=".92"/>
    <circle cx="636" cy="65" r="13" fill="#10172F" opacity=".9"/>
    ${building(0, 360, 170, G, { cols: 6, rows: 5 })}
    ${building(190, 330, 200, G, { cols: 7, rows: 6 })}
    ${building(410, 372, 320, G, { cols: 11, rows: 5 })}
    <rect x="0" y="${G}" width="${W}" height="${H - G}" fill="url(#ground)"/>
    <rect x="0" y="${G}" width="${W}" height="1.5" fill="#26304F"/>
    ${lamp(120, G, 112)}
    ${screen(600, G, 50, 76)}
    ${vacuums(760, -60, G + 12, 3, 16)}
    <text x="48" y="84" font-family="${MONO}" font-size="18" fill="${C.cyan}" opacity=".85">~/v-kozintsev <tspan fill="${C.muted}">$ whoami</tspan></text>
    <text x="46" y="150" font-family="${SANS}" font-size="56" font-weight="800" fill="${C.text}" letter-spacing="-1">Виктор Козинцев</text>
    <text x="48" y="200" font-family="${SANS}" font-size="29" font-weight="600" fill="${C.text}">Frontend <tspan fill="${C.muted}" font-weight="400">·</tspan> <tspan fill="url(#warmText)">Game Dev</tspan></text>
    <text x="48" y="262" font-family="${MONO}" font-size="21" fill="${C.cyan}">›</text>
    ${t.body}
  </g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="26" fill="none" stroke="#26304F"/>
</svg>`;
  out('banner-mobile.svg', svg);
}

// ---------- Заголовки разделов ----------
function header(file, { title, sub, accent, icon }) {
  const W = 880, H = 64;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}">
  <title>${title}</title>
  <style>
    .run{animation:run 4.5s linear infinite}
    @keyframes run{0%{transform:translateX(-160px)}100%{transform:translateX(${W}px)}}
    .pulse{animation:pulse 2.4s ease-in-out infinite}
    @keyframes pulse{0%,100%{opacity:.55}50%{opacity:1}}
    @media (prefers-reduced-motion: reduce){*{animation:none!important}}
  </style>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0E1426"/><stop offset="1" stop-color="#121A33"/></linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${accent}" stop-opacity="0"/><stop offset=".5" stop-color="${accent}"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></linearGradient>
    <clipPath id="c"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#c)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect x="0" y="${H - 2}" width="${W}" height="2" fill="#1F2945"/>
    <rect class="run" x="0" y="${H - 2}" width="160" height="2" fill="url(#beam)"/>
    <rect x="0" y="0" width="5" height="${H}" fill="${accent}" class="pulse"/>
    <g transform="translate(26 ${H / 2})">${icon(accent)}</g>
    <text x="78" y="${H / 2 + 9}" font-family="${SANS}" font-size="26" font-weight="700" fill="#F5F1E8">${title}</text>
    <text x="${W - 24}" y="${H / 2 + 6}" text-anchor="end" font-family="${MONO}" font-size="15" fill="#8B93B0">${sub}</text>
  </g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="#26304F"/>
</svg>`;
  out(file, svg);
}

const icons = {
  code: (a) => `<text x="0" y="8" font-family="${MONO}" font-size="24" font-weight="700" fill="${a}">&lt;/&gt;</text>`,
  pad: (a) => `<g fill="none" stroke="${a}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 -9 h22 a10 10 0 0 1 10 10 l2 7 a5 5 0 0 1 -9 4 l-4 -5 h-21 l-4 5 a5 5 0 0 1 -9 -4 l2 -7 a10 10 0 0 1 10 -10z"/>
      <path d="M10 -3 v8 M6 1 h8"/></g><circle cx="29" cy="-2" r="1.8" fill="${a}"/><circle cx="33" cy="3" r="1.8" fill="${a}"/>`,
  branch: (a) => `<g fill="none" stroke="${a}" stroke-width="2.4" stroke-linecap="round"><circle cx="8" cy="-10" r="4"/><circle cx="8" cy="12" r="4"/><circle cx="30" cy="-4" r="4"/><path d="M8 -6 v14 M30 0 q0 8 -18 10"/></g>`,
  stack: (a) => `<g fill="none" stroke="${a}" stroke-width="2.4" stroke-linejoin="round"><path d="M20 -13 l18 8 l-18 8 l-18 -8z"/><path d="M2 2 l18 8 l18 -8" opacity=".75"/><path d="M2 9 l18 8 l18 -8" opacity=".5"/></g>`,
  mail: (a) => `<g fill="none" stroke="${a}" stroke-width="2.4" stroke-linejoin="round"><rect x="2" y="-11" width="36" height="24" rx="4"/><path d="M3 -9 l17 12 l17 -12"/></g>`,
};

header('h-stack.svg', { title: 'Стек', sub: 'то, чем пользуюсь каждый день', accent: '#7DF9FF', icon: icons.stack });
header('h-frontend.svg', { title: 'Frontend', sub: 'от макета до продакшена', accent: '#7DF9FF', icon: icons.code });
header('h-gamedev.svg', { title: 'Gamedev', sub: 'Godot 4 · 3D · Steam', accent: '#FFB547', icon: icons.pad });
header('h-opensource.svg', { title: 'Open source', sub: 'вклад в чужие проекты', accent: '#A78BFA', icon: icons.branch });
