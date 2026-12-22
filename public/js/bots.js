// Pretend players, for rehearsing on your own. They run inside the TV page and join like any other phone. Rehearsals only.
import { connect } from './common.js';

const SECRETS = { David: ['stealing roast potatoes', 'one single sock', 'falling asleep before pudding'], Michelle: ['barking at the postman', 'a book about dusting', 'talking through the film'], Matthew: ['digging up the lawn', 'an ironing board', 'eating all the good chocolates'], Ashliegh: ['chewing the remote', 'a used candle', 'making everyone play a quiz'] };
// [colour, brush, points] for each practice word
const PICTURES = {
  tree: [[3, 2, [[500, 90], [330, 330], [420, 330], [250, 560], [750, 560], [580, 330], [670, 330], [500, 90]]], [9, 2, [[460, 560], [460, 680], [540, 680], [540, 560]]], [6, 2, [[420, 420], [425, 425]]], [6, 2, [[570, 470], [575, 475]]]],
  star: [[7, 2, [[500, 90], [590, 310], [820, 330], [640, 480], [700, 700], [500, 580], [300, 700], [360, 480], [180, 330], [410, 310], [500, 90]]]],
  hat: [[6, 2, [[250, 560], [330, 250], [640, 130], [780, 330]]], [6, 2, [[640, 130], [700, 560]]], [10, 2, [[200, 580], [760, 580], [760, 660], [200, 660], [200, 580]]]],
  dog: [[0, 2, [[260, 330], [620, 330], [620, 520], [260, 520], [260, 330]]], [0, 2, [[620, 340], [660, 200], [830, 230], [820, 320], [640, 380]]], [0, 2, [[300, 520], [300, 660]]], [0, 2, [[570, 520], [570, 660]]], [0, 2, [[260, 340], [160, 230]]], [0, 2, [[680, 205], [640, 290]]]],
};
let crew = [];
const crewNames = new Set();
const P = (S, id) => S.players.find(p => p.id === id)?.name;

export function addBots(pin, names) {
  for (const name of names) { crewNames.add(name); crew.push(player(pin, name)); }
}
export function dismissBots() { crew.forEach(b => b.leave()); crew = []; crewNames.clear(); }

function player(pin, name) {
  let key = '', jobs = [];
  const stop = () => { jobs.forEach(j => { clearTimeout(j); clearInterval(j); }); jobs = []; };
  const conn = connect(`/api/rooms/${pin}/ws?role=player&bot=1&name=${encodeURIComponent(name)}`, { onMessage: m => m.type === 'state' && m.me && react(m), onFatal: stop });
  const later = (ms, msg) => jobs.push(setTimeout(() => conn.send(msg), ms));
  const soon = () => 2500 + Math.random() * 5000;

  function react(S) {
    const now = [S.phase, S.i, S.pausedLeft !== null, S.canGuess].join();
    if (now === key) return;
    key = now;
    stop();
    if (S.pausedLeft !== null) return;
    if (S.phase === 'lobby' && !S.secretsDone) conn.send({ type: 'secrets', list: SECRETS[name] });
    if (S.phase === 'ready' && S.song) later(5000, { type: 'playing' });
    if (S.phase === 'bet') later(soon(), { type: 'bet', n: 1 + Math.floor(Math.random() * 3) });
    if (S.phase === 'ask' && !S.isDj && !S.isAuthor) {
      const choices = S.q.options.map((_, i) => i).filter(i => S.q.people?.[i] !== S.me.id);
      later(soon(), { type: 'answer', choice: choices[Math.floor(Math.random() * choices.length)] });
    }
    if (S.phase === 'draw' && S.word) paint(PICTURES[S.word] || PICTURES.star);
    if (S.phase === 'draw' && S.canGuess) {
      const words = ['a wonky sausage', ...Object.keys(PICTURES).filter(w => w.length === S.draw.blanks.length).sort(() => Math.random() - 0.5)];
      const wait = crewNames.has(P(S, S.draw.drawer)) ? 32_000 : 10_000; // give the real person first go at a pretend player's picture
      words.forEach((text, n) => later(wait + n * 9000, { type: 'guess', text }));
    }
  }

  function paint(picture) {
    const strokes = picture.flatMap(([c, w, pts], n) => pts.slice(1).flatMap((b, i) => Array.from({ length: 6 }, (_, k) => {
      const at = t => [Math.round(pts[i][0] + (b[0] - pts[i][0]) * t), Math.round(pts[i][1] + (b[1] - pts[i][1]) * t)];
      return { type: 'stroke', s: n + 1, c, w, p: [at(k / 6), at((k + 1) / 6)], done: k === 5 };
    })));
    jobs.push(setInterval(() => { const s = strokes.shift(); if (s) conn.send(s); }, 110));
  }
  return { leave() { stop(); conn.close(); } };
}
