// Wrapping-paper patterns, one per round, painted as a mask so they take the paper's darker shade.
const bone = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-15" y="-5" width="30" height="10"/><circle cx="-16" cy="-6" r="7"/><circle cx="-16" cy="6" r="7"/><circle cx="16" cy="-6" r="7"/><circle cx="16" cy="6" r="7"/></g>`;
const paw = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cx="0" cy="7" rx="11" ry="9"/><ellipse cx="-13" cy="-4" rx="4.5" ry="6"/><ellipse cx="-5" cy="-12" rx="4.5" ry="6.5"/><ellipse cx="5" cy="-12" rx="4.5" ry="6.5"/><ellipse cx="13" cy="-4" rx="4.5" ry="6"/></g>`;
const star = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-10L2.6-3.2 9.5-3.1 4 1.2 5.9 8 0 4-5.9 8-4 1.2-9.5-3.1-2.6-3.2z"/>`;
const note = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="-9" cy="13" rx="7" ry="5.5"/><ellipse cx="11" cy="9" rx="7" ry="5.5"/><path d="M-6 13V-13L18-17V9H14V-8L-2-5V13z"/></g>`;
const boom = (x, y, r) => `<g transform="translate(${x} ${y})" stroke="#000" stroke-width="4" stroke-linecap="round">${Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36})" d="M0-${r * .42}V-${i % 2 ? r * .75 : r}"/>`).join('')}</g>`;
const flute = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-8-20H8C10-2 6 8 0 9-6 8-10-2-8-20zM-2 8H2V20H9V24H-9V20H-2z"/></g>`;
const TILES = {
  lobby: bone(30, 32, -30) + boom(90, 30, 22) + flute(30, 90, 12) + paw(90, 90, 18),
  quiz: boom(32, 32, 26) + boom(92, 92, 26) + star(92, 32, 1.1) + star(32, 92, 1.1),
  carol: note(30, 32) + star(90, 30, 1.2) + star(30, 90, 1.2) + note(90, 92),
  porkies: '<path d="M12 34q8-16 26-12 16 4 20 12-4 12-20 14-18 2-26-14zM72 94q8-16 26-12 16 4 20 12-4 12-20 14-18 2-26-14z"/>' + star(92, 32, 1.4) + star(32, 94, 1.4),
  dj: '<path d="M0 40L40 0H80L0 80zM40 120L120 40V80L80 120z"/>',
  who: paw(32, 32, -18) + paw(92, 92, 22),
  draw: '<path d="M0 30q15-24 30 0t30 0 30 0 30 0M0 90q15-24 30 0t30 0 30 0 30 0" fill="none" stroke="#000" stroke-width="9"/>',
  final: flute(32, 32, -14) + flute(92, 92, 14) + boom(92, 32, 18) + boom(32, 92, 18),
};
export function wrap(el, kind) {
  el.dataset.paper = kind;
  // On phones the page behind the game shows when the address bar slides away, so it has to match.
  if (el === document.body) document.documentElement.dataset.paper = kind;
  const p = el.querySelector(':scope > .pattern');
  const url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">${TILES[kind] || TILES.lobby}</svg>`)}")`;
  p.style.maskImage = url; p.style.webkitMaskImage = url;
}
