import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_PATH = path.join(__dirname, 'data', 'github.json');
const CARDS_DIR = path.join(__dirname, 'cards');
const README_PATH = path.join(ROOT_DIR, 'README.md');
const FONTS_DIR = path.join(ROOT_DIR, 'node_modules', '@fontsource', 'jetbrains-mono', 'files');

const FONT_BUFFERS = {
  latin400: await fs.readFile(path.join(FONTS_DIR, 'jetbrains-mono-latin-400-normal.woff2')),
  latin700: await fs.readFile(path.join(FONTS_DIR, 'jetbrains-mono-latin-700-normal.woff2')),
  viet400: await fs.readFile(path.join(FONTS_DIR, 'jetbrains-mono-vietnamese-400-normal.woff2')),
  viet700: await fs.readFile(path.join(FONTS_DIR, 'jetbrains-mono-vietnamese-700-normal.woff2')),
};

const PIXEL_FONT_5X7 = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  '·': ['000', '000', '010', '111', '010', '000', '000'],
  ' ': ['000', '000', '000', '000', '000', '000', '000'],
};

const CUSTOM_ICONS = {
  csharp: (color) =>
    `<g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M12.5 7.5a5.5 5.5 0 1 0 0 9"/>` +
    `<path d="M15.2 9.5v5M18.8 9.5v5M13.8 11h6.4M13.8 13.5h6.4"/>` +
    `</g>`,
  globe: (color) =>
    `<g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">` +
    `<circle cx="12" cy="12" r="9"/>` +
    `<path d="M3.6 9h16.8M3.6 15h16.8"/>` +
    `<path d="M12 3a13.5 13.5 0 0 1 0 18a13.5 13.5 0 0 1 0-18z"/>` +
    `</g>`,
  mail: (color) =>
    `<g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">` +
    `<rect x="3" y="5" width="18" height="14" rx="2.5"/>` +
    `<path d="M4 7l8 6 8-6"/>` +
    `</g>`,
  linkedin: (color) =>
    `<g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">` +
    `<rect x="3" y="3" width="18" height="18" rx="3"/>` +
    `<path d="M8 10v7M8 7.5v.01M12 17v-7M12 12.5a2.5 2.5 0 0 1 5 0V17"/>` +
    `</g>`,
  repo: (color) =>
    `<g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v16.5H7.5A2.5 2.5 0 0 0 5 21z"/>` +
    `<path d="M5 18.5A2.5 2.5 0 0 1 7.5 16H19"/>` +
    `</g>`,
  fallback: (color) =>
    `<g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">` +
    `<rect x="4" y="4" width="16" height="16" rx="3"/>` +
    `<path d="M9 9h6v6H9z"/>` +
    `</g>`,
};

const LANG_DOT_COLORS = {
  TypeScript: '#3178C6',
  JavaScript: '#F7DF1E',
  Python: '#3776AB',
  'C#': '#8B5CF6',
  'C++': '#F43F5E',
  HTML: '#E34C26',
  CSS: '#6366F1',
  Solidity: '#94A3B8',
};

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function hashShort(text) {
  return crypto.createHash('sha1').update(String(text)).digest('hex').slice(0, 7);
}

function seededRand(seed) {
  let x = (seed ^ 0x6d2b79f5) >>> 0;
  return () => {
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function formatNumber(n) {
  return new Intl.NumberFormat('en-US').format(Math.max(0, Math.round(Number(n) || 0)));
}

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function formatRange(start, end) {
  if (!start || !end) return 'No active streak';
  if (start === end) return formatShortDate(start);
  return `${formatShortDate(start)} – ${formatShortDate(end)}`;
}

function wrapLines(text, maxChars, maxLines = 2) {
  const words = String(text ?? '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  let truncated = false;

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else if (lines.length < maxLines - 1) {
      if (current) lines.push(current);
      current = word;
    } else {
      truncated = true;
      break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (truncated && lines.length > 0) {
    const lastIdx = lines.length - 1;
    const last = lines[lastIdx];
    lines[lastIdx] =
      last.length >= maxChars ? `${last.slice(0, maxChars - 1)}…` : `${last}…`;
  }
  return lines;
}

function buildPixelColumns(text) {
  const colsMatrix = [];
  const upper = String(text ?? '').toUpperCase();
  for (let i = 0; i < upper.length; i += 1) {
    const glyph = PIXEL_FONT_5X7[upper[i]] ?? PIXEL_FONT_5X7[' '];
    const w = glyph[0].length;
    for (let gx = 0; gx < w; gx += 1) {
      const colBits = [];
      for (let gy = 0; gy < 7; gy += 1) {
        colBits.push(glyph[gy][gx] === '1');
      }
      colsMatrix.push(colBits);
    }
    if (i < upper.length - 1) {
      colsMatrix.push([false, false, false, false, false, false, false]);
    }
  }
  return colsMatrix;
}

function allocateHundredSquares(languages) {
  const positive = languages.filter((l) => l.size > 0);
  if (!positive.length) {
    return [{ name: 'Code', squares: 100, percent: 100 }];
  }
  const top = positive.slice(0, 6);
  const restSize = positive.slice(6).reduce((acc, l) => acc + l.size, 0);
  const grouped = restSize > 0 ? [...top, { name: 'Other', size: restSize }] : top;
  const total = grouped.reduce((acc, l) => acc + l.size, 0);

  const exact = grouped.map((item) => ({
    name: item.name,
    raw: (item.size / total) * 100,
    floor: Math.floor((item.size / total) * 100),
  }));

  let assigned = exact.reduce((acc, item) => acc + item.floor, 0);
  const byRemainder = [...exact].sort((a, b) => (b.raw - b.floor) - (a.raw - a.floor));
  let idx = 0;
  while (assigned < 100 && byRemainder.length > 0) {
    byRemainder[idx % byRemainder.length].floor += 1;
    assigned += 1;
    idx += 1;
  }

  return exact
    .filter((item) => item.floor > 0)
    .map((item) => ({
      name: item.name,
      squares: item.floor,
      percent: item.floor,
    }));
}

function buildSampleData(username) {
  const rand = seededRand(20260521);
  const weeks = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const totalDays = 52 * 7 + today.getUTCDay() + 1;
  const startDate = new Date(today.getTime() - (totalDays - 1) * 86400000);

  const streakStartIdx = totalDays - 96;
  const streakEndIdx = totalDays - 78;
  const curStreakStartIdx = totalDays - 7;

  let currentWeek = [];
  let totalContributions = 0;

  for (let i = 0; i < totalDays; i += 1) {
    const d = new Date(startDate.getTime() + i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    let count = 0;
    if (i >= streakStartIdx && i <= streakEndIdx) {
      count = 3 + Math.floor(rand() * 8);
    } else if (i >= curStreakStartIdx) {
      count = 2 + Math.floor(rand() * 6);
    } else {
      const r = rand();
      if (r > 0.42) count = Math.floor(Math.pow(rand(), 1.8) * 11) + 1;
    }
    const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 8 ? 3 : 4;
    totalContributions += count;
    currentWeek.push({ date: iso, count, level });
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length) weeks.push(currentWeek);

  const flat = weeks.flat();
  const longestStart = flat[streakStartIdx]?.date ?? flat[0]?.date;
  const longestEnd = flat[streakEndIdx]?.date ?? flat[0]?.date;
  const currentStart = flat[curStreakStartIdx]?.date ?? flat[flat.length - 1]?.date;
  const currentEnd = flat[flat.length - 1]?.date;

  return {
    fetchedAt: null,
    username,
    isSample: true,
    stats: {
      commits: 640,
      prs: 28,
      issues: 19,
      stars: 14,
      repos: 12,
      followers: 8,
    },
    languages: [
      { name: 'TypeScript', size: 360000 },
      { name: 'C#', size: 250000 },
      { name: 'Python', size: 170000 },
      { name: 'C++', size: 100000 },
      { name: 'JavaScript', size: 70000 },
      { name: 'CSS', size: 50000 },
    ],
    calendar: {
      totalContributions,
      weeks,
      streaks: {
        current: { length: totalDays - curStreakStartIdx, start: currentStart, end: currentEnd },
        longest: { length: streakEndIdx - streakStartIdx + 1, start: longestStart, end: longestEnd },
      },
    },
  };
}

async function loadGitHubData(username) {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && parsed.stats && parsed.calendar?.weeks?.length) {
      return { ...parsed, isSample: false };
    }
  } catch {
    // Fallback to clearly labelled sample data when github.json is absent.
  }
  return buildSampleData(username);
}

async function embedFontCss(usedText) {
  const uniqueChars = [...new Set(` ${usedText}`)].join('');
  const hasNonAscii = /[^\x00-\x7F]/.test(uniqueChars);

  const [regLatin, boldLatin] = await Promise.all([
    subsetFont(FONT_BUFFERS.latin400, uniqueChars, { targetFormat: 'woff2' }),
    subsetFont(FONT_BUFFERS.latin700, uniqueChars, { targetFormat: 'woff2' }),
  ]);

  let css =
    `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:400;src:url(data:font/woff2;base64,${regLatin.toString('base64')}) format('woff2');}` +
    `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:700;src:url(data:font/woff2;base64,${boldLatin.toString('base64')}) format('woff2');}`;

  if (hasNonAscii) {
    const [regViet, boldViet] = await Promise.all([
      subsetFont(FONT_BUFFERS.viet400, uniqueChars, { targetFormat: 'woff2' }),
      subsetFont(FONT_BUFFERS.viet700, uniqueChars, { targetFormat: 'woff2' }),
    ]);
    css +=
      `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:400;unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+1EA0-1EF9;src:url(data:font/woff2;base64,${regViet.toString('base64')}) format('woff2');}` +
      `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:700;unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+1EA0-1EF9;src:url(data:font/woff2;base64,${boldViet.toString('base64')}) format('woff2');}`;
  }
  return css;
}

function renderIconSvg(iconKey, x, y, size, color) {
  if (iconKey?.startsWith('custom:')) {
    const customName = iconKey.slice('custom:'.length);
    const fn = CUSTOM_ICONS[customName] ?? CUSTOM_ICONS.fallback;
    return `<g transform="translate(${x} ${y}) scale(${(size / 24).toFixed(4)})">${fn(color)}</g>`;
  }
  const si = iconKey ? simpleIcons[iconKey] : null;
  if (si?.path) {
    return `<g transform="translate(${x} ${y}) scale(${(size / 24).toFixed(4)})"><path fill="${color}" d="${si.path}"/></g>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${(size / 24).toFixed(4)})">${CUSTOM_ICONS.fallback(color)}</g>`;
}

async function loadAvatarGrid(avatarRelPath, cropCfg) {
  const fullPath = path.resolve(ROOT_DIR, avatarRelPath);
  const size = 40;
  const img = sharp(fullPath);
  const meta = await img.metadata();
  const imgW = meta.width ?? 400;
  const imgH = meta.height ?? 400;

  const crop = cropCfg ?? { left: 0.05, top: 0.1, width: 0.9, height: 0.88 };
  const left = Math.max(0, Math.min(imgW - 10, Math.round(imgW * (crop.left ?? 0))));
  const top = Math.max(0, Math.min(imgH - 10, Math.round(imgH * (crop.top ?? 0))));
  const width = Math.max(10, Math.min(imgW - left, Math.round(imgW * (crop.width ?? 1))));
  const height = Math.max(10, Math.min(imgH - top, Math.round(imgH * (crop.height ?? 1))));

  const raw = await img
    .extract({ left, top, width, height })
    .resize(size, size, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .greyscale()
    .linear(1.16, -14)
    .raw()
    .toBuffer();

  // Flood-fill smooth wall background from top & upper-side borders
  const isBg = new Uint8Array(size * size);
  const queue = [];
  const trySeed = (r, c) => {
    const idx = r * size + c;
    if (isBg[idx]) return;
    if (raw[idx] >= 65) {
      isBg[idx] = 1;
      queue.push(idx);
    }
  };
  for (let c = 0; c < size; c += 1) trySeed(0, c);
  for (let r = 0; r < Math.floor(size * 0.52); r += 1) {
    trySeed(r, 0);
    trySeed(r, size - 1);
  }
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const r = Math.floor(cur / size);
    const c = cur % size;
    const baseVal = raw[cur];
    const neighbors = [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ];
    for (const [nr, nc] of neighbors) {
      if (nr < 0 || nr >= Math.floor(size * 0.72) || nc < 0 || nc >= size) continue;
      const nIdx = nr * size + nc;
      if (isBg[nIdx]) continue;
      const v = raw[nIdx];
      if (v >= 62 && Math.abs(v - baseVal) <= 15) {
        isBg[nIdx] = 1;
        queue.push(nIdx);
      }
    }
  }

  // Quantize subject pixels into 7 shades (1..7); background is 0
  const grid = [];
  for (let r = 0; r < size; r += 1) {
    const row = [];
    for (let c = 0; c < size; c += 1) {
      const idx = r * size + c;
      if (isBg[idx]) {
        row.push(0);
      } else {
        const lum = raw[idx];
        const level = Math.min(7, Math.max(1, Math.floor((lum / 256) * 7) + 1));
        row.push(level);
      }
    }
    grid.push(row);
  }
  return grid;
}

function makeWaveKeyframes(prefix, count, startPct, endPct, holdEndPct, clearEndPct, extraStart = '', extraMid = '') {
  let css = '';
  for (let i = 0; i < count; i += 1) {
    const t0 = startPct + ((endPct - startPct) * i) / Math.max(1, count - 1);
    const t1 = Math.min(holdEndPct - 2, t0 + 3.2);
    const c0 = holdEndPct + ((clearEndPct - holdEndPct - 2.5) * i) / Math.max(1, count - 1);
    const c1 = Math.min(98.5, c0 + 2.5);
    css +=
      `@keyframes ${prefix}${i}{` +
      `0%,${t0.toFixed(2)}%{opacity:0;${extraStart}}` +
      `${t1.toFixed(2)}%,${c0.toFixed(2)}%{opacity:1;${extraMid}}` +
      `${c1.toFixed(2)}%,100%{opacity:0;${extraStart}}` +
      `}`;
  }
  return css;
}

function sampleBadgeSvg(x, y, palette) {
  return (
    `<g transform="translate(${x} ${y})">` +
    `<rect width="102" height="22" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>` +
    `<rect x="9" y="8" width="6" height="6" rx="1.5" fill="${palette.accent}"/>` +
    `<text x="21" y="15" font-size="10.5" font-weight="700" fill="${palette.secondary}">Sample data</text>` +
    `</g>`
  );
}

function wrapSvg({ width, height, title, palette, fontCss, baseCss = '', animCss, defs = '', body }) {
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">\n` +
    `<title>${esc(title)}</title>\n` +
    (defs ? `<defs>${defs}</defs>\n` : '') +
    `<style><![CDATA[\n` +
    `${fontCss}\n` +
    `svg{font-family:'JetBrains Mono',monospace;shape-rendering:geometricPrecision;}\n` +
    `text{font-family:'JetBrains Mono',monospace;}\n` +
    `${baseCss}\n` +
    `@media (prefers-reduced-motion: no-preference){\n` +
    `${animCss}\n` +
    `}\n` +
    `]]></style>\n` +
    `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" fill="${palette.card}" stroke="${palette.border}" stroke-width="1"/>\n` +
    `${body}\n` +
    `</svg>\n`
  );
}

async function renderHeader(config, avatarGrid, mode) {
  const palette = config.colors[mode];
  const width = 1280;
  const height = 420;
  const portraitShades = palette.portraitShades ?? [
    palette.squares[0],
    palette.squares[1],
    palette.squares[2],
    palette.squares[2],
    palette.squares[3],
    palette.squares[3],
    palette.squares[4],
    palette.accent,
  ];

  // Left: 40x40 obsidian pixel portrait
  const avStartX = 36;
  const avStartY = 36;
  const avPitch = 8.7;
  const avSq = 7.2;
  const avBuckets = 20;

  let avatarRects = `<rect x="${avStartX - 8}" y="${avStartY - 8}" width="364" height="364" rx="12" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>`;
  for (let r = 0; r < 40; r += 1) {
    for (let c = 0; c < 40; c += 1) {
      const shadeIdx = avatarGrid[r][c];
      const fill = portraitShades[shadeIdx] ?? palette.squares[0];
      const x = (avStartX + c * avPitch).toFixed(1);
      const y = (avStartY + r * avPitch).toFixed(1);
      const bucket = Math.min(avBuckets - 1, Math.floor(((r + c) / 79) * avBuckets));
      avatarRects += `<rect class="av${bucket}" x="${x}" y="${y}" width="${avSq}" height="${avSq}" rx="1.6" fill="${fill}"/>`;
    }
  }

  // Right: Full-name LED dot-matrix horizontal marquee (HUY DANG XUAN)
  const fullName = (config.headerName || config.username).toUpperCase().trim();
  const marqueeText = `${fullName} · `;
  const marqueeCols = buildPixelColumns(marqueeText);
  const staticCols = buildPixelColumns(fullName);

  const gridX = 432;
  const gridY = 82;
  const viewCols = 49;
  const gridRows = 9;
  const pitch = 16.4;
  const sq = 13.4;
  const viewW = Math.round(viewCols * pitch);
  const viewH = Math.round(gridRows * pitch);
  const loopWidth = marqueeCols.length * pitch;

  const rand = seededRand(4219);
  let bgMatrix = '';
  for (let r = 0; r < gridRows; r += 1) {
    for (let c = 0; c < viewCols; c += 1) {
      const x = (gridX + c * pitch).toFixed(1);
      const y = (gridY + r * pitch).toFixed(1);
      const rv = rand();
      const lvl = rv < 0.52 ? 0 : rv < 0.78 ? 1 : 2;
      bgMatrix += `<rect class="mbg${lvl}" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2.6" fill="${palette.squares[lvl]}" opacity="${lvl === 0 ? '0.6' : '0.32'}"/>`;
    }
  }

  // Animated scrolling marquee layer (2 seamless copies inside clipPath)
  const nameColor = palette.accent;
  let marqueeDots = '';
  for (let copy = 0; copy < 2; copy += 1) {
    const offsetX = gridX + copy * loopWidth;
    for (let c = 0; c < marqueeCols.length; c += 1) {
      for (let r = 0; r < 7; r += 1) {
        if (!marqueeCols[c][r]) continue;
        const x = (offsetX + c * pitch).toFixed(1);
        const y = (gridY + (r + 1) * pitch).toFixed(1);
        marqueeDots += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2.6" fill="${nameColor}"/>`;
      }
    }
  }

  // Compact static layer shown when prefers-reduced-motion: reduce (fits entire full name cleanly!)
  const fitPitch = Math.min(pitch, (viewW - 16) / Math.max(1, staticCols.length));
  const fitSq = Math.max(5.2, fitPitch - 1.8);
  const fitOffsetX = gridX + (viewW - staticCols.length * fitPitch) / 2;
  const fitOffsetY = gridY + (viewH - 7 * fitPitch) / 2;
  let staticDots = '';
  for (let c = 0; c < staticCols.length; c += 1) {
    for (let r = 0; r < 7; r += 1) {
      if (!staticCols[c][r]) continue;
      const x = (fitOffsetX + c * fitPitch).toFixed(1);
      const y = (fitOffsetY + r * fitPitch).toFixed(1);
      staticDots += `<rect x="${x}" y="${y}" width="${fitSq.toFixed(1)}" height="${fitSq.toFixed(1)}" rx="1.8" fill="${nameColor}"/>`;
    }
  }

  const badgeText = `@${config.username}`;
  const tagText = 'OBSIDIAN · LIVE';
  const roleText = config.role;
  const locText = config.location;
  const siteText = config.websiteLabel || '';
  const legendLeft = 'Less';
  const legendRight = 'More';
  const syncCaption = 'CONTRIBUTION SQUARES · DAILY SYNC';

  const usedText = [
    badgeText,
    tagText,
    roleText,
    locText,
    siteText,
    legendLeft,
    legendRight,
    syncCaption,
  ].join('');
  const fontCss = await embedFontCss(usedText);

  const defs =
    `<clipPath id="marquee-clip"><rect x="${gridX}" y="${gridY}" width="${viewW}" height="${viewH}" rx="8"/></clipPath>` +
    `<linearGradient id="edge-l" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0%" stop-color="${palette.card}" stop-opacity="0.95"/>` +
    `<stop offset="100%" stop-color="${palette.card}" stop-opacity="0"/>` +
    `</linearGradient>` +
    `<linearGradient id="edge-r" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0%" stop-color="${palette.card}" stop-opacity="0"/>` +
    `<stop offset="100%" stop-color="${palette.card}" stop-opacity="0.95"/>` +
    `</linearGradient>`;

  // Default (reduced-motion) shows static full-name fit; animated mode shows scrolling LED marquee!
  const baseCss = `.marquee-anim{display:none;}.marquee-static{display:inline;}`;

  let animCss = `.marquee-anim{display:inline;}.marquee-static{display:none;}`;
  animCss += makeWaveKeyframes('av', avBuckets, 0, 18, 86, 95);
  for (let i = 0; i < avBuckets; i += 1) {
    animCss += `.av${i}{animation:av${i} 12s ease-in-out infinite;}`;
  }

  animCss +=
    `@keyframes marqueeScroll{0%{transform:translateX(0px);}100%{transform:translateX(-${loopWidth.toFixed(2)}px);}}` +
    `.marquee-track{animation:marqueeScroll 13s linear infinite;}` +
    `@keyframes ledPulse{0%,100%{opacity:1;}50%{opacity:0.8;}}` +
    `.marquee-glow{animation:ledPulse 2.6s ease-in-out infinite;}` +
    `@keyframes mbgTwinkle1{0%,100%{opacity:0.24;}50%{opacity:0.52;}}` +
    `@keyframes mbgTwinkle2{0%,100%{opacity:0.42;}50%{opacity:0.18;}}` +
    `.mbg1{animation:mbgTwinkle1 3.8s ease-in-out infinite;}` +
    `.mbg2{animation:mbgTwinkle2 4.6s ease-in-out infinite;}` +
    `@keyframes beaconBlink{0%,45%,100%{opacity:1;}55%,85%{opacity:0.2;}}` +
    `.beacon{animation:beaconBlink 1.8s ease-in-out infinite;}` +
    `@keyframes metaIn{0%,8%{opacity:0;transform:translateY(5px);}16%,88%{opacity:1;transform:translateY(0);}95%,100%{opacity:0;transform:translateY(4px);}}` +
    `.meta{animation:metaIn 13s ease-out infinite;}`;

  const legendSquares = palette.squares
    .map((c, idx) => `<rect x="${472 + idx * 16}" y="366" width="11" height="11" rx="2.4" fill="${c}"/>`)
    .join('');

  const body =
    avatarRects +
    `<g>` +
    `<rect class="beacon" x="432" y="42" width="10" height="10" rx="2.2" fill="${palette.accent}"/>` +
    `<text x="450" y="51" font-size="13.5" font-weight="700" fill="${palette.text}">${esc(badgeText)}</text>` +
    `<rect x="1098" y="34" width="146" height="24" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>` +
    `<rect class="beacon" x="1110" y="43" width="6" height="6" rx="1.5" fill="${palette.accent}"/>` +
    `<text x="1124" y="50" font-size="10.5" font-weight="700" fill="${palette.secondary}">${esc(tagText)}</text>` +
    `</g>` +
    bgMatrix +
    `<g class="marquee-anim" clip-path="url(#marquee-clip)">` +
    `<g class="marquee-glow"><g class="marquee-track">${marqueeDots}</g></g>` +
    `<rect x="${gridX}" y="${gridY}" width="38" height="${viewH}" fill="url(#edge-l)"/>` +
    `<rect x="${gridX + viewW - 38}" y="${gridY}" width="38" height="${viewH}" fill="url(#edge-r)"/>` +
    `</g>` +
    `<g class="marquee-static">${staticDots}</g>` +
    `<g class="meta">` +
    `<line x1="432" y1="252" x2="1244" y2="252" stroke="${palette.border}" stroke-width="1"/>` +
    `<text x="432" y="286" font-size="17" font-weight="700" fill="${palette.text}">${esc(roleText)}</text>` +
    `<rect x="432" y="311" width="8" height="8" rx="2" fill="${palette.accent}"/>` +
    `<text x="448" y="320" font-size="13.5" font-weight="400" fill="${palette.secondary}">${esc(locText)}</text>` +
    (siteText
      ? `<rect x="612" y="311" width="8" height="8" rx="2" fill="${palette.squares[3]}"/>` +
        `<text x="628" y="320" font-size="13.5" font-weight="400" fill="${palette.secondary}">${esc(siteText)}</text>`
      : '') +
    `<text x="432" y="376" font-size="11" font-weight="400" fill="${palette.secondary}">${esc(legendLeft)}</text>` +
    legendSquares +
    `<text x="558" y="376" font-size="11" font-weight="400" fill="${palette.secondary}">${esc(legendRight)}</text>` +
    `<text x="1244" y="376" text-anchor="end" font-size="11" font-weight="700" fill="${palette.secondary}">${esc(syncCaption)}</text>` +
    `</g>`;

  return wrapSvg({
    width,
    height,
    title: `${config.username} — Obsidian animated LED marquee header`,
    palette,
    fontCss,
    baseCss,
    animCss,
    defs,
    body,
  });
}

async function renderAbout(config, mode) {
  const palette = config.colors[mode];
  const width = 1280;
  const rows = config.about ?? [];
  const rowStep = 46;
  const startY = 98;
  const height = Math.max(230, startY + rows.length * rowStep + 22);
  const cmdTitle = `$ git log --graph --oneline -n ${rows.length}`;
  const branchBadge = 'HEAD -> main';

  const enriched = rows.map((item, idx) => ({
    ...item,
    hash: hashShort(`${idx}:${item.message}`),
  }));

  const usedText = [
    cmdTitle,
    branchBadge,
    'main',
    ...enriched.flatMap((r) => [r.hash, r.message, r.date]),
  ].join('');
  const fontCss = await embedFontCss(usedText);

  const lineLen = Math.max(1, (rows.length - 1) * rowStep);
  let animCss =
    `@keyframes drawBranch{` +
    `0%,3%{stroke-dashoffset:${lineLen};opacity:0;}` +
    `6%{opacity:1;}` +
    `26%,86%{stroke-dashoffset:0;opacity:1;}` +
    `94%,100%{stroke-dashoffset:${lineLen};opacity:0;}` +
    `}` +
    `.branch-line{stroke-dasharray:${lineLen};animation:drawBranch 12s ease-in-out infinite;}` +
    `@keyframes curBlink{0%,49%{opacity:1;}50%,100%{opacity:0;}}` +
    `.cursor{animation:curBlink 1.1s steps(1) infinite;}` +
    `@keyframes headPulse{0%,100%{opacity:1;}50%{opacity:0.35;}}` +
    `.head-dot{animation:headPulse 1.6s ease-in-out infinite;}`;

  enriched.forEach((_, idx) => {
    const t0 = 4 + idx * 5.2;
    const t1 = t0 + 3.5;
    const c0 = 86 + idx * 1.4;
    const c1 = c0 + 3.0;
    animCss +=
      `@keyframes row${idx}{` +
      `0%,${t0.toFixed(1)}%{opacity:0;transform:translateX(-10px);}` +
      `${t1.toFixed(1)}%,${c0.toFixed(1)}%{opacity:1;transform:translateX(0);}` +
      `${c1.toFixed(1)}%,100%{opacity:0;transform:translateX(-6px);}` +
      `}` +
      `.commit-${idx}{animation:row${idx} 12s ease-out infinite;}`;
  });

  const rowsSvg = enriched
    .map((item, idx) => {
      const y = startY + idx * rowStep;
      const nodeColor = idx === 0 ? palette.accent : palette.squares[Math.max(1, 4 - idx)];
      const isHead = idx === 0;
      const msgX = isHead ? 308 : 162;
      const maxMsgChars = isHead ? 72 : 86;
      const msg = item.message.length > maxMsgChars ? `${item.message.slice(0, maxMsgChars - 1)}…` : item.message;

      return (
        `<g class="commit-${idx}">` +
        `<rect class="${isHead ? 'head-dot' : ''}" x="49" y="${y - 6}" width="12" height="12" rx="3" fill="${nodeColor}" stroke="${palette.card}" stroke-width="2"/>` +
        `<text x="76" y="${y + 4}" font-size="13.5" font-weight="700" fill="${palette.accent}">${esc(item.hash)}</text>` +
        (isHead
          ? `<rect x="150" y="${y - 12}" width="142" height="22" rx="6" fill="${palette.surface}" stroke="${palette.accent}" stroke-width="1"/>` +
            `<rect class="head-dot" x="160" y="${y - 4}" width="6" height="6" rx="1.5" fill="${palette.accent}"/>` +
            `<text x="226" y="${y + 3}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${palette.accent}">${esc(branchBadge)}</text>`
          : '') +
        `<text x="${msgX}" y="${y + 4}" font-size="14" font-weight="${isHead ? '700' : '400'}" fill="${palette.text}">${esc(msg)}</text>` +
        `<rect x="1142" y="${y - 11}" width="102" height="22" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>` +
        `<text x="1193" y="${y + 3}" text-anchor="middle" font-size="11.5" font-weight="400" fill="${palette.secondary}">${esc(item.date)}</text>` +
        `</g>`
      );
    })
    .join('');

  const body =
    `<rect class="head-dot" x="36" y="28" width="10" height="10" rx="2.2" fill="${palette.accent}"/>` +
    `<text x="54" y="38" font-size="13.5" font-weight="700" fill="${palette.text}">${esc(cmdTitle)}</text>` +
    `<rect class="cursor" x="322" y="26" width="8" height="14" rx="1.5" fill="${palette.accent}"/>` +
    `<rect x="1178" y="22" width="66" height="22" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>` +
    `<text x="1211" y="37" text-anchor="middle" font-size="11" font-weight="700" fill="${palette.secondary}">main</text>` +
    `<line x1="36" y1="58" x2="1244" y2="58" stroke="${palette.border}" stroke-width="1"/>` +
    `<line class="branch-line" x1="55" y1="${startY}" x2="55" y2="${startY + lineLen}" stroke="${palette.squares[3]}" stroke-width="2.5" stroke-linecap="round"/>` +
    rowsSvg;

  return wrapSvg({
    width,
    height,
    title: 'About — git log timeline',
    palette,
    fontCss,
    animCss,
    body,
  });
}

async function renderStack(config, mode) {
  const palette = config.colors[mode];
  const width = 1280;
  const items = (config.stack ?? []).slice(0, 16);
  const cols = 8;
  const rows = Math.max(1, Math.ceil(items.length / cols));
  const tileW = 138;
  const tileH = 104;
  const gapX = 14;
  const gapY = 14;
  const startX = Math.round((width - (cols * tileW + (cols - 1) * gapX)) / 2);
  const startY = 74;
  const height = startY + rows * tileH + (rows - 1) * gapY + 34;

  const heading = 'STACK';
  const sub = `${items.length} tools`;
  const usedText = [heading, sub, ...items.map((i) => i.name)].join('');
  const fontCss = await embedFontCss(usedText);

  let animCss =
    `@keyframes stkBeacon{0%,45%,100%{opacity:1;}60%,85%{opacity:0.2;}}` +
    `.stk-beacon{animation:stkBeacon 1.6s ease-in-out infinite;}` +
    `@keyframes countPulse{0%,70%,100%{opacity:1;}82%{opacity:0.45;}}` +
    `.stk-count{animation:countPulse 2.4s ease-in-out infinite;}`;

  items.forEach((_, idx) => {
    const t0 = 2 + idx * 1.45;
    const t1 = t0 + 3.6;
    const c0 = 86 + idx * 0.45;
    const c1 = Math.min(97.5, c0 + 2.8);
    // Staggered server-rack LED blink inside each tile
    const b0 = (idx * 6) % 88;
    const b1 = Math.min(96, b0 + 6);
    const b2 = Math.min(99, b0 + 12);
    animCss +=
      `@keyframes flip${idx}{` +
      `0%,${t0.toFixed(2)}%{opacity:0;transform:scaleX(0.12) scaleY(0.92);}` +
      `${t1.toFixed(2)}%,${c0.toFixed(2)}%{opacity:1;transform:scaleX(1) scaleY(1);}` +
      `${c1.toFixed(2)}%,100%{opacity:0;transform:scaleX(0.12) scaleY(0.92);}` +
      `}` +
      `.tile-${idx}{transform-box:fill-box;transform-origin:center;animation:flip${idx} 12s ease-in-out infinite;}` +
      `@keyframes led${idx}{` +
      `0%,${b0}%,${b2}%,100%{opacity:0.3;fill:${palette.squares[2]};}` +
      `${b1}%{opacity:1;fill:${palette.accent};}` +
      `}` +
      `.led-${idx}{animation:led${idx} 3.2s ease-in-out infinite;}`;
  });

  const tilesSvg = items
    .map((item, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = startX + c * (tileW + gapX);
      const y = startY + r * (tileH + gapY);
      const dotColor = palette.squares[2 + ((idx + r) % 3)];

      return (
        `<g class="tile-${idx}">` +
        `<rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="12" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>` +
        `<rect class="led-${idx}" x="${x + tileW - 16}" y="${y + 10}" width="6" height="6" rx="1.5" fill="${dotColor}"/>` +
        renderIconSvg(item.icon, x + Math.round((tileW - 30) / 2), y + 22, 30, palette.text) +
        `<text x="${x + tileW / 2}" y="${y + 82}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${palette.text}">${esc(item.name)}</text>` +
        `</g>`
      );
    })
    .join('');

  const body =
    `<rect class="stk-beacon" x="39" y="28" width="10" height="10" rx="2.2" fill="${palette.accent}"/>` +
    `<text x="57" y="38" font-size="13.5" font-weight="700" fill="${palette.text}">${esc(heading)}</text>` +
    `<g class="stk-count">` +
    `<rect x="1142" y="22" width="99" height="24" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>` +
    `<rect class="stk-beacon" x="1153" y="31" width="6" height="6" rx="1.5" fill="${palette.accent}"/>` +
    `<text x="1230" y="38" text-anchor="end" font-size="11.5" font-weight="700" fill="${palette.text}">${esc(sub)}</text>` +
    `</g>` +
    `<line x1="39" y1="54" x2="1241" y2="54" stroke="${palette.border}" stroke-width="1"/>` +
    tilesSvg;

  return wrapSvg({
    width,
    height,
    title: 'Tech Stack — 16 tools',
    palette,
    fontCss,
    animCss,
    body,
  });
}

async function renderStats(config, data, mode) {
  const palette = config.colors[mode];
  const width = 630;
  const height = 320;
  const stats = data.stats;

  const metrics = [
    { label: 'Commits', value: stats.commits },
    { label: 'PRs', value: stats.prs },
    { label: 'Issues', value: stats.issues },
    { label: 'Stars', value: stats.stars },
    { label: 'Repos', value: stats.repos },
  ];

  const maxBlocks = 9;
  const blockW = 72;
  const blockH = 14;
  const blockGap = 5;
  const baseBottomY = 256;
  const colPitch = 112;
  const startX = 55;

  const towers = metrics.map((m) => {
    const blocks =
      m.value <= 0
        ? 1
        : Math.min(maxBlocks, Math.max(1, Math.round(Math.log10(m.value + 1) * 3.1)));
    return { ...m, blocks, formatted: formatNumber(m.value) };
  });

  const heading = 'STATS';
  const usedText = [
    heading,
    data.isSample ? 'Sample data' : '',
    ...towers.flatMap((t) => [t.label, t.formatted]),
  ].join('');
  const fontCss = await embedFontCss(usedText);

  let animCss =
    `@keyframes statBeacon{0%,45%,100%{opacity:1;}60%,85%{opacity:0.2;}}` +
    `.stat-beacon{animation:statBeacon 1.6s ease-in-out infinite;}`;
  let bodyBlocks = '';

  towers.forEach((tower, tIdx) => {
    const x = startX + tIdx * colPitch;
    for (let b = 0; b < maxBlocks; b += 1) {
      const y = baseBottomY - (b + 1) * blockH - b * blockGap;
      bodyBlocks += `<rect x="${x}" y="${y}" width="${blockW}" height="${blockH}" rx="3.5" fill="${palette.squares[0]}" opacity="0.5"/>`;
    }

    for (let b = 0; b < tower.blocks; b += 1) {
      const y = baseBottomY - (b + 1) * blockH - b * blockGap;
      const isCap = b === tower.blocks - 1;
      const shadeIdx = Math.min(4, 1 + Math.floor((b / Math.max(1, tower.blocks - 1)) * 3));
      const fill = isCap ? palette.accent : palette.squares[shadeIdx];
      const cls = `sb_${tIdx}_${b}`;
      const t0 = 2 + tIdx * 3.0 + b * 1.05;
      const t1 = t0 + 3.2;
      const c0 = 85 + tIdx * 1.1 + (tower.blocks - b) * 0.35;
      const c1 = Math.min(97.5, c0 + 2.8);

      if (isCap) {
        // Top cap block drops in, then blinks/glints twice to draw attention
        const g1 = 42 + tIdx * 5;
        const g2 = g1 + 4;
        const g3 = g1 + 8;
        const g4 = g1 + 12;
        animCss +=
          `@keyframes ${cls}{` +
          `0%,${t0.toFixed(2)}%{opacity:0;transform:translateY(-18px);}` +
          `${t1.toFixed(2)}%,${g1}%,${g3}%,${c0.toFixed(2)}%{opacity:1;transform:translateY(0);}` +
          `${g2}%,${g4}%{opacity:0.32;transform:translateY(0);}` +
          `${c1.toFixed(2)}%,100%{opacity:0;transform:translateY(-8px);}` +
          `}` +
          `.${cls}{animation:${cls} 11s cubic-bezier(.22,1,.36,1) infinite;}`;
      } else {
        animCss +=
          `@keyframes ${cls}{` +
          `0%,${t0.toFixed(2)}%{opacity:0;transform:translateY(-18px);}` +
          `${t1.toFixed(2)}%,${c0.toFixed(2)}%{opacity:1;transform:translateY(0);}` +
          `${c1.toFixed(2)}%,100%{opacity:0;transform:translateY(-8px);}` +
          `}` +
          `.${cls}{animation:${cls} 11s cubic-bezier(.22,1,.36,1) infinite;}`;
      }
      bodyBlocks += `<rect class="${cls}" x="${x}" y="${y}" width="${blockW}" height="${blockH}" rx="3.5" fill="${fill}"/>`;
    }

    const topY = baseBottomY - tower.blocks * blockH - (tower.blocks - 1) * blockGap;
    const vCls = `sv_${tIdx}`;
    const vt0 = 4 + tIdx * 3.0 + tower.blocks * 1.05;
    const vt1 = vt0 + 3.0;
    const vg1 = 42 + tIdx * 5;
    const vg2 = vg1 + 4;
    const vg3 = vg1 + 8;
    const vc0 = 85 + tIdx * 1.1;
    const vc1 = vc0 + 3.0;
    // Value pops in, then blinks smoothly to highlight the live number
    animCss +=
      `@keyframes ${vCls}{` +
      `0%,${vt0.toFixed(2)}%{opacity:0;transform:translateY(4px);}` +
      `${vt1.toFixed(2)}%,${vg1}%,${vg3}%,${vc0.toFixed(2)}%{opacity:1;transform:translateY(0);}` +
      `${vg2}%{opacity:0.35;transform:translateY(-2px);}` +
      `${vc1.toFixed(2)}%,100%{opacity:0;transform:translateY(4px);}` +
      `}` +
      `.${vCls}{animation:${vCls} 11s ease-out infinite;}`;

    bodyBlocks +=
      `<text class="${vCls}" x="${x + blockW / 2}" y="${topY - 8}" text-anchor="middle" font-size="14.5" font-weight="700" fill="${palette.accent}">${esc(tower.formatted)}</text>` +
      `<text x="${x + blockW / 2}" y="284" text-anchor="middle" font-size="12" font-weight="700" fill="${palette.secondary}">${esc(tower.label)}</text>`;
  });

  const body =
    `<rect class="stat-beacon" x="30" y="26" width="10" height="10" rx="2.2" fill="${palette.accent}"/>` +
    `<text x="48" y="36" font-size="13.5" font-weight="700" fill="${palette.text}">${esc(heading)}</text>` +
    (data.isSample ? sampleBadgeSvg(width - 132, 20, palette) : '') +
    `<line x1="30" y1="54" x2="${width - 30}" y2="54" stroke="${palette.border}" stroke-width="1"/>` +
    bodyBlocks;

  return wrapSvg({
    width,
    height,
    title: 'GitHub Stats — stacked square towers',
    palette,
    fontCss,
    animCss,
    body,
  });
}

async function renderLanguages(config, data, mode) {
  const palette = config.colors[mode];
  const width = 630;
  const height = 320;
  const swatches = palette.languageSwatches ?? palette.squares;
  const items = allocateHundredSquares(data.languages ?? []);

  const heading = 'LANGUAGES';
  const sub = '1 square = 1%';
  const usedText = [
    heading,
    sub,
    data.isSample ? 'Sample data' : '',
    ...items.flatMap((i) => [i.name, `${i.percent}%`]),
  ].join('');
  const fontCss = await embedFontCss(usedText);

  const cellColors = [];
  items.forEach((item, idx) => {
    const col = swatches[idx % swatches.length];
    for (let k = 0; k < item.squares; k += 1) {
      cellColors.push(col);
    }
  });

  const gridX = 34;
  const gridY = 74;
  const sq = 18;
  const pitch = 21.6;
  const buckets = 25;

  let animCss = makeWaveKeyframes('lq', buckets, 1, 25, 86, 95, 'transform:scale(0.35);', 'transform:scale(1);');
  for (let b = 0; b < buckets; b += 1) {
    animCss += `.lq${b}{transform-box:fill-box;transform-origin:center;animation:lq${b} 13s ease-out infinite;}`;
  }
  animCss +=
    `@keyframes legIn{0%,10%{opacity:0;transform:translateX(8px);}22%,86%{opacity:1;transform:translateX(0);}94%,100%{opacity:0;transform:translateX(4px);}}` +
    `.leg{animation:legIn 13s ease-out infinite;}` +
    `@keyframes langBeacon{0%,45%,100%{opacity:1;}65%,85%{opacity:0.25;}}` +
    `.lang-beacon{animation:langBeacon 2s ease-in-out infinite;}`;

  let squaresSvg = '';
  for (let idx = 0; idx < 100; idx += 1) {
    const r = Math.floor(idx / 10);
    const c = idx % 10;
    const x = (gridX + c * pitch).toFixed(1);
    const y = (gridY + r * pitch).toFixed(1);
    const b = Math.min(buckets - 1, Math.floor((idx / 99) * buckets));
    squaresSvg +=
      `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="3.5" fill="${palette.squares[0]}" opacity="0.45"/>` +
      `<rect class="lq${b}" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="3.5" fill="${cellColors[idx] ?? palette.accent}"/>`;
  }

  const legendX = 282;
  const legendStartY = 92;
  const legendStep = 28;
  const legendSvg = items
    .map((item, idx) => {
      const y = legendStartY + idx * legendStep;
      const col = swatches[idx % swatches.length];
      return (
        `<g class="leg">` +
        `<rect x="${legendX}" y="${y - 10}" width="12" height="12" rx="3" fill="${col}"/>` +
        `<text x="${legendX + 22}" y="${y}" font-size="13.5" font-weight="700" fill="${palette.text}">${esc(item.name)}</text>` +
        `<text x="${width - 34}" y="${y}" text-anchor="end" font-size="13.5" font-weight="700" fill="${palette.secondary}">${esc(`${item.percent}%`)}</text>` +
        `</g>`
      );
    })
    .join('');

  const body =
    `<rect class="lang-beacon" x="30" y="26" width="10" height="10" rx="2.2" fill="${palette.accent}"/>` +
    `<text x="48" y="36" font-size="13.5" font-weight="700" fill="${palette.text}">${esc(heading)}</text>` +
    (data.isSample
      ? sampleBadgeSvg(width - 132, 20, palette)
      : `<text x="${width - 30}" y="36" text-anchor="end" font-size="11.5" font-weight="400" fill="${palette.secondary}">${esc(sub)}</text>`) +
    `<line x1="30" y1="54" x2="${width - 30}" y2="54" stroke="${palette.border}" stroke-width="1"/>` +
    squaresSvg +
    legendSvg +
    `<text x="${legendX}" y="286" font-size="11" font-weight="400" fill="${palette.secondary}">${esc(sub)}</text>`;

  return wrapSvg({
    width,
    height,
    title: 'Languages — 100 square breakdown',
    palette,
    fontCss,
    animCss,
    body,
  });
}

async function renderStreak(config, data, mode) {
  const palette = config.colors[mode];
  const width = 1280;
  const height = 278;
  const weeks = (data.calendar?.weeks ?? []).slice(-53);
  const streaks = data.calendar?.streaks ?? {
    current: { length: 0, start: null, end: null },
    longest: { length: 0, start: null, end: null },
  };

  const totalText = formatNumber(data.calendar?.totalContributions ?? 0);
  const curText = `${streaks.current?.length ?? 0} days`;
  const longText = `${streaks.longest?.length ?? 0} days`;
  const curRange = formatRange(streaks.current?.start, streaks.current?.end);
  const longRange = formatRange(streaks.longest?.start, streaks.longest?.end);

  const flat = weeks.flat();
  const yearRange =
    flat.length > 0
      ? `${formatShortDate(flat[0].date)} – ${formatShortDate(flat[flat.length - 1].date)}`
      : 'Past year';

  const heading = 'STREAK';
  const usedText = [
    heading,
    yearRange,
    'TOTAL',
    'CURRENT',
    'LONGEST',
    'Longest streak ignited day by day',
    'Less',
    'More',
    totalText,
    curText,
    longText,
    curRange,
    longRange,
    data.isSample ? 'Sample data' : '',
  ].join('');
  const fontCss = await embedFontCss(usedText);

  const calX = 36;
  const calY = 82;
  const sq = 13.5;
  const pitch = 16.0;
  const calW = Math.round(weeks.length * pitch);
  const calH = Math.round(7 * pitch);
  const weekBuckets = 22;

  const longestDates = [];
  const ls = streaks.longest?.start;
  const le = streaks.longest?.end;
  if (ls && le) {
    for (const day of flat) {
      if (day.date >= ls && day.date <= le && day.count > 0) {
        longestDates.push(day.date);
      }
    }
  }
  const streakIndexByDate = new Map(longestDates.map((d, i) => [d, i]));
  const streakSteps = Math.max(1, Math.min(24, longestDates.length));
  const glowFill = palette.accent;
  const streakBorder = mode === 'dark' ? '#FFFFFF' : '#09090D';

  const defs =
    `<clipPath id="cal-clip"><rect x="${calX - 2}" y="${calY - 4}" width="${calW + 4}" height="${calH + 8}" rx="4"/></clipPath>` +
    `<linearGradient id="radar-beam" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0%" stop-color="${palette.shimmer}" stop-opacity="0"/>` +
    `<stop offset="55%" stop-color="${palette.shimmer}" stop-opacity="${mode === 'dark' ? '0.26' : '0.18'}"/>` +
    `<stop offset="85%" stop-color="${palette.shimmer}" stop-opacity="${mode === 'dark' ? '0.52' : '0.32'}"/>` +
    `<stop offset="100%" stop-color="${palette.shimmer}" stop-opacity="0"/>` +
    `</linearGradient>`;

  let animCss = makeWaveKeyframes('cw', weekBuckets, 0, 16, 86, 95);
  for (let b = 0; b < weekBuckets; b += 1) {
    animCss += `.cw${b}{animation:cw${b} 14s ease-out infinite;}`;
  }

  for (let s = 0; s < streakSteps; s += 1) {
    const lit0 = 18 + (20 * s) / Math.max(1, streakSteps - 1);
    const litPeak = lit0 + 2.4;
    const litSettle = lit0 + 5.0;
    const clr0 = 86 + (4 * s) / Math.max(1, streakSteps - 1);
    const clr1 = Math.min(97.5, clr0 + 3.0);
    animCss +=
      `@keyframes st${s}{` +
      `0%,8%{opacity:0;}` +
      `14%,${lit0.toFixed(2)}%{opacity:0.85;fill:${palette.squares[3]};stroke:transparent;}` +
      `${litPeak.toFixed(2)}%{opacity:1;fill:${glowFill};stroke:${streakBorder};}` +
      `${litSettle.toFixed(2)}%,${clr0.toFixed(2)}%{opacity:1;fill:${palette.accent};stroke:${streakBorder};}` +
      `${clr1.toFixed(2)}%,100%{opacity:0;stroke:transparent;}` +
      `}` +
      `.st${s}{animation:st${s} 14s ease-in-out infinite;}`;
  }

  // Radar Scan beam + Heartbeat Glow on LONGEST & CURRENT + flickering pixel flame
  animCss +=
    `@keyframes radarScan{` +
    `0%,2%{opacity:0;transform:translateX(-70px);}` +
    `6%{opacity:1;}` +
    `20%{opacity:1;transform:translateX(${calW + 40}px);}` +
    `24%,100%{opacity:0;transform:translateX(${calW + 40}px);}` +
    `}` +
    `.radar{animation:radarScan 14s linear infinite;}` +
    `@keyframes heartBorder{` +
    `0%,36%,54%,68%,84%,100%{stroke-opacity:0.45;stroke-width:1.2;}` +
    `42%,60%,76%{stroke-opacity:1;stroke-width:2.2;}` +
    `}` +
    `.long-box{animation:heartBorder 14s ease-in-out infinite;}` +
    `@keyframes heartVal{` +
    `0%,36%,54%,68%,84%,100%{opacity:1;}` +
    `42%,60%,76%{opacity:0.4;}` +
    `}` +
    `.long-val{animation:heartVal 14s ease-in-out infinite;}` +
    `@keyframes curBlink{0%,50%,100%{opacity:1;}70%,85%{opacity:0.2;}}` +
    `.cur-dot{animation:curBlink 1.7s ease-in-out infinite;}` +
    `@keyframes flameA{0%,100%{opacity:1;}45%{opacity:0.25;}}` +
    `@keyframes flameB{0%,100%{opacity:0.3;}55%{opacity:1;}}` +
    `.fl-a{animation:flameA 0.9s ease-in-out infinite;}` +
    `.fl-b{animation:flameB 0.75s ease-in-out infinite;}`;

  let calSvg = '';
  weeks.forEach((week, wIdx) => {
    const wb = Math.min(weekBuckets - 1, Math.floor((wIdx / Math.max(1, weeks.length - 1)) * weekBuckets));
    week.forEach((day, dIdx) => {
      const x = (calX + wIdx * pitch).toFixed(1);
      const y = (calY + dIdx * pitch).toFixed(1);
      const stPos = streakIndexByDate.get(day.date);
      if (stPos !== undefined) {
        const sBucket = Math.min(streakSteps - 1, Math.floor((stPos / Math.max(1, longestDates.length - 1)) * streakSteps));
        calSvg += `<rect class="st${sBucket}" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2.8" fill="${palette.accent}" stroke="${streakBorder}" stroke-width="1.2"/>`;
      } else {
        const fill = palette.squares[Math.min(4, Math.max(0, day.level ?? 0))];
        calSvg += `<rect class="cw${wb}" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2.8" fill="${fill}"/>`;
      }
    });
  });

  const radarOverlay =
    `<g clip-path="url(#cal-clip)">` +
    `<rect class="radar" x="${calX}" y="${calY - 4}" width="64" height="${calH + 8}" fill="url(#radar-beam)" opacity="0"/>` +
    `</g>`;

  // 3x3 pixel flame icon for LONGEST streak card
  const pixelFlame = (fx, fy) =>
    `<g transform="translate(${fx} ${fy})">` +
    `<rect class="fl-b" x="5" y="0" width="4" height="4" rx="1" fill="${palette.accent}"/>` +
    `<rect class="fl-a" x="0" y="5" width="4" height="4" rx="1" fill="${palette.squares[3]}"/>` +
    `<rect x="5" y="5" width="4" height="4" rx="1" fill="${palette.accent}"/>` +
    `<rect class="fl-b" x="10" y="5" width="4" height="4" rx="1" fill="${palette.squares[3]}"/>` +
    `<rect class="fl-a" x="2.5" y="10" width="4" height="4" rx="1" fill="${palette.accent}"/>` +
    `<rect class="fl-b" x="7.5" y="10" width="4" height="4" rx="1" fill="${palette.accent}"/>` +
    `</g>`;

  const statX = 918;
  const statW = 326;
  const statBoxes = [
    { key: 'total', label: 'TOTAL', value: totalText, range: yearRange },
    { key: 'current', label: 'CURRENT', value: curText, range: curRange },
    { key: 'longest', label: 'LONGEST', value: longText, range: longRange },
  ]
    .map((box, idx) => {
      const y = 76 + idx * 60;
      const isLong = box.key === 'longest';
      const isCur = box.key === 'current';
      return (
        `<g>` +
        `<rect class="${isLong ? 'long-box' : ''}" x="${statX}" y="${y}" width="${statW}" height="52" rx="10" fill="${palette.surface}" stroke="${isLong ? palette.accent : palette.border}" stroke-width="${isLong ? '1.5' : '1'}"/>` +
        `<rect class="${isCur ? 'cur-dot' : ''}" x="${statX + 12}" y="${y + 14}" width="6" height="24" rx="2" fill="${isLong || isCur ? palette.accent : palette.squares[3]}"/>` +
        `<text x="${statX + 28}" y="${y + 22}" font-size="10.5" font-weight="700" fill="${palette.secondary}">${esc(box.label)}</text>` +
        (isCur ? `<rect class="cur-dot" x="${statX + 86}" y="${y + 15}" width="6" height="6" rx="1.5" fill="${palette.accent}"/>` : '') +
        (isLong ? pixelFlame(statX + 86, y + 10) : '') +
        `<text x="${statX + 28}" y="${y + 40}" font-size="11" font-weight="400" fill="${palette.secondary}">${esc(box.range)}</text>` +
        `<text class="${isLong ? 'long-val' : ''}" x="${statX + statW - 16}" y="${y + 32}" text-anchor="end" font-size="17" font-weight="700" fill="${isLong ? palette.accent : palette.text}">${esc(box.value)}</text>` +
        `</g>`
      );
    })
    .join('');

  const legendSquares = palette.squares
    .map((c, idx) => `<rect x="${76 + idx * 16}" y="226" width="11" height="11" rx="2.4" fill="${c}"/>`)
    .join('');

  const body =
    `<rect class="cur-dot" x="36" y="26" width="10" height="10" rx="2.2" fill="${palette.accent}"/>` +
    `<text x="54" y="36" font-size="13.5" font-weight="700" fill="${palette.text}">${esc(heading)}</text>` +
    `<text x="128" y="36" font-size="12" font-weight="400" fill="${palette.secondary}">${esc(yearRange)}</text>` +
    (data.isSample ? sampleBadgeSvg(width - 138, 20, palette) : '') +
    `<line x1="36" y1="54" x2="${width - 36}" y2="54" stroke="${palette.border}" stroke-width="1"/>` +
    calSvg +
    radarOverlay +
    statBoxes +
    `<text x="36" y="236" font-size="11" font-weight="400" fill="${palette.secondary}">Less</text>` +
    legendSquares +
    `<text x="162" y="236" font-size="11" font-weight="400" fill="${palette.secondary}">More</text>` +
    `<rect x="234" y="226" width="11" height="11" rx="2.4" fill="${palette.accent}" stroke="${streakBorder}" stroke-width="1"/>` +
    `<text x="252" y="236" font-size="11" font-weight="400" fill="${palette.secondary}">Longest streak ignited day by day</text>`;

  return wrapSvg({
    width,
    height,
    title: 'Contribution Streak — radar scan and ignition pulse',
    palette,
    fontCss,
    animCss,
    defs,
    body,
  });
}

async function renderProjectsHeading(config, mode) {
  const palette = config.colors[mode];
  const width = 1280;
  const height = 74;
  const heading = 'PROJECTS';
  const sub = `${(config.projects ?? []).length} featured repositories · click any card to open`;
  const fontCss = await embedFontCss(`${heading}${sub}`);

  const sqCount = 8;
  let animCss = makeWaveKeyframes('ph', sqCount, 0, 18, 86, 95);
  for (let i = 0; i < sqCount; i += 1) {
    animCss += `.ph${i}{animation:ph${i} 11s ease-in-out infinite;}`;
  }
  animCss +=
    `@keyframes projDot{0%,50%,100%{opacity:1;}75%{opacity:0.25;}}` +
    `.proj-dot{animation:projDot 1.9s ease-in-out infinite;}`;

  let motif = '';
  for (let i = 0; i < sqCount; i += 1) {
    const shade = palette.squares[Math.min(4, Math.floor((i / (sqCount - 1)) * 4))];
    motif += `<rect class="ph${i}" x="${1120 + i * 16}" y="31" width="12" height="12" rx="2.5" fill="${shade}"/>`;
  }

  const body =
    `<rect class="proj-dot" x="36" y="31" width="12" height="12" rx="2.6" fill="${palette.accent}"/>` +
    `<text x="58" y="42" font-size="15" font-weight="700" fill="${palette.text}">${esc(heading)}</text>` +
    `<text x="162" y="42" font-size="12.5" font-weight="400" fill="${palette.secondary}">${esc(sub)}</text>` +
    motif;

  return wrapSvg({
    width,
    height,
    title: 'Projects section heading',
    palette,
    fontCss,
    animCss,
    body,
  });
}

async function renderProjectCard(config, project, index, mode) {
  const palette = config.colors[mode];
  const width = 630;
  const height = 208;
  const descLines = wrapLines(project.description, 58, 2);
  const tags = (project.tags ?? []).slice(0, 3);
  const nameSize = project.name.length > 30 ? 15 : 17;

  const usedText = [project.name, ...descLines, project.language, ...tags].join('');
  const fontCss = await embedFontCss(usedText);

  const barCount = 10;
  let animCss = makeWaveKeyframes('pb', barCount, 2 + index * 2, 20 + index * 2, 86, 95);
  for (let i = 0; i < barCount; i += 1) {
    animCss += `.pb${i}{animation:pb${i} 12s ease-out infinite;}`;
  }
  animCss +=
    `@keyframes pcFade{0%,${(2 + index * 2).toFixed(1)}%{opacity:0;transform:translateY(6px);}${(12 + index * 2).toFixed(1)}%,86%{opacity:1;transform:translateY(0);}94%,100%{opacity:0;transform:translateY(4px);}}` +
    `.pc-body{animation:pcFade 12s ease-out infinite;}`;

  let topBar = '';
  for (let i = 0; i < barCount; i += 1) {
    const shade = palette.squares[1 + (i % 4)];
    topBar += `<rect class="pb${i}" x="${452 + i * 15}" y="26" width="11" height="11" rx="2.4" fill="${shade}"/>`;
  }

  const descSvg = descLines
    .map(
      (line, idx) =>
        `<text x="28" y="${84 + idx * 24}" font-size="13.5" font-weight="400" fill="${palette.secondary}">${esc(line)}</text>`
    )
    .join('');

  let tagX = width - 28;
  const tagElems = [];
  for (let i = tags.length - 1; i >= 0; i -= 1) {
    const t = tags[i];
    const pillW = Math.max(58, t.length * 7.6 + 20);
    tagX -= pillW;
    tagElems.push(
      `<rect x="${tagX.toFixed(1)}" y="150" width="${pillW.toFixed(1)}" height="24" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>` +
        `<text x="${(tagX + pillW / 2).toFixed(1)}" y="166" text-anchor="middle" font-size="11" font-weight="700" fill="${palette.secondary}">${esc(t)}</text>`
    );
    tagX -= 8;
  }

  const langColor = LANG_DOT_COLORS[project.language] ?? palette.accent;

  const body =
    topBar +
    `<g class="pc-body">` +
    renderIconSvg('custom:repo', 28, 22, 20, palette.accent) +
    `<text x="56" y="38" font-size="${nameSize}" font-weight="700" fill="${palette.text}">${esc(project.name)}</text>` +
    descSvg +
    `<line x1="28" y1="136" x2="${width - 28}" y2="136" stroke="${palette.border}" stroke-width="1"/>` +
    `<rect x="28" y="156" width="11" height="11" rx="3" fill="${langColor}"/>` +
    `<text x="47" y="166" font-size="12.5" font-weight="700" fill="${palette.text}">${esc(project.language)}</text>` +
    tagElems.join('') +
    `</g>`;

  return wrapSvg({
    width,
    height,
    title: `Project — ${project.name}`,
    palette,
    fontCss,
    animCss,
    body,
  });
}

async function renderLinkCard(config, link, index, mode) {
  const palette = config.colors[mode];
  const width = 305;
  const height = 88;
  const handleSize = link.handle.length > 20 ? 11 : 12.5;
  const fontCss = await embedFontCss(`${link.label}${link.handle}↗`);

  // Spotlight Shimmer + Arrow Nudge + Signal LED (sequential across links 0..3)
  const s0 = 10 + index * 20;
  const sMid = s0 + 7;
  const s1 = s0 + 14;
  const defs =
    `<clipPath id="lk-clip"><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="15"/></clipPath>` +
    `<linearGradient id="shimmer-grad" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0%" stop-color="${palette.shimmer}" stop-opacity="0"/>` +
    `<stop offset="50%" stop-color="${palette.shimmer}" stop-opacity="${mode === 'dark' ? '0.24' : '0.14'}"/>` +
    `<stop offset="100%" stop-color="${palette.shimmer}" stop-opacity="0"/>` +
    `</linearGradient>`;

  const animCss =
    `@keyframes shimmerSweep{` +
    `0%,${s0}%{opacity:0;transform:translateX(-110px) skewX(-22deg);}` +
    `${(s0 + 2).toFixed(1)}%{opacity:1;}` +
    `${s1}%{opacity:1;transform:translateX(${width + 80}px) skewX(-22deg);}` +
    `${(s1 + 2).toFixed(1)}%,100%{opacity:0;transform:translateX(${width + 80}px) skewX(-22deg);}` +
    `}` +
    `.shimmer{animation:shimmerSweep 10s ease-in-out infinite;}` +
    `@keyframes arrowNudge{` +
    `0%,${s0}%,${s1}%,100%{transform:translate(0px,0px);fill:${palette.secondary};}` +
    `${sMid}%{transform:translate(3px,-3px);fill:${palette.accent};}` +
    `}` +
    `.arrow{animation:arrowNudge 10s ease-in-out infinite;}` +
    `@keyframes tileGlow{` +
    `0%,${s0}%,${s1}%,100%{stroke:${palette.border};}` +
    `${sMid}%{stroke:${palette.accent};}` +
    `}` +
    `.icon-tile{animation:tileGlow 10s ease-in-out infinite;}` +
    `@keyframes sig0{0%,100%{opacity:0.25;}20%,45%{opacity:1;}}` +
    `@keyframes sig1{0%,20%,100%{opacity:0.25;}40%,65%{opacity:1;}}` +
    `@keyframes sig2{0%,40%,100%{opacity:0.25;}60%,85%{opacity:1;}}` +
    `.sig0{animation:sig0 2.4s ease-in-out infinite;}` +
    `.sig1{animation:sig1 2.4s ease-in-out infinite;}` +
    `.sig2{animation:sig2 2.4s ease-in-out infinite;}`;

  const cornerSquares = [0, 1, 2]
    .map(
      (i) =>
        `<rect class="sig${i}" x="${254 + i * 11}" y="66" width="8" height="8" rx="1.8" fill="${palette.squares[2 + i]}"/>`
    )
    .join('');

  const body =
    `<g>` +
    `<rect class="icon-tile" x="18" y="20" width="48" height="48" rx="11" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>` +
    renderIconSvg(link.icon, 30, 32, 24, palette.accent) +
    `<text x="80" y="42" font-size="15" font-weight="700" fill="${palette.text}">${esc(link.label)}</text>` +
    `<text x="80" y="62" font-size="${handleSize}" font-weight="400" fill="${palette.secondary}">${esc(link.handle)}</text>` +
    `<text class="arrow" x="285" y="34" text-anchor="end" font-size="14" font-weight="700" fill="${palette.secondary}">↗</text>` +
    cornerSquares +
    `</g>` +
    `<g clip-path="url(#lk-clip)">` +
    `<rect class="shimmer" x="0" y="-12" width="82" height="${height + 24}" fill="url(#shimmer-grad)" opacity="0"/>` +
    `</g>`;

  return wrapSvg({
    width,
    height,
    title: `${link.label} — ${link.handle}`,
    palette,
    fontCss,
    animCss,
    defs,
    body,
  });
}

async function renderFooter(config, mode) {
  const palette = config.colors[mode];
  const width = 1280;
  const height = 116;
  const cmd = '$ git push origin main';
  const doneMsg = 'Everything up-to-date';
  const fontCss = await embedFontCss(`${cmd}${doneMsg}`);

  const totalSq = 40;
  const barX = 36;
  const barY = 62;
  const sqW = 24;
  const sqH = 20;
  const gap = 6.35;

  let animCss = '';
  for (let i = 0; i < totalSq; i += 1) {
    const t0 = 4 + (28 * i) / (totalSq - 1);
    const t1 = t0 + 2.4;
    const c0 = 86 + (6 * i) / (totalSq - 1);
    const c1 = Math.min(98, c0 + 2.4);
    animCss +=
      `@keyframes fp${i}{` +
      `0%,${t0.toFixed(2)}%{opacity:0;}` +
      `${t1.toFixed(2)}%,${c0.toFixed(2)}%{opacity:1;}` +
      `${c1.toFixed(2)}%,100%{opacity:0;}` +
      `}` +
      `.fp${i}{animation:fp${i} 11s ease-out infinite;}`;
  }
  animCss +=
    `@keyframes doneIn{0%,33%{opacity:0;transform:translateX(8px);}38%,86%{opacity:1;transform:translateX(0);}93%,100%{opacity:0;transform:translateX(6px);}}` +
    `.done{animation:doneIn 11s ease-out infinite;}` +
    `@keyframes fCur{0%,49%{opacity:1;}50%,100%{opacity:0;}}` +
    `.fcur{animation:fCur 1.1s steps(1) infinite;}` +
    `@keyframes fBeacon{0%,50%,100%{opacity:1;}75%{opacity:0.25;}}` +
    `.fbeacon{animation:fBeacon 1.6s ease-in-out infinite;}`;

  let barSvg = '';
  for (let i = 0; i < totalSq; i += 1) {
    const x = (barX + i * (sqW + gap)).toFixed(1);
    const shadeIdx = Math.min(4, 1 + Math.floor((i / (totalSq - 1)) * 3.4));
    barSvg +=
      `<rect x="${x}" y="${barY}" width="${sqW}" height="${sqH}" rx="4" fill="${palette.squares[0]}"/>` +
      `<rect class="fp${i}" x="${x}" y="${barY}" width="${sqW}" height="${sqH}" rx="4" fill="${palette.squares[shadeIdx]}"/>`;
  }

  const body =
    `<rect class="fbeacon" x="36" y="29" width="10" height="10" rx="2.2" fill="${palette.accent}"/>` +
    `<text x="54" y="39" font-size="14" font-weight="700" fill="${palette.text}">${esc(cmd)}</text>` +
    `<rect class="fcur" x="248" y="27" width="8" height="14" rx="1.5" fill="${palette.accent}"/>` +
    `<g class="done">` +
    `<rect class="fbeacon" x="1054" y="29" width="10" height="10" rx="2.2" fill="${palette.accent}"/>` +
    `<text x="1244" y="39" text-anchor="end" font-size="13.5" font-weight="700" fill="${palette.accent}">${esc(doneMsg)}</text>` +
    `</g>` +
    barSvg;

  return wrapSvg({
    width,
    height,
    title: 'Footer — git push origin main',
    palette,
    fontCss,
    animCss,
    body,
  });
}

function pictureTag(name, alt, widthAttr) {
  return [
    `<picture>`,
    `  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg" />`,
    `  <source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg" />`,
    `  <img alt="${esc(alt)}" src="profile/cards/${name}-dark.svg" width="${widthAttr}" />`,
    `</picture>`,
  ].join('\n');
}

function buildReadme(config) {
  const projects = (config.projects ?? []).slice(0, 4);
  const links = (config.links ?? []).slice(0, 4);

  const projectLink = (idx) => {
    const p = projects[idx];
    if (!p) return '';
    return `<a href="${esc(p.url)}">\n${pictureTag(`project-${idx + 1}`, `${p.name} — ${p.description}`, '49%')}\n</a>`;
  };

  const linkButtons = links
    .map(
      (l, idx) =>
        `<a href="${esc(l.url)}">\n${pictureTag(`link-${idx + 1}`, `${l.label} (${l.handle})`, '23%')}\n</a>`
    )
    .join('\n&nbsp;\n');

  return [
    `<p align="center">`,
    pictureTag('header', `${config.username} — ${config.role}`, '100%'),
    `</p>`,
    ``,
    `<p align="center">`,
    pictureTag('about', `About ${config.username} as a git log timeline`, '100%'),
    `</p>`,
    ``,
    `<p align="center">`,
    pictureTag('stack', `${config.username} technology stack`, '100%'),
    `</p>`,
    ``,
    `<p align="center">`,
    pictureTag('stats', `${config.username} GitHub statistics`, '49%'),
    `&nbsp;`,
    pictureTag('languages', `${config.username} top programming languages`, '49%'),
    `</p>`,
    ``,
    `<p align="center">`,
    pictureTag('streak', `${config.username} contribution calendar and streak`, '100%'),
    `</p>`,
    ``,
    `<p align="center">`,
    pictureTag('projects-heading', `Featured projects by ${config.username}`, '100%'),
    `</p>`,
    ``,
    `<p align="center">`,
    projectLink(0),
    `&nbsp;`,
    projectLink(1),
    `</p>`,
    ``,
    `<p align="center">`,
    projectLink(2),
    `&nbsp;`,
    projectLink(3),
    `</p>`,
    ``,
    `<p align="center">`,
    linkButtons,
    `</p>`,
    ``,
    `<p align="center">`,
    pictureTag('footer', `git push origin main — Everything up-to-date`, '100%'),
    `</p>`,
    ``,
  ].join('\n');
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const data = await loadGitHubData(config.username);
  const avatarGrid = await loadAvatarGrid(config.avatar, config.avatarCrop);

  await fs.mkdir(CARDS_DIR, { recursive: true });

  const outputs = [];
  for (const mode of ['light', 'dark']) {
    outputs.push([`header-${mode}.svg`, await renderHeader(config, avatarGrid, mode)]);
    outputs.push([`about-${mode}.svg`, await renderAbout(config, mode)]);
    outputs.push([`stack-${mode}.svg`, await renderStack(config, mode)]);
    outputs.push([`stats-${mode}.svg`, await renderStats(config, data, mode)]);
    outputs.push([`languages-${mode}.svg`, await renderLanguages(config, data, mode)]);
    outputs.push([`streak-${mode}.svg`, await renderStreak(config, data, mode)]);
    outputs.push([`projects-heading-${mode}.svg`, await renderProjectsHeading(config, mode)]);

    const projects = (config.projects ?? []).slice(0, 4);
    for (let i = 0; i < projects.length; i += 1) {
      outputs.push([`project-${i + 1}-${mode}.svg`, await renderProjectCard(config, projects[i], i, mode)]);
    }

    const links = (config.links ?? []).slice(0, 4);
    for (let i = 0; i < links.length; i += 1) {
      outputs.push([`link-${i + 1}-${mode}.svg`, await renderLinkCard(config, links[i], i, mode)]);
    }

    outputs.push([`footer-${mode}.svg`, await renderFooter(config, mode)]);
  }

  for (const [filename, content] of outputs) {
    await fs.writeFile(path.join(CARDS_DIR, filename), content, 'utf8');
  }

  const readme = buildReadme(config);
  await fs.writeFile(README_PATH, readme, 'utf8');

  console.log(
    `Rendered ${outputs.length} Obsidian SVG cards (${data.isSample ? 'sample data' : 'live GitHub data'}) and updated README.md.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
