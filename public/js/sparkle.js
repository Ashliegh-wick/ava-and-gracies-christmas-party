// The jazzy bits: fairy lights, confetti, star bursts, and the dogs running through between rounds.
const COLOURS = ['#ffcf5a', '#ff6b5e', '#7fd6a4', '#8fd0ff', '#ff9ccb'];

export function lights() {
  const bulbs = Array.from({ length: 21 }, (_, i) => {
    const x = 20 + i * 62, dip = Math.sin((i % 5) / 4 * Math.PI) * 13;
    return `<g class="bulb b${i % 5}" transform="translate(${x} ${4 + dip})"><rect x="-4" y="-2" width="8" height="7" rx="2" fill="#20301f"/><path d="M-6 5h12c3 9-2 17-6 19-4-2-9-10-6-19z" fill="${COLOURS[i % 5]}"/><ellipse class="glow" cx="0" cy="13" rx="17" ry="17" fill="${COLOURS[i % 5]}"/></g>`;
  }).join('');
  const wire = Array.from({ length: 6 }, (_, i) => `q124 34 248 0`).join('');
  return `<svg class="lights" viewBox="0 0 1280 44" aria-hidden="true"><path d="M20 2${wire}" fill="none" stroke="#20301f" stroke-width="3"/>${bulbs}</svg>`;
}

// Confetti coming down, champagne bubbles going up.
export const snow = (n = 40) => `<div class="snow" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i % 3 ? '' : 'bub'}" style="left:${(i * 37.7) % 100}%;--s:${7 + (i * 7) % 9}px;--c:${COLOURS[i % 5]};--d:${(i % 2 ? 1 : -1) * (20 + (i * 13) % 50)}px;animation-duration:${8 + (i * 5) % 9}s;animation-delay:-${(i * 3.1) % 15}s"></i>`).join('')}</div>`;

// A burst of stars from the middle of `el`, inside `root`.
export function burst(root, el, n = 18, reach = 190) {
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = el.getBoundingClientRect(), b = root.getBoundingClientRect(), k = b.width / root.offsetWidth || 1;
  const box = document.createElement('div');
  box.className = 'burst';
  box.setAttribute('aria-hidden', 'true');
  box.style.left = `${(a.left - b.left + a.width / 2) / k}px`;
  box.style.top = `${(a.top - b.top + a.height / 2) / k}px`;
  box.innerHTML = Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2, r = reach * (0.65 + (i % 3) * 0.2);
    return `<svg viewBox="-11 -11 22 22" style="--x:${Math.round(Math.cos(t) * r * 1.5)}px;--y:${Math.round(Math.sin(t) * r)}px;--r:${(i % 2 ? 1 : -1) * 220}deg;animation-delay:${(i % 4) * 0.04}s"><path d="M0-10L2.6-3.2 9.5-3.1 4 1.2 5.9 8 0 4-5.9 8-4 1.2-9.5-3.1-2.6-3.2z" fill="${COLOURS[i % 5]}"/></svg>`;
  }).join('');
  root.append(box);
  setTimeout(() => box.remove(), 1500);
}

// ---------- Ava and Gracie at full gallop, side on ----------
const leg = (cls, x, y, len, fill, paw, spots = '') => `<g class="leg ${cls}" style="transform-origin:${x}px ${y}px"><path d="M${x - 9} ${y - 8}h19l-3 ${len * 0.55}-1 ${len * 0.45}h-12l1-${len * 0.45}z" fill="${fill}"/><path d="M${x - 10} ${y + len - 12}h15q9 1 9 10h-24z" fill="${paw}"/>${spots}</g>`;
const fleck = list => `<g fill="#2b2831">${list.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.2}" ry="${r}"/>`).join('')}</g>`;

const runAva = `<svg class="runner run-ava" viewBox="0 0 320 200" aria-hidden="true">
  <g class="tail" style="transform-origin:62px 82px"><path d="M66 74C44 66 26 48 10 50c4 6 4 10 0 14 8 2 8 8 4 14 12 0 30 14 50 14z" fill="#fbf8f3"/></g>
  ${leg('far1', 92, 112, 62, '#d9d1ca', '#cfc6be')}${leg('far2', 190, 114, 60, '#d9d1ca', '#cfc6be')}
  <path d="M58 84c4-20 30-28 62-26 30 2 60-6 84-2 20 4 26 26 20 46-6 22-30 30-54 26-24-2-44 10-72 8-28-4-46-26-40-52z" fill="#fbf8f3"/>
  <path d="M84 60c22-6 50-3 66-2 4 16-6 32-28 34-24 2-42-12-38-32z" fill="#1a171f"/>
  ${fleck([[166, 84, 3], [182, 100, 4], [160, 112, 3], [140, 112, 3.4], [116, 118, 3], [92, 112, 3], [176, 118, 2.6], [200, 112, 3]])}
  ${leg('near1', 84, 114, 64, '#fbf8f3', '#fbf8f3', fleck([[84, 132, 3], [88, 146, 2.6], [81, 156, 2.4]]))}${leg('near2', 204, 116, 62, '#fbf8f3', '#fbf8f3', fleck([[204, 134, 3], [208, 148, 2.6], [201, 158, 2.4]]))}
  <g class="head" style="transform-origin:214px 76px"><path d="M196 74c6-30 30-46 54-42 20 4 30 18 32 32l-12 26c-16 14-50 14-66 8z" fill="#141118"/>
    <path d="M250 32c12 2 18 12 22 24 14 2 32 6 34 16 0 12-12 20-28 20-12 0-20-6-22-16-2-14-2-30-6-44z" fill="#fbf8f3"/>${fleck([[278, 68, 2], [286, 74, 2], [270, 78, 2.2], [280, 84, 1.8]])}
    <ellipse cx="303" cy="66" rx="8" ry="7" fill="#0d0b10"/><circle cx="256" cy="54" r="7" fill="#0a080c"/><circle cx="256.500" cy="54" r="5" fill="#6e3a1a"/><circle cx="258" cy="52" r="2" fill="#fff"/>
    <g transform="translate(288 92) rotate(-8)"><rect x="-26" y="-9" width="62" height="19" rx="8" fill="#ff8a12"/><rect x="34" y="-4" width="12" height="9" rx="4" fill="#ff9a1f"/><path d="M-20-6h50" stroke="#ffb04a" stroke-width="4" stroke-linecap="round"/></g><path d="M262 84c8 8 26 9 38 1l-2-8h-34z" fill="#fbf8f3"/>
    <g class="flap" style="transform-origin:228px 48px"><path d="M236 42c-16-2-32 8-42 22-8 10-22 10-26 18 8 0 10 4 8 10 8-2 12 0 12 8 8-6 14-4 18 2 14-10 32-30 38-48z" fill="#1a171f"/><path d="M226 54c-12 4-18 16-30 24M222 68c-8 6-12 14-22 20" fill="none" stroke="#443e4d" stroke-width="3.500" stroke-linecap="round"/></g>
    <path d="M230 36l16-44 18 41q-17-6-34 3z" fill="#ff6b8a"/><path d="M237 17l5-13 8 0 6 11q-10-3-19 2z" fill="#ffcf5a"/><circle cx="246" cy="-8" r="6" fill="#fff7e8"/></g></svg>`;

const runGracie = `<svg class="runner run-gracie" viewBox="0 0 320 200" aria-hidden="true">
  <g class="tail" style="transform-origin:58px 78px"><path d="M64 70C40 64 22 40 6 38c-4 6 0 12 6 18 14 14 30 32 52 34z" fill="#1b1820"/></g>
  ${leg('far1', 88, 112, 66, '#0c0a0f', '#0c0a0f')}${leg('far2', 196, 112, 66, '#0c0a0f', '#0c0a0f')}
  <path d="M54 82c4-22 32-30 64-26 32 2 60-8 86-2 22 4 28 26 22 46-6 20-28 26-50 22-26-2-48 8-74 6-30-2-54-20-48-46z" fill="#1b1820"/><path d="M92 66c30-6 66-4 94-6" fill="none" stroke="#48414f" stroke-width="7" stroke-linecap="round"/>
  ${leg('near1', 80, 112, 68, '#1b1820', '#26222c')}${leg('near2', 206, 112, 68, '#1b1820', '#26222c')}
  <g class="head" style="transform-origin:214px 72px"><path d="M198 74c2-28 26-48 52-44 18 2 28 14 34 28 16 2 30 8 30 18-2 12-16 18-32 18-14 2-26 2-38-2-14 2-34 0-46-18z" fill="#1b1820"/>
    <path d="M272 90c2 10 0 22 8 28 8 2 12-6 12-14l-2-16z" fill="#ee8794"/><path d="M262 88c14 6 32 5 46-2" fill="none" stroke="#7d7686" stroke-width="3.500" stroke-linecap="round"/><path d="M212 82q16 16 38 12" fill="none" stroke="#ef3b32" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="311" cy="68" rx="9" ry="7.500" fill="#050407"/><circle cx="262" cy="52" r="7.500" fill="#0a080c"/><circle cx="262.500" cy="52" r="5.500" fill="#b8652b"/><circle cx="263" cy="52" r="2.500" fill="#0a080c"/><circle cx="264.500" cy="50" r="1.800" fill="#fff"/>
    <g class="flap" style="transform-origin:236px 42px"><path d="M244 36c-18-2-34 6-44 20-6 10-16 14-18 24 14 6 36-2 48-14 8-8 14-18 14-30z" fill="#0e0c12"/><path d="M230 48c-12 4-20 12-28 22" fill="none" stroke="#48414f" stroke-width="4" stroke-linecap="round"/></g>
    <path d="M235 32l16-44 18 41q-17-6-34 3z" fill="#8fd0ff"/><path d="M242 13l5-13 8 0 6 11q-10-3-19 2z" fill="#fff7e8"/><circle cx="251" cy="-12" r="6" fill="#ffcf5a"/></g></svg>`;

export const dash = () => `<div class="dash" aria-hidden="true">${runAva}${runGracie}</div>`;

const squirrel = `<svg class="runner run-squirrel" viewBox="0 0 170 130" aria-hidden="true">
  <path d="M62 92C30 96 8 74 14 44 18 20 46 8 60 26c8 12-4 20-10 16 2 14 14 22 26 34z" fill="#c4561d"/><path d="M56 84C36 82 24 64 28 46c4-12 14-14 20-10" fill="none" stroke="#e88545" stroke-width="7" stroke-linecap="round"/>
  <path d="M58 92c4-22 26-30 46-26 12 2 18 12 14 24-4 14-20 18-36 16-14 0-26-4-24-14z" fill="#d8692a"/><path d="M86 104c12 2 26 0 30-12-8 2-20 2-30 12z" fill="#fbe6cf"/>
  <g class="leg near2" style="transform-origin:78px 98px"><path d="M72 94h14l-4 20h12v7H68z" fill="#b34c16"/></g><g class="leg near1" style="transform-origin:108px 96px"><path d="M102 92h12l4 20h10v7h-18z" fill="#b34c16"/></g>
  <path d="M112 62l4-20 12 14z" fill="#c4561d"/><ellipse cx="128" cy="68" rx="21" ry="17" fill="#d8692a"/><path d="M136 80c6 0 12-4 13-9-6 0-12 2-13 9z" fill="#fbe6cf"/><circle cx="132" cy="63" r="4.500" fill="#1a0d06"/><circle cx="133.500" cy="61.500" r="1.500" fill="#fff"/><circle cx="149" cy="68" r="3" fill="#1a0d06"/>
  <path d="M140 84c0-8 16-8 16 0z" fill="#6b4019"/><path d="M141 84h14c0 10-5 14-7 15-2-1-7-5-7-15z" fill="#b9813f"/>
</svg>`;
export const chase = () => `<div class="dash chase" aria-hidden="true">${squirrel}${runAva}</div>`;
