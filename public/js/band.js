// The carol round: what each dog is holding, and moving it on every note.
import { ava, gracie } from './dogs.js';

const LOOK = { a: { fur: '#fbf8f3', edge: '#cfc4bb' }, g: { fur: '#1b1820', edge: '#57505f' } };
const paw = (who, x, y, from, holding = '') => {
  const { fur, edge } = LOOK[who];
  const arm = `M${from[0]} ${from[1]}Q${(from[0] + x) / 2 + (from[0] < x ? -10 : 10)} ${(from[1] + y) / 2 + 8} ${x} ${y}`;
  return `<path d="${arm}" fill="none" stroke="${edge}" stroke-width="33" stroke-linecap="round"/><path d="${arm}" fill="none" stroke="${fur}" stroke-width="28" stroke-linecap="round"/>${holding}
    <ellipse cx="${x}" cy="${y}" rx="19" ry="15.500" fill="${fur}" stroke="${edge}" stroke-width="2.500"/><path d="M${x - 6} ${y + 3}v9M${x + 6} ${y + 3}v9" stroke="${edge}" stroke-width="2.500" stroke-linecap="round"/>`;
};
const at = (cls, x, y, body) => `<g class="${cls}" style="transform-origin:${x}px ${y}px">${body}</g>`;
const bell = (x, y) => `<path d="M${x} ${y}v-26" stroke="#7a4a22" stroke-width="11" stroke-linecap="round"/><path d="M${x - 11} ${y + 4}q11-10 22 0c4 18 8 26 18 34h-58c10-8 14-16 18-34z" fill="#ffb52e"/><path d="M${x - 7} ${y + 8}c-2 14-6 21-11 27" stroke="#ffe09a" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M${x - 30} ${y + 38}h60v6h-60z" fill="#e58a12"/><circle cx="${x}" cy="${y + 49}" r="7" fill="#b86a08"/>`;

const GEAR = {
  // A wind-up box with a little bone turning on top.
  musicbox: w => `${at('spin', 142, 232, '<path d="M142 250v-14" stroke="#e58a12" stroke-width="5"/><path d="M122 222a8 8 0 1 1 6-9h28a8 8 0 1 1 6 9 8 8 0 1 1-6 9h-28a8 8 0 1 1-6-9z" fill="#fff" stroke="#cfc4bb" stroke-width="2.500"/>')}
    <rect x="84" y="250" width="116" height="80" rx="9" fill="#b52a68"/><rect x="78" y="246" width="128" height="17" rx="7" fill="#d9478a"/><path d="M94 276h96v42H94z" fill="none" stroke="#ffb52e" stroke-width="4"/><path d="M142 282l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#ffcf5a"/>
    ${at('crank', 206, 290, '<path d="M206 290h24v-22" fill="none" stroke="#ffb52e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="230" cy="264" r="10" fill="#8fd0ff"/>')}<circle cx="206" cy="290" r="8" fill="#e58a12"/>${paw(w, 82, 300, [66, 336])}`,
  bells: w => `${at('bellA', 112, 246, paw(w, 112, 240, [92, 326], bell(112, 262)))}${at('bellB', 204, 246, paw(w, 204, 240, [224, 326], bell(204, 262)))}`,
  arcade: w => `<g class="pad"><rect x="72" y="238" width="156" height="92" rx="20" fill="#20509a"/><rect x="72" y="238" width="156" height="84" rx="20" fill="#3f7fd6"/><rect x="112" y="248" width="76" height="60" rx="7" fill="#12202f"/>
    <g fill="#7fd6a4">${[0, 1, 2, 3, 4].map(i => `<rect class="px" x="${119 + i * 13}" y="${290 - [10, 26, 16, 34, 20][i]}" width="9" height="${[10, 26, 16, 34, 20][i] + 10}" rx="2"/>`).join('')}</g>
    <path d="M92 252v26M79 265h26" stroke="#12202f" stroke-width="9" stroke-linecap="round"/><circle class="btnA" cx="201" cy="272" r="8" fill="#ff6b5e"/><circle class="btnB" cx="214" cy="256" r="8" fill="#ffcf5a"/></g>${at('pawA', 88, 306, paw(w, 88, 304, [72, 338]))}${at('pawB', 212, 306, paw(w, 212, 304, [228, 338]))}`,
  kazoo: w => `${at('kazoo', 152, 206, '<g transform="rotate(24 152 206)"><path d="M146 196h26l14-6h40l16 8v18l-16 8h-40l-14-6h-26q-6-11 0-22z" fill="#ff6b5e"/><path d="M150 199h22l14-5h38" fill="none" stroke="#ffb3a8" stroke-width="4" stroke-linecap="round"/><path d="M194 191h20v-10q0-4-4-4h-12q-4 0-4 4z" fill="#ffcf5a"/><path d="M242 198v18" stroke="#b5342a" stroke-width="5"/></g>')}
    <g class="buzz" fill="none" stroke="#ffcf5a" stroke-width="6" stroke-linecap="round"><path d="M252 236q10 6 8 18M264 224q18 12 14 34"/></g>${paw(w, 186, 238, [212, 312])}`,
  dogs: () => `<path d="M150 262v78" stroke="#8f9aa3" stroke-width="7"/><path d="M118 340h64" stroke="#8f9aa3" stroke-width="9" stroke-linecap="round"/><path d="M140 262h20l-4 22h-12z" fill="#30343c"/><circle cx="150" cy="250" r="19" fill="#aab4ba"/><path d="M134 242q16 8 32 0M132 252q18 9 36 0M150 231v38M139 235q-4 15 0 30M161 235q4 15 0 30" fill="none" stroke="#75808a" stroke-width="2.500"/><path d="M132 258h36" stroke="#ffb52e" stroke-width="6" stroke-linecap="round"/>`,
  // Cheers! (It is sausage water.)
  glass: (w, x = w === 'a' ? 92 : 214) => at('glass', x, 300, `<path d="M${x} 262v42" stroke="#fff" stroke-width="5" opacity=".85"/><path d="M${x - 15} 196h30c4 34-2 66-15 68-13-2-19-34-15-68z" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-width="3"/><path d="M${x - 16} 212h32c1 26-4 48-16 50-12-2-17-24-16-50z" fill="#ffd566"/><g fill="#fff"><circle cx="${x - 5}" cy="246" r="2.500"/><circle cx="${x + 5}" cy="234" r="2.500"/><circle cx="${x - 3}" cy="222" r="2"/><circle cx="${x + 7}" cy="218" r="2"/></g>${paw(w, x, 284, [w === 'a' ? 72 : 232, 336])}`),
  // Whoever is not playing conducts.
  baton: w => at('baton', 196, 300, `<path d="M196 262L${w === 'a' ? 222 : 230} 204" stroke="#7a4a22" stroke-width="9" stroke-linecap="round"/><path d="M196 262L${w === 'a' ? 222 : 230} 204" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/><circle cx="196" cy="264" r="8" fill="#e58a12"/>${paw(w, 196, 272, [214, 330])}`),
};
const MONOCLE = '<circle cx="180" cy="119" r="24" fill="#fff" fill-opacity=".14" stroke="#ffcf5a" stroke-width="6"/><path d="M200 133q26 60 6 130" fill="none" stroke="#ffcf5a" stroke-width="3" stroke-dasharray="5 4"/>';
const PLAYER = { musicbox: 'a', arcade: 'a', bells: 'g', kazoo: 'g', dogs: 'both' };

// The pair of dogs, with instruments if `band` is set. 'all' is the band photo before the round.
export function duo(a, g, band) {
  const gm = a === 'toy' ? 'puppy' : g === 'idle' ? 'blep' : g;
  if (band === 'critic') return ava(a) + gracie(gm, MONOCLE);
  if (band === 'cheers') return ava(a, GEAR.glass('a')) + gracie(gm, GEAR.glass('g'));
  if (!band) return ava(a) + gracie(gm);
  if (band === 'all') return ava(a, GEAR.musicbox('a')) + gracie(gm, GEAR.bells('g'));
  if (band === 'dogs') return ava('sing', GEAR.dogs()) + gracie('sing', GEAR.dogs());
  return PLAYER[band] === 'a' ? ava(a, GEAR[band]('a')) + gracie(gm, GEAR.baton('g')) : ava(a, GEAR.baton('a')) + gracie(band === 'kazoo' ? 'idle' : gm, GEAR[band]('g'));
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NOTES = ['<path d="M9 22V4l12-3v17"/><ellipse cx="5.500" cy="22" rx="5" ry="4"/><ellipse cx="17.500" cy="18" rx="5" ry="4"/>', '<path d="M12 21V2q2 7 8 9"/><ellipse cx="8" cy="21" rx="5.500" ry="4.500"/>'];
const TINT = ['#ffcf5a', '#8fd0ff', '#ff9ccb', '#7fd6a4', '#fffaf0'];

// Called on every note as it sounds: `i` counts up, `secs` is its length, `high` says who sings it.
export function strike(root, band, i, secs, high) {
  const ms = Math.max(160, Math.min(520, secs * 900)), odd = i % 2;
  const singer = band === 'dogs' ? (high ? 'a' : 'g') : PLAYER[band];
  const dog = root.querySelector(singer === 'a' ? '.ava' : '.gracie');
  if (!dog) return;
  if (band === 'dogs') { dog.classList.add('open'); setTimeout(() => dog.classList.remove('open'), ms * .8); }
  if (still()) return;
  const go = (sel, frames, t = ms) => root.querySelectorAll(sel).forEach(el => el.animate(frames, { duration: t, easing: 'ease-out' }));
  if (band === 'musicbox') { go('.spin', [{ scale: odd ? '1 1' : '-1 1' }, { scale: odd ? '-1 1' : '1 1' }]); go('.crank', [{ rotate: `${i * 90}deg` }, { rotate: `${i * 90 + 90}deg` }]); }
  if (band === 'bells') go(odd ? '.bellA' : '.bellB', [{ rotate: '0deg' }, { rotate: odd ? '24deg' : '-24deg' }, { rotate: odd ? '-14deg' : '14deg' }, { rotate: '0deg' }], ms + 120);
  if (band === 'arcade') { go(odd ? '.pawA' : '.pawB', [{ translate: '0 -9px' }, { translate: '0 0' }]); go('.pad', [{ translate: '0 3px' }, { translate: '0 0' }]); root.querySelectorAll('.px').forEach((p, n) => { p.style.opacity = (i * 7 + n * 3) % 5 < 3 ? 1 : .25; }); }
  if (band === 'kazoo') { go('.kazoo', [{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '4deg' }, { rotate: '-3deg' }, { rotate: '0deg' }]); go('.buzz', [{ opacity: 1 }, { opacity: 1 }, { opacity: 0 }]); }
  go('.baton', [{ rotate: odd ? '-16deg' : '16deg' }, { rotate: odd ? '16deg' : '-16deg' }, { rotate: '0deg' }], ms + 80);
  const n = document.createElement('div');
  n.className = 'nt'; n.setAttribute('aria-hidden', 'true');
  n.style.cssText = `left:${(singer === 'a' ? 20 : 250) + (i * 37) % 60}px;--c:${TINT[i % 5]};--x:${(singer === 'a' ? -1 : 1) * (14 + (i * 13) % 26)}px;--r:${odd ? 16 : -16}deg`;
  n.innerHTML = `<svg viewBox="-1 -1 26 29">${NOTES[i % 2]}</svg>`;
  root.append(n); setTimeout(() => n.remove(), 1300);
}
