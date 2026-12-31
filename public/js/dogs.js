// Ava (springer spaniel) and Gracie (black Lab), drawn from their photos. Moods: idle, happy, shock, smug, toy (Ava and her dummy) and blep (Gracie's tongue, which is always slightly out) and puppy (Gracie's puppy grin, for when Ava's dummy comes out).
const mirror = g => `<g transform="translate(300 0) scale(-1 1)">${g}</g>`;
const strokes = (list, colour, w, extra = '') => `<g fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" ${extra}>${list.map(d => `<path d="${d}"/>`).join('')}</g>`;

// Dark-rimmed, soft brown eyes. Whites only show when they're shocked, or giving you the side-eye.
const eye = (x, y, r, iris, deep, mood, lid, look = 0) => {
  if (mood === 'happy') return `<path d="M${x - r - 2} ${y + 4}q${r + 2} ${-r * 1.5} ${r * 2 + 4} 0" fill="none" stroke="#e9dccb" stroke-width="4.500" stroke-linecap="round"/>`;
  const wide = mood === 'shock';
  const R = wide ? r * 1.22 : r;
  return `<g class="eye"><ellipse cx="${x}" cy="${y}" rx="${R + 4}" ry="${R + 2.5}" fill="#0a080c"/>${wide || look ? `<ellipse cx="${x}" cy="${y}" rx="${R + 1.5}" ry="${R}" fill="#f7f1ea"/>` : ''}
    <circle cx="${x + look}" cy="${y}" r="${wide ? r * .86 : r}" fill="${deep}"/><circle cx="${x + look}" cy="${y + 1.5}" r="${(wide ? r * .86 : r) * .78}" fill="${iris}"/><circle cx="${x + look}" cy="${y}" r="${r * .46}" fill="#0a080c"/>
    <circle cx="${x + look + r * .28}" cy="${y - r * .42}" r="${r * .27}" fill="#fff"/><circle cx="${x + look - r * .36}" cy="${y + r * .38}" r="${r * .12}" fill="#fff" opacity=".7"/>
    ${mood === 'smug' ? `<path d="M${x - R - 5} ${y}a${R + 5} ${R + 4} 0 0 1 ${R * 2 + 10} 0q${-R - 5} 5 ${-R * 2 - 10} 0z" fill="${lid}"/><path d="M${x - R - 4} ${y - 1}q${R + 4} 5 ${R * 2 + 8} 0" fill="none" stroke="#0a080c" stroke-width="3"/>` : ''}</g>`;
};

const nose = (x, y, s, top) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-25-8C-25-19-12-22 0-22S25-19 25-8C25 4 16 9 9 15 5 19-5 19-9 15-16 9-25 4-25-8z" fill="#0d0b10"/><path d="M-20-10C-18-17-9-19 0-19s18 2 20 9C12-14-12-14-20-10z" fill="${top}"/><path d="M-19-2c2-6 11-6 12 0 0 5-4 7-7 6-4 0-6-3-5-6zM19-2c-2-6-11-6-12 0 0 5 4 7 7 6 4 0 6-3 5-6z" fill="#000"/><path d="M0 2v14" stroke="#2f2b35" stroke-width="2.500"/></g>`;

// Resting face is a proper gundog's: jowls down, slightly noble. Happy is the full tongue.
const mouth = (x, y, mood, line, w = 30) => {
  if (mood === 'happy') return `<path d="M${x - w} ${y - 3}q${w * .6} 13 ${w} 3q${w * .4} 10 ${w} -3q-1 ${w * .98}${-w} ${w * .98}T${x - w} ${y - 3}z" fill="#3a0d18"/><path d="M${x - w + 6} ${y + 5}l4 9 5-6zM${x + w - 6} ${y + 5}l-4 9-5-6z" fill="#fffaf0"/><path d="M${x - 15} ${y + 13}q15-9 30 0c3 15 4 27 1 38-3 13-29 13-32 0-3-11-2-23 1-38z" fill="#ee8794"/><path d="M${x} ${y + 14}q2 16 0 30" stroke="#d0606f" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (mood === 'shock') return `<path d="M${x} ${y - 6}v6" stroke="${line}" stroke-width="3.500"/><ellipse cx="${x}" cy="${y + 13}" rx="11" ry="13" fill="#3a0d18"/>`;
  if (mood === 'smug') return `<path d="M${x} ${y - 6}v7q-13 9-${w - 6} 6M${x} ${y + 1}q15 9 ${w} -7" fill="none" stroke="${line}" stroke-width="3.500" stroke-linecap="round"/>`;
  return `<path d="M${x} ${y - 6}v6q-6 11-18 10-7-1-11-6M${x} ${y}q6 11 18 10 7-1 11-6" fill="none" stroke="${line}" stroke-width="3.500" stroke-linecap="round"/>`;
};

// Singing: shut between notes, wide open on them (the .open class).
const singing = (x, y, line, w) => `<g class="shut">${mouth(x, y, 'idle', line, w)}</g><g class="wide"><path d="M${x - 24} ${y}q24 9 48 0c3 24-7 38-24 38s-27-14-24-38z" fill="#3a0d18"/><path d="M${x - 15} ${y + 26}q15-15 30 0-5 12-15 12t-15-12z" fill="#ee8794"/></g>`;

// The orange training dummy.
const dummy = `<g transform="translate(144 218) rotate(-11) scale(.94 .9)"><path d="M88-13l24 1q12 3 12 11t-12 11l-24 1z" fill="#ff9a1f"/><rect x="-106" y="-21" width="200" height="42" rx="15" fill="#ff8a12"/><path d="M-94-16h176q8 0 10 8H-104q2-8 10-8z" fill="#ffb04a"/><g fill="#ffbd66">${Array.from({ length: 24 }, (_, i) => `<circle cx="${-88 + (i % 8) * 23 + (Math.floor(i / 8) % 2) * 11}" cy="${-8 + Math.floor(i / 8) * 11}" r="3"/>`).join('')}</g></g>`;

// Party hats: a striped cone with a pom-pom.
const crown = (fill, dark, x, y, rot, w) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${-w * .36} 4L0-76 ${w * .36} 4Q0 18 ${-w * .36} 4z" fill="${fill}"/><path d="M${-w * .245}-22Q0-10 ${w * .245}-22L${w * .165}-40Q0-32 ${-w * .165}-40zM${-w * .09}-56Q0-52 ${w * .09}-56L0-76z" fill="${dark}"/><path d="M0-76L${w * .36} 4Q18 12 8 11z" fill="#000" opacity=".12"/><circle cy="-77" r="11" fill="#fff7e8"/><circle cx="-3" cy="-80" r="4" fill="#fff"/></g>`;

// Little brushed flecks, like the ticking on a springer's coat: [x, y, size, angle]
const flecks = list => `<g fill="#2b2831">${list.map(([x, y, r, a = 20]) => `<ellipse cx="${x}" cy="${y}" rx="${r * .62}" ry="${r}" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`;

// Ava's curls: each lock is a wavy line from the top of the ear, flicking up at the end.
const lock = ([x0, y0, x1, y1, amp, waves, flick]) => {
  const pts = Array.from({ length: waves * 10 + 1 }, (_, i) => {
    const t = i / (waves * 10), a = Math.sin(t * waves * Math.PI * 2) * amp * Math.min(1, t * 2.2);
    return [x0 + (x1 - x0) * t ** .75 + a, y0 + (y1 - y0) * t];
  });
  return `M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}q${flick * .1} 13 ${flick * .65} 11t${flick * .45}-11`;
};
const LOCKS = [[84, 86, 36, 200, 5, 2, -10], [88, 88, 46, 228, 6, 2, -12], [92, 90, 60, 246, 6, 2, -12], [96, 94, 76, 252, 6, 2, 12], [99, 100, 90, 238, 5, 2, 5]];
const avaEar = `<path d="M104 76C78 74 58 96 48 132 38 164 34 192 44 222 52 244 88 246 96 222 106 188 106 140 104 76z" fill="#1a171f"/>
  ${strokes(LOCKS.map(lock), '#1a171f', 16, 'stroke-linejoin="round"')}
  ${strokes(LOCKS.map(lock), '#443e4d', 3.4, 'stroke-linejoin="round"')}`;

export function ava(mood = 'idle', gear = '') {
  const m = mood === 'toy' || mood === 'sing' ? 'idle' : mood;
  return `<svg class="dog ava ${m}" viewBox="0 0 300 340" role="img" aria-label="Ava the springer spaniel">
  <path d="M106 190h88c4 34 20 50 32 72 12 22 18 48 18 78H56c0-30 6-56 18-78 12-22 28-38 32-72z" fill="#fbf8f3"/>
  <path d="M56 340c0-22 3-41 9-58 9 14 12 36 10 58z" fill="#1a171f"/>
  ${strokes(['M132 222c-5 24-20 34-24 58', 'M144 230c-1 26-12 40-14 62', 'M158 230c2 26 10 38 13 60', 'M170 222c6 24 18 34 23 56', 'M150 250c2 22-3 34-1 56', 'M118 226c-6 18-18 28-24 46', 'M184 226c6 18 16 26 22 44', 'M112 300c4 12 3 22 1 34', 'M190 300c-4 12-3 22-1 34'], '#ddd3cb', 3.5)}
  ${flecks([[100, 306, 5, 30], [112, 322, 6, 15], [92, 326, 4, 35], [124, 308, 3.5, 10], [206, 300, 5, -30], [194, 318, 6, -15], [214, 322, 5, -35], [180, 306, 3.5, -8], [222, 300, 4, -40], [150, 322, 4, 0], [138, 332, 3, 12], [166, 330, 4, -10], [206, 336, 4, -20], [104, 336, 4, 20], [86, 300, 3.5, 40], [214, 282, 3.5, -30]])}
  <path d="M150 48c42 0 68 24 70 62 1 30-6 50-14 66-6 22-16 40-32 46h-48c-16-6-26-24-32-46-8-16-15-36-14-66 2-38 28-62 70-62z" fill="#141118"/>
  ${strokes(['M101 102q9-10 22-6', 'M199 102q-9-10-22-6'], '#3c3645', 6)}
  ${strokes(['M134 58c-5 14-6 24-5 38', 'M166 58c5 14 6 24 5 38'], '#3a3442', 3)}
  <g transform="translate(150 0) scale(.88 1) translate(-150 0)"><path d="M145 49c4-1 7-1 10 0 3 14 0 30 2 48 3 19 13 27 22 38 10 12 14 30 14 48 0 24-15 42-43 42s-43-18-43-42c0-18 4-36 14-48 9-11 19-19 22-38 2-18-1-34 2-48z" fill="#fbf8f3"/>
  <path d="M116 148c-7 12-9 24-8 38 6 5 10 6 14 6-6-14-8-28-6-44zM184 148c7 12 9 24 8 38-6 5-10 6-14 6 6-14 8-28 6-44z" fill="#f2d4cc" opacity=".75"/>
  <path d="M120 206q30 20 60 0-6 19-30 19t-30-19z" fill="#cfc6c4"/>
  ${flecks([[181, 164, 5.5, -15], [187, 178, 4, 10], [174, 146, 3.2, 40], [136, 132, 3, 0], [166, 134, 3.4, 30], [150, 122, 2.6, 0], [118, 166, 3, 10], [115, 180, 2.4, 0], [122, 190, 2.2, 0], [180, 194, 2.6, 0], [152, 88, 2.4, 0], [128, 146, 2.4, 30], [174, 186, 2, 0], [128, 182, 2, 0]])}</g>
  <g transform="translate(-15 2)"><g class="earL">${avaEar}</g></g>${mirror(`<g transform="translate(-15 2)"><g class="earR2">${avaEar}</g></g>`)}
  ${eye(113, 121, 11, '#6e3a1a', '#371a0b', m, '#141118', m === 'smug' ? 3 : 0)}${eye(187, 121, 11, '#6e3a1a', '#371a0b', m, '#141118', m === 'smug' ? 3 : 0)}
  ${mood === 'toy' ? `<path d="M116 200q34 26 68 0 2 38-34 40-36-2-34-40z" fill="#3a0d18"/><path d="M122 222q28 22 56 0-3 24-28 25-25-1-28-25z" fill="#e4dcd8"/>${dummy}
  <path d="M113 170c-2 14-1 25 5 31 9 8 24 7 32-1 8 8 23 9 32 1 6-6 7-17 5-31-4-12-9-18-14-22h-46c-5 4-10 10-14 22z" fill="#fbf8f3"/><path d="M118 201c9 8 24 7 32-1 8 8 23 9 32 1M150 184v16" fill="none" stroke="#4a4450" stroke-width="3" stroke-linecap="round"/>
  ${flecks([[178, 166, 5, -15], [181, 180, 3.6, 10], [122, 168, 3, 10], [120, 182, 2.4, 0], [128, 191, 2.2, 0], [173, 191, 2.6, 0], [136, 194, 2, 0], [163, 195, 2, 0]])}` : mood === 'sing' ? singing(150, 194, '#4a4450') : mouth(150, 194, m, '#4a4450')}
  ${nose(150, 164, 1.08, '#4a4652')}
  ${strokes(['M112 184l-34 4', 'M113 191l-31 12', 'M188 184l34 4', 'M187 191l31 12'], '#fff', 1.3, 'opacity=".75"')}
  ${crown('#ff6b8a', '#ffcf5a', 151, 60, -4, 96)}
  ${gear}
</svg>`;
}

const gracieEar = `<path d="M106 80C84 80 69 100 62 128c-7 28-9 54-4 74 2 10 9 13 16 6 14-14 26-34 33-60z" fill="#0e0c12"/>
  <path d="M66 172c8-8 18-12 27-13-4 16-11 30-20 40-6-8-8-17-7-27z" fill="#2b2630"/>${strokes(['M66 172c8-8 18-12 27-13'], '#5a5262', 3)}${strokes(['M84 96c-10 14-14 30-17 48'], '#48414f', 5)}`;

// From her puppy photo: big shiny eyes looking up, tongue resting in an open grin, red collar with a grey clip.
const pupEye = (x, y) => `<g class="eye"><ellipse cx="${x}" cy="${y}" rx="18" ry="17" fill="#0a080c"/><ellipse cx="${x}" cy="${y}" rx="15.5" ry="14.500" fill="#f7f1ea"/><circle cx="${x - 2.5}" cy="${y - 1}" r="13.5" fill="#4a2411"/><circle cx="${x - 2.5}" cy="${y + 1}" r="10.500" fill="#8a4a20"/><circle cx="${x - 2.5}" cy="${y - 1}" r="7.500" fill="#0a080c"/><circle cx="${x + 1.5}" cy="${y - 6}" r="4.500" fill="#fff"/><circle cx="${x - 7.5}" cy="${y + 5}" r="2" fill="#cfe4ff"/></g>`;
const grin = `<path d="M150 172v10" stroke="#7d7686" stroke-width="3.5" stroke-linecap="round"/><path d="M112 183q18 7 38-1 22 9 42-8c1 24-16 46-41 46-22 0-37-14-39-37z" fill="#3a0d18"/><path d="M119 188l4 8 5-7zM184 182l-3 9-6-6z" fill="#fffaf0"/><path d="M124 203c6-11 19-13 27-9 9-5 21-4 26 4-4 13-14 19-26 19-13 0-23-5-27-14z" fill="#ee8794"/><path d="M151 197q2 8 0 15" stroke="#d0606f" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M112 183q18 7 38-1 22 9 42-8" fill="none" stroke="#7d7686" stroke-width="3.500" stroke-linecap="round"/>`;
const collar = `<path d="M99 226q51 36 102 0l5 19q-56 38-112 0z" fill="#ef3b32"/><path d="M95 240q55 37 110 0l1 5q-56 38-112 0z" fill="#b81f1a"/><g transform="rotate(3 150 253)"><rect x="126" y="242" width="50" height="22" rx="6" fill="#aab4ba"/><path d="M126 256h50v2q0 6-6 6h-38q-6 0-6-6z" fill="#7f8b93"/><ellipse cx="151" cy="253" rx="11" ry="5.500" fill="#1f5fc4"/></g><circle cx="113" cy="262" r="8" fill="none" stroke="#c9ced2" stroke-width="3.500"/>`;

export function gracie(mood = 'blep', gear = '') {
  const pup = mood === 'puppy';
  const m = mood === 'blep' || mood === 'sing' || pup ? 'idle' : mood;
  const look = m === 'idle' || m === 'smug' ? -3.5 : 0; // the famous side-eye
  return `<svg class="dog gracie ${m}" viewBox="0 0 300 340" role="img" aria-label="Gracie the black Labrador">
  <path d="M108 186h84c-2 32 10 48 24 66 18 22 26 52 26 88H58c0-36 8-66 26-88 14-18 26-34 24-66z" fill="#17141b"/>
  <path d="M82 262c-8 22-10 48-8 78h20c-6-28-6-54 4-80-4-6-12-6-16 2zM218 262c8 22 10 48 8 78h-20c6-28 6-54-4-80 4-6 12-6 16 2z" fill="#3b3742" opacity=".75"/>
  ${strokes(['M122 232c10 14 18 20 28 22 10-2 18-8 28-22', 'M150 262c-2 26-2 50 0 78', 'M126 268c-4 24-4 46-2 72', 'M174 268c4 24 4 46 2 72'], '#37323e', 5)}
  ${pup ? collar : ''}
  <g transform="rotate(${pup ? -11 : -5} 150 ${pup ? 215 : 200})">
  <path d="M150 44c38 0 62 20 66 56 2 24-4 42-15 58-6 24-8 42-18 55-8 10-19 14-33 14s-25-4-33-14c-10-13-12-31-18-55-11-16-17-34-15-58 4-36 28-56 66-56z" fill="#1b1820"/>
  <path d="M150 50c-7 22-7 44-3 66h6c4-22 4-44-3-66z" fill="#0f0d12"/>
  <path d="M112 66c10-8 20-11 28-11" fill="none" stroke="#454050" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="121" cy="${m === 'shock' ? 94 : 101}" rx="11" ry="5.500" fill="#3d3846" transform="rotate(-20 121 101)"/><ellipse cx="179" cy="${m === 'shock' ? 94 : pup ? 95 : 101}" rx="11" ry="5.500" fill="#3d3846" transform="rotate(20 179 101)"/>
  <g${pup ? ' transform="translate(150 152) scale(.98 .92) translate(-150 -160)"' : ''}><path d="M150 122c20 0 30 14 34 34 3 16 4 30-1 44-5 15-17 22-33 22s-28-7-33-22c-5-14-4-28-1-44 4-20 14-34 34-34z" fill="#29252f"/>
  <path d="M133 134q17-9 34 0" fill="none" stroke="#5b5464" stroke-width="5" stroke-linecap="round"/>
  <path d="M126 208q24 15 48 0-5 15-24 15t-24-15z" fill="#3c3743"/></g>
  <g transform="translate(-14 0)${pup ? ' rotate(10 104 84)' : ''}"><g class="earL">${gracieEar}</g></g>${mirror(`<g transform="translate(-14 0)${pup ? ' rotate(24 104 84)' : ''}"><g class="earR2">${gracieEar}</g></g>`)}
  ${pup ? pupEye(114, 121) + pupEye(186, 121) : eye(115, 122, 11.5, '#b8652b', '#5c2a10', m, '#1b1820', look) + eye(185, 122, 11.5, '#b8652b', '#5c2a10', m, '#1b1820', look)}
  ${nose(150, pup ? 157 : 166, pup ? 1.02 : 1.12, '#575160')}
  ${mood === 'blep' ? '<path d="M142 206.500q4-1.500 8-6.500 4 5 9 6.500c2 6 2 11 0 16-3 7-15 7-18 0-1-5-1-10 1-16z" fill="#ee8794"/><path d="M152 205q1 6 0 11" fill="none" stroke="#d0606f" stroke-width="2.500" stroke-linecap="round"/>' : ''}${pup ? `<g transform="translate(148 180) scale(.88) translate(-150 -180)">${grin}</g>` : mood === 'sing' ? singing(150, 197, '#7d7686', 28) : mouth(150, 197, m, '#7d7686', 28)}
  ${strokes(['M118 188l-32 6', 'M120 195l-28 14', 'M182 188l32 6', 'M180 195l28 14'], '#8d8697', 1.2, 'opacity=".7"')}
  ${crown('#8fd0ff', '#fff7e8', 148, 57, 5, 92)}
  </g>
  ${gear}
</svg>`;
}
