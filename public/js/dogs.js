// Ava (springer spaniel) and Gracie (black lab), drawn from their photo. Moods: idle, happy, shock, smug.
const INK = '#17151c';

const eye = (x, y, r, iris, mood, look = 0) => {
  if (mood === 'happy') return `<path d="M${x - r} ${y + 3}q${r} ${-r * 1.5} ${r * 2} 0" fill="none" stroke="#f6e7cf" stroke-width="5" stroke-linecap="round"/>`;
  const big = mood === 'shock' ? 1.28 : 1;
  const lid = mood === 'smug' ? `<path d="M${x - r - 3} ${y - r - 3}h${r * 2 + 6}v${r + 1}q${-r - 3} 5 ${-r * 2 - 6} 0z" fill="${INK}"/>` : '';
  return `<g class="eye"><ellipse cx="${x}" cy="${y}" rx="${r * big + 2.5}" ry="${r * big + 1.5}" fill="#fff"/><circle cx="${x + look}" cy="${y}" r="${r * (mood === 'shock' ? 0.8 : 0.93)}" fill="${iris}"/><circle cx="${x + look}" cy="${y}" r="${r * 0.52}" fill="#120d10"/><circle cx="${x + look + r * 0.32}" cy="${y - r * 0.36}" r="${r * 0.25}" fill="#fff"/>${lid}</g>`;
};

const mouth = (x, y, mood, line) => ({
  happy: `<path d="M${x - 27} ${y}q27 14 54 0q-3 33-27 33t-27-33z" fill="#5b1426"/><path d="M${x - 15} ${y + 12}q15-9 30 0v22q0 15-15 15t-15-15z" fill="#f08a9b"/><path d="M${x} ${y + 12}v22" stroke="#d4637a" stroke-width="3" stroke-linecap="round"/>`,
  shock: `<ellipse cx="${x}" cy="${y + 15}" rx="12" ry="15" fill="#5b1426"/>`,
  smug: `<path d="M${x - 20} ${y + 4}q18 10 40-6" fill="none" stroke="${line}" stroke-width="4.5" stroke-linecap="round"/>`,
  idle: `<path d="M${x - 23} ${y + 1}q11 11 23 0q12 11 23 0" fill="none" stroke="${line}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`,
}[mood]);

const crown = (fill, dark, x, y, rot, w = 112) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${-w / 2} 0L${-w / 2 - 6} -46 ${-w / 4} -22 0 -58 ${w / 4} -22 ${w / 2 + 6} -46 ${w / 2} 0q${-w / 2} 14 ${-w} 0z" fill="${fill}"/><path d="M${-w / 2} 0q${w / 2} 14 ${w} 0l1.5-11q${-w / 2} 14 ${-w - 3} 0z" fill="${dark}"/><path d="M0-58L${w / 4}-22 ${w / 4 - 4} 5Q0 9 0 7z" fill="${dark}" opacity=".28"/></g>`;

const dots = list => list.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.82}"/>`).join('');

export function ava(mood = 'idle') {
  return `<svg class="dog ava ${mood}" viewBox="0 0 300 340" role="img" aria-label="Ava the springer spaniel">
  <path d="M66 340c-4-58 10-104 26-138h116c16 34 30 80 26 138z" fill="#fbf7f0"/>
  <path d="M66 340c-2-34 4-64 15-88 6 28 8 60 7 88zM234 340c2-34-4-64-15-88-6 28-8 60-7 88z" fill="${INK}"/>
  <path d="M112 262q8 14 2 30M150 268q-6 16 0 34M186 262q-8 14-1 30" fill="none" stroke="#ddd3c6" stroke-width="5" stroke-linecap="round"/>
  <g fill="#3a3640">${dots([[106, 306, 5], [122, 326, 3.5], [134, 298, 3], [170, 322, 5], [186, 304, 3.5], [198, 328, 5], [156, 332, 2.6], [104, 282, 3]])}</g>
  <g class="earL"><path d="M96 74C58 74 38 112 32 152c-4 28-20 40-14 62 4 16 18 14 20 28 3 16 20 20 30 8 8 10 24 4 28-10 10-26 16-60 16-94z" fill="#25222b"/><path d="M58 118c-8 30-14 60-24 88M76 124c-4 34-12 74-22 110M94 136c0 34-6 66-16 94" fill="none" stroke="#4b4555" stroke-width="4.5" stroke-linecap="round"/></g>
  <g class="earR"><path d="M204 74c38 0 58 38 64 78 4 28 20 40 14 62-4 16-18 14-20 28-3 16-20 20-30 8-8 10-24 4-28-10-10-26-16-60-16-94z" fill="#25222b"/><path d="M242 118c8 30 14 60 24 88M224 124c4 34 12 74 22 110M206 136c0 34 6 66 16 94" fill="none" stroke="#4b4555" stroke-width="4.5" stroke-linecap="round"/></g>
  <path d="M150 50c46 0 70 34 70 80 0 30-10 50-24 64-10 26-24 40-46 40s-36-14-46-40c-14-14-24-34-24-64 0-46 24-80 70-80z" fill="${INK}"/>
  <path d="M150 50c10 0 13 10 12 26-2 24 2 44 14 58 16 8 26 24 26 44 0 34-24 58-52 58s-52-24-52-58c0-20 10-36 26-44 12-14 16-34 14-58-1-16 2-26 12-26z" fill="#fbf7f0"/>
  <g fill="#3a3640">${dots([[112, 188, 2.6], [120, 200, 2.2], [109, 202, 1.8], [186, 186, 2.6], [180, 200, 2.2], [192, 200, 1.8], [148, 84, 2.4], [153, 104, 1.8]])}</g>
  ${eye(113, 122, 12, '#8a4d1e', mood, mood === 'smug' ? 4 : 0)}${eye(187, 122, 12, '#8a4d1e', mood, mood === 'smug' ? 4 : 0)}
  ${mouth(150, 196, mood, '#3a3640')}
  <path d="M150 184v14" stroke="#3a3640" stroke-width="4" stroke-linecap="round"/>
  <path d="M122 160c0-12 14-17 28-17s28 5 28 17c0 14-16 27-28 27s-28-13-28-27z" fill="#17151c"/><path d="M133 155q9-7 20-6" stroke="#6b6673" stroke-width="5" stroke-linecap="round" fill="none"/>
  ${crown('#ffb52e', '#e58a12', 152, 62, -5)}
</svg>`;
}

export function gracie(mood = 'idle') {
  const look = mood === 'idle' || mood === 'smug' ? -5 : 0; // the famous side-eye
  return `<svg class="dog gracie ${mood}" viewBox="0 0 300 340" role="img" aria-label="Gracie the black Labrador">
  <path d="M58 340c-2-60 20-104 48-128h88c28 24 50 68 48 128z" fill="#1d1b22"/>
  <path d="M112 262q10 40 6 78M188 262q-10 40-6 78" fill="none" stroke="#3a3743" stroke-width="6" stroke-linecap="round"/>
  <path d="M96 222q54 34 108 0l4 20q-58 36-116 0z" fill="#e2408a"/><circle cx="150" cy="262" r="16" fill="#ffcf5a"/><path d="M156 257a8 8 0 1 0 1 8h-7" fill="none" stroke="#8a5a00" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M150 48c52 0 80 34 80 78 0 26-12 44-28 56-8 34-26 54-52 54s-44-20-52-54c-16-12-28-30-28-56 0-44 28-78 80-78z" fill="#24222a"/>
  <g class="earL"><path d="M96 62C62 58 38 82 34 116c-3 26 2 48 16 60 20-10 42-40 52-76z" fill="#141218"/><path d="M52 104c-5 20-5 40 0 54" stroke="#3f3b48" stroke-width="5" stroke-linecap="round" fill="none"/></g>
  <g class="earR"><path d="M204 62c34-4 58 20 62 54 3 26-2 48-16 60-20-10-42-40-52-76z" fill="#141218"/><path d="M248 104c5 20 5 40 0 54" stroke="#3f3b48" stroke-width="5" stroke-linecap="round" fill="none"/></g>
  <path d="M150 138c30 0 46 18 46 46 0 32-20 52-46 52s-46-20-46-52c0-28 16-46 46-46z" fill="#34313c"/>
  <path d="M136 66q-6 28-2 52M164 66q6 28 2 52" stroke="#35323d" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M98 ${mood === 'shock' ? 96 : 104}q14-10 28 0M174 ${mood === 'shock' ? 96 : 100}q14-10 28 0" stroke="#4a4653" stroke-width="6" stroke-linecap="round" fill="none"/>
  ${eye(113, 126, 12, '#6b3a17', mood, look)}${eye(187, 126, 12, '#6b3a17', mood, look)}
  ${mouth(150, 200, mood, '#77717f')}
  <path d="M150 188v13" stroke="#77717f" stroke-width="4" stroke-linecap="round"/>
  <path d="M120 163c0-13 15-18 30-18s30 5 30 18c0 15-17 28-30 28s-30-13-30-28z" fill="#0c0b0f"/><path d="M132 157q9-7 21-6" stroke="#77717f" stroke-width="5" stroke-linecap="round" fill="none"/>
  ${crown('#8fd0ff', '#4c9fe0', 146, 60, 7, 116)}
</svg>`;
}
export const duo = (a = 'idle', g = 'idle') => `<div class="duo">${ava(a)}${gracie(g)}</div>`;
