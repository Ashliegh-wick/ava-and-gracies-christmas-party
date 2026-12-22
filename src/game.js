// The rules of Ava & Gracie's Christmas Party. Pure functions on the room state: no network or storage here, so it can be tested.
//
// When the game starts, build() lays out the whole evening as a flat list of steps. The game then walks through them:
//   intro → (ready →) ask → reveal → … → standings (→ dare), and at the end bet → ask → hold (drum roll) → reveal → gallery → award → final
import * as content from './content.js';

export const NAMES = ['David', 'Michelle', 'Matthew', 'Ashliegh'];
export const COLOURS = ['#1F5FA8', '#D6417B', '#1E7A4C', '#E8A317', '#7A4BB5', '#D9622B'];
export const MAX_PLAYERS = 6;
export const BETS = [0, 0.25, 0.5, 1];
export const MIN_STAKE = 1000; // everyone can bet at least this much, so nobody is out of it

export const ROUNDS = {
  quiz: { title: 'The Big Christmas Quiz', how: 'Pick an answer on your phone. Being right matters far more than being quick.' },
  carol: { title: 'Name That Carol', how: 'Ava and Gracie have formed a band. Work out what on earth they are playing.' },
  porkies: { title: 'Truth or Porkies', how: 'Quick ones! The dogs tell you something. Is it true, or are they telling porkies?' },
  dj: { title: 'Pass the DJ', how: "One of you is the DJ. Your phone tells you a song to play out loud, and everyone else names it. The DJ scores if anyone gets it." },
  who: { title: 'Who Said That?', how: 'Remember those questions on your phone? Guess who wrote what. If the answer is yours, look innocent: you score for every person you fool.' },
  draw: { title: 'Labra-doodles', how: 'One of you doodles and everyone else guesses on their phone. Faster guesses score more, and the artist scores for every person who gets it. No letters, no numbers, no miming.' },
  final: { title: 'The Last Biscuit', how: 'One question. See the topic, then bet as many points as you dare.' },
};

const T = {
  intro: 9_000, standings: 7_000, reveal: 8_000, whoReveal: 10_000, finalReveal: 11_000, hold: 4_500, ready: 300_000, bet: 45_000, drawReveal: 7_000, dare: 45_000, dareDone: 3_500, gallery: 8_000, award: 7_000,
  porkies: 20_000, quiz: 25_000, carol: 30_000, dj: 40_000, who: 30_000, final: 35_000, draw: 90_000,
};
const DARE_PRIZE = 300;
const ARTIST_SHARE = 300; // what the artist gets for each person who guesses it

const str = (v, max) => (typeof v === 'string' ? [...v.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim() : '');
export const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Room and players ----------
export function newRoom({ pin, hostKey, rehearsal, now }) {
  return { pin, hostKey, rehearsal: !!rehearsal, createdAt: now, phase: 'lobby', players: {}, steps: [], i: -1, endsAt: null, pausedLeft: null, askedAt: null, answers: {}, bets: {}, round: 0, startedAt: null };
}

// A player is their name, so anyone can carry on from a different phone if a battery dies.
export function addPlayer(state, rawName, now, bot = false) {
  if (bot && !state.rehearsal) return { ok: false, error: 'Pretend players are for rehearsals' };
  const name = str(rawName, 14);
  const id = norm(name);
  if (!id) return { ok: false, error: 'Pick a name' };
  if (state.players[id]) return { ok: true, id };
  if (Object.keys(state.players).length >= MAX_PLAYERS) return { ok: false, error: 'This game is full' };
  const known = NAMES.findIndex(n => norm(n) === id);
  const taken = new Set(Object.values(state.players).map(p => p.colour));
  const spare = COLOURS.slice(NAMES.length).concat(COLOURS).find(c => !taken.has(c));
  state.players[id] = { id, name: known >= 0 ? NAMES[known] : name, colour: known >= 0 && !taken.has(COLOURS[known]) ? COLOURS[known] : spare, score: 0, gain: 0, right: 0, secrets: [], joinedAt: now, bot };
  return { ok: true, id };
}

export function removePlayer(state, id) {
  if (!state.players[id] || state.phase !== 'lobby') return false;
  delete state.players[id];
  return true;
}

export function setSecrets(state, id, list) {
  const p = state.players[id];
  if (!p || state.phase !== 'lobby' || !Array.isArray(list)) return false;
  p.secrets = content.SECRETS.map((_, i) => str(list[i], 70));
  return true;
}
const secretsDone = p => p.secrets.length > 0 && p.secrets.every(Boolean);

// ---------- Laying out the evening ----------
function question(kind, src, extra = {}) {
  const right = src.answers[0];
  const options = shuffle(src.answers);
  return { k: 'ask', kind, text: src.text, options, correct: options.indexOf(right), fact: src.fact || '', ...extra };
}

// A short stand-in for a question, so the list of what's been asked gives nothing away.
export const tag = text => { let h = 5381; for (const c of String(text)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };

export function build(state, seen = []) {
  // Shuffled, but anything asked before goes to the back, oldest first.
  const age = new Map(seen.map((t, i) => [t, i + 1]));
  const fresh = (list, name = x => x) => shuffle(list).sort((a, b) => (age.get(tag(name(a))) || 0) - (age.get(tag(name(b))) || 0));
  const set = state.rehearsal ? content.REHEARSAL : { quiz: content.QUIZ, porkies: content.PORKIES, dares: content.DARES, final: content.FINAL, hits: content.HITS, classics: content.CLASSICS, carols: content.CAROLS, words: content.WORDS };
  const people = shuffle(Object.keys(state.players));
  // With pretend players in, make sure the real person gets a go at everything.
  const realFirst = list => [...list].sort((a, b) => !!state.players[a].bot - !!state.players[b].bot);
  const steps = [];
  const round = (kind, items, intro = {}) => {
    if (!items.length) return;
    steps.push({ k: 'intro', kind, ...intro }, ...items.map((s, n) => ({ ...s, kind, n: n + 1, of: items.length })));
    if (kind !== 'final') steps.push({ k: 'standings', kind });
  };

  const dares = fresh(set.dares);
  const dare = kind => { if (people.length > 1) steps.push({ k: 'dare', kind, text: dares.shift() }); };
  const groups = set.quiz.map(group => fresh(group, x => x.text));
  round('quiz', shuffle(groups.flatMap(group => group.slice(0, 2))).map(x => question('quiz', x)));
  // Ava sees a squirrel in the middle of one of these.
  const quizzes = steps.filter(x => x.k === 'ask');
  quizzes[state.rehearsal ? 1 : 3 + Math.floor(Math.random() * 5)].squirrel = true;

  const bands = shuffle(['musicbox', 'kazoo', 'arcade', 'dogs', 'bells']);
  const carolNames = [...content.CAROLS, ...content.REHEARSAL.carols].map(c => c.name);
  round('carol', fresh(set.carols, c => c.name).slice(0, state.rehearsal ? 2 : 6).map((c, n) => question('carol', {
    text: 'Which carol is this?',
    answers: [c.name, ...shuffle(carolNames.filter(x => x !== c.name)).slice(0, 3)],
  }, { tune: { bpm: c.bpm, notes: c.notes, band: bands[n % bands.length] } })));

  dare('carol');

  const claims = ok => fresh(set.porkies.filter(x => x[1] === ok), x => x[0]).slice(0, 4);
  round('porkies', shuffle([...claims(true), ...claims(false)]).map(([text, ok, fact]) => ({ k: 'ask', text, options: ['True', 'Porkies'], correct: ok ? 0 : 1, fact })));

  if (people.length >= 3) round('who', whoSteps(state, state.rehearsal ? 2 : 8));

  if (people.length >= 2) {
    // At least eight songs, so four players DJ twice each and two players four times. Half are Christmas songs, half the family's favourites. Wrong answers come from the same list.
    const oneEach = list => list.filter((h, i) => list.findIndex(x => x[1] === h[1]) === i); // never the same artist twice
    const pools = shuffle([set.hits, set.classics]).map(pool => ({ pool, songs: oneEach(fresh(pool, h => h[0])) }));
    const order = realFirst(shuffle(people));
    const turns = state.rehearsal ? order.slice(0, 2).map((dj, n) => [dj, n % 2]) : Array.from({ length: Math.max(2, Math.ceil(8 / order.length)) }, (_, go) => go).flatMap(go => order.map((dj, n) => [dj, (n + go) % 2]));
    round('dj', turns.map(([dj, p]) => djStep(pools[p].pool, pools[p].songs.shift(), dj)));
    if (!state.rehearsal) dare('dj');
  }

  if (!state.rehearsal) {
    const more = [...groups.map(group => group[2]), ...fresh(groups.map(group => group[3]), x => x.text).slice(0, 3)];
    round('quiz', shuffle(more).map(x => question('quiz', x)), { title: 'Second Helpings', how: 'You thought you were full, but there is always room for more quiz.' });
  }

  if (people.length >= 2) {
    const line = realFirst(people);
    const words = fresh(set.words);
    const drawers = state.rehearsal ? line.slice(0, 2) : people.length === 2 ? [...line, ...line] : line; // with two of you, everyone draws twice
    round('draw', drawers.map((drawer, n) => ({ k: 'draw', drawer, word: words[n % words.length] })));
  }

  const last = fresh(set.final, x => x.text)[0];
  steps.push({ k: 'intro', kind: 'final' }, { k: 'bet', kind: 'final', topic: last.topic, n: 1, of: 1 }, { ...question('final', last), n: 1, of: 1 });
  const pictures = steps.filter(x => x.k === 'draw').length;
  for (let n = 0; n < pictures; n++) steps.push({ k: 'gallery', kind: 'draw', n: n + 1, of: pictures });
  if (people.length > 1) people.forEach((_, n) => steps.push({ k: 'award', kind: 'final', n: n + 1, of: people.length }));
  return steps;
}

function djStep(pool, [title, artist], dj) {
  return question('dj', { text: 'What is this song?', answers: [title, ...shuffle(pool.filter(h => h[0] !== title)).slice(0, 3).map(h => h[0])], fact: `By ${artist}.` }, { dj, song: { title, artist } });
}

function whoSteps(state, max) {
  const perPerson = Object.values(state.players).map(p => shuffle(p.secrets.map((text, i) => ({ text, i, id: p.id })).filter(x => x.text)));
  const all = Object.values(state.players);
  // Skip an answer two people both gave: there'd be no fair way to mark it.
  const unique = x => !all.some(p => p.id !== x.id && norm(p.secrets[x.i]) === norm(x.text));
  const picks = perPerson.map(list => list.filter(unique).slice(0, 2)).flat();
  // Nobody has to sit out twice in a row, if it can be helped.
  let order = shuffle(picks).slice(0, max);
  for (let n = 0; n < 200 && order.some((x, i) => x.id === order[i + 1]?.id); n++) order = shuffle(order);
  const people = all.map(p => p.id);
  return order.map(x => ({ k: 'ask', text: content.SECRETS[x.i].show, quote: x.text, author: x.id, options: people, correct: people.indexOf(x.id), fact: '' }));
}

// ---------- Moving through the steps ----------
export const step = state => state.steps[state.i] ?? null;

export function start(state, now, seen = []) {
  if (state.phase !== 'lobby' || !Object.keys(state.players).length) return false;
  state.steps = build(state, seen);
  Object.assign(state, { gallery: [], awards: null, dare: null, dared: [], asked: [] });
  for (const p of Object.values(state.players)) p.st = null;
  state.i = -1;
  state.round = 0;
  state.startedAt = now;
  next(state, now);
  return true;
}

function next(state, now) {
  state.i += 1;
  state.cued = false;
  state.answers = {};
  state.askedAt = null;
  state.pausedLeft = null;
  const s = step(state);
  if (!s) { state.phase = 'final'; state.endsAt = null; return; }
  if (s.k === 'intro') { state.round += 1; enter(state, 'intro', T.intro, now); }
  else if (s.k === 'standings') enter(state, 'standings', T.standings, now);
  else if (s.k === 'bet') { state.bets = {}; enter(state, 'bet', T.bet, now); }
  else if (s.k === 'draw') {
    state.askedAt = now;
    state.draw = { strokes: [], feed: [], guessed: {}, last: {} };
    enter(state, 'draw', T.draw, now);
  }
  else if (s.k === 'dare') {
    // Whoever is last, but not the same person twice.
    const list = Object.values(state.players).filter(p => !p.bot), left = list.filter(p => !state.dared.includes(p.id));
    const low = Math.min(...(left.length ? left : list).map(p => p.score));
    const who = shuffle((left.length ? left : list).filter(p => p.score === low))[0];
    if (!who) return next(state, now);
    state.dared.push(who.id);
    state.dare = { id: who.id, text: s.text, done: null };
    enter(state, 'dare', T.dare, now);
  }
  else if (s.k === 'gallery') { if (!state.gallery[s.n - 1]) return next(state, now); enter(state, 'gallery', T.gallery, now); }
  else if (s.k === 'award') { state.awards ??= awards(state); if (!state.awards[s.n - 1]) return next(state, now); enter(state, 'award', T.award, now); }
  else if (s.dj) enter(state, 'ready', T.ready, now);
  else ask(state, now);
}

function enter(state, phase, ms, now) {
  state.phase = phase;
  state.enteredAt = now;
  state.endsAt = now + ms;
}

function ask(state, now) {
  state.askedAt = now;
  enter(state, 'ask', T[step(state).kind], now);
}

// Ends whatever is on screen and moves on.
export function advance(state, now) {
  const s = step(state);
  switch (state.phase) {
    case 'intro': case 'standings': case 'reveal': case 'drawReveal': case 'dare': case 'gallery': case 'award': next(state, now); return true;
    case 'ready': if (state.cued) ask(state, now); else next(state, now); return true; // answers appear once everyone's had a listen; no cue means the DJ never started
    case 'bet': next(state, now); return true;
    case 'ask':
      if (s.kind === 'final') { enter(state, 'hold', T.hold, now); return true; }
      mark(state); enter(state, 'reveal', s.kind === 'who' ? T.whoReveal : T.reveal, now); return true;
    case 'hold': mark(state); enter(state, 'reveal', T.finalReveal, now); return true;
    case 'draw': endDrawing(state); enter(state, 'drawReveal', T.drawReveal, now); return true;
    default: return !!s && false;
  }
}

// 800 for being right, and up to 200 more for being quick.
export const points = (ms, limit) => 800 + Math.round(200 * (1 - Math.min(1, Math.max(0, ms / limit))));

// What each player has been up to, for the dogs' remarks and the awards.
const stats = p => (p.st ??= { n: 0, ms: 0, right: 0, wrong: 0, wrongMs: 0, missed: 0, run: 0, cold: 0, carols: 0, quiz: 0, fooled: 0, wrote: 0, guesses: 0, lastMs: null, bet: null });
function remember(state, s, right) {
  (state.asked ||= []).push(tag(s.song?.title || (s.tune ? s.options[s.correct] : s.text)));
  if (s.author) { const p = state.players[s.author]; if (p) { stats(p).wrote += 1; stats(p).fooled += Object.values(state.answers).filter(a => a.choice !== s.correct).length; } }
  for (const id of answerers(state)) {
    const p = state.players[id], st = stats(p), a = state.answers[id], ok = right.includes(id);
    st.lastMs = a?.ms ?? null;
    if (s.kind === 'final') { st.bet = { ok, all: (state.bets[id] ?? 0) >= stakeFor(p), none: !state.bets[id], n: state.bets[id] ?? 0 }; continue; }
    if (!a) { st.missed += 1; st.run = 0; continue; }
    st.n += 1; st.ms += a.ms;
    if (ok) { st.right += 1; st.run = Math.max(0, st.run) + 1; if (s.kind === 'carol') st.carols += 1; if (s.kind === 'quiz') st.quiz += 1; }
    else { st.wrong += 1; st.wrongMs += a.ms; st.run = Math.min(0, st.run) - 1; st.cold = Math.max(st.cold, -st.run); }
  }
}

// ---------- Awards: one each, for whatever they did most of ----------
const secs = ms => { const n = Math.max(1, Math.round(ms / 1000)); return `${n} second${n === 1 ? '' : 's'}`; };
const AWARDS = [
  // [title, how much they deserve it (0 = not at all), why]
  ['The Dogs’ Dinner', x => (x.bet?.all && !x.bet.ok ? 1 : 0), x => `Bet the lot on the last question. The dogs ate all ${x.bet.n.toLocaleString('en-GB')} points and said thank you.`],
  ['Picasso’s Worst Nightmare', x => (x.art.length && x.art.some(a => !a.got) ? 1 : 0), x => `Drew “${x.art.find(a => !a.got).word}”. Nobody knew. Nobody was even close.`],
  ['Best Liar', x => (x.fooled >= 2 ? x.fooled : 0), x => `Fooled people ${x.fooled} times. Never play cards with this one.`],
  ['Most Confidently Wrong', x => (x.wrong >= 3 ? 1e6 / (x.wrongMs / x.wrong + 1) : 0), x => `Got ${x.wrong} wrong, in about ${secs(x.wrongMs / x.wrong)} each. No doubt. No regrets.`],
  ['Fastest Paws', x => (x.n >= 3 ? 1e6 / (x.ms / x.n + 1) : 0), x => `Answered in about ${secs(x.ms / x.n)}. Ava only moves that fast for cheese.`],
  ['The Long Snooze', x => (x.missed >= 2 ? x.missed : 0), x => `Missed ${x.missed} questions completely. Gracie has never felt so close to anyone.`],
  ['Wildest Guesses', x => (x.guesses >= 3 ? x.guesses : 0), x => `Made ${x.guesses} wrong guesses in Labra-doodles. Ava also barks at everything, just in case.`],
  ['Nerves of Steel', x => (x.bet?.all && x.bet.ok ? 1 : 0), () => 'Bet the lot on the last question and got it right. Drinks are on them.'],
  ['The Open Book', x => (x.wrote >= 1 && !x.fooled ? 1 : 0), () => 'Everybody guessed their secrets. Everybody. Instantly.'],
  ['Top Dog Artist', x => (x.art.length && x.art.every(a => a.got === x.others) ? 1 : 0), x => `Everyone got their ${x.art[0].word}. Straight on the fridge.`],
  ['Carol Singer in Chief', x => (x.carols >= 3 ? x.carols : 0), x => `Named ${x.carols} carols, even with the dogs playing them.`],
  ['The Cold Streak', x => (x.cold >= 3 ? x.cold : 0), x => `Got ${x.cold} wrong in a row. That takes real commitment.`],
  ['Slow and Steady', x => (x.n >= 3 && x.ms / x.n > 6000 ? x.ms / x.n : 0), x => `Took about ${secs(x.ms / x.n)} to answer. We nearly sent Ava to check on them.`],
  ['Teacher’s Pet', x => (x.quiz >= 3 ? x.quiz : 0), x => `Got ${x.quiz} quiz questions right, and has probably mentioned it.`],
  ['The Safe Pair of Paws', x => (x.bet?.none ? 1 : 0), () => 'Bet nothing on the last question. Sensible. Boring. Gracie approves.'],
];
const SPARE = [
  ['Best Lap', 'Ava has tested every lap in the room. This one won.'],
  ['Most Likely to Drop a Biscuit', 'Gracie has been watching them all evening. With hope.'],
  ['Best Behaved Human', 'We found no evidence against them. We are still looking.'],
  ['Most Huggable', 'Judged by two experts. The decision was unanimous.'],
  ['Best Ear Scratcher', 'The queue starts behind Ava.'],
  ['Good Human', 'Who is a good human? They are. Yes they are.'],
];
export function awards(state) {
  const all = Object.values(state.players).map(p => ({ ...stats(p), id: p.id, others: Object.keys(state.players).length - 1, art: (state.gallery || []).filter(d => d.drawer === p.id) }));
  const given = {};
  for (const [title, how, why] of AWARDS) {
    const best = all.filter(x => !given[x.id] && how(x) > 0 && all.every(o => how(o) <= how(x)))[0]; // only the real winner of it
    if (best) given[best.id] = { id: best.id, title, why: why(best) };
  }
  const spare = shuffle(SPARE);
  return shuffle(all).map(x => given[x.id] || (([title, why]) => ({ id: x.id, title, why }))(spare.shift()));
}

function mark(state) {
  const s = step(state);
  for (const p of Object.values(state.players)) p.gain = 0;
  const right = [];
  for (const [id, a] of Object.entries(state.answers)) {
    const p = state.players[id];
    if (!p) continue;
    const ok = a.choice === s.correct;
    if (ok) { right.push(id); p.right += 1; }
    if (s.kind === 'final') p.gain = ok ? (state.bets[id] ?? 0) : -(state.bets[id] ?? 0);
    else if (ok) p.gain = points(a.ms, T[s.kind]);
  }
  if (s.kind === 'final') { // no answer counts as wrong
    for (const p of Object.values(state.players)) if (!state.answers[p.id]) p.gain = -(state.bets[p.id] ?? 0);
  }
  if (s.dj && state.players[s.dj]) state.players[s.dj].gain = right.length ? 700 : 0;
  if (s.author && state.players[s.author]) {
    state.players[s.author].gain = 300 * Object.values(state.answers).filter(a => a.choice !== s.correct).length;
  }
  remember(state, s, right);
  for (const p of Object.values(state.players)) p.score = Math.max(0, p.score + p.gain);
}

// Who is allowed to answer the question on screen.
export function answerers(state) {
  const s = step(state);
  return Object.keys(state.players).filter(id => id !== s?.dj && id !== s?.author);
}

export function answer(state, id, choice, now) {
  const s = step(state);
  if (state.phase !== 'ask' || state.pausedLeft !== null || state.answers[id] || !answerers(state).includes(id)) return false;
  if (!Number.isInteger(choice) || choice < 0 || choice >= s.options.length) return false;
  if (s.author && s.options[choice] === id) return false; // you can't say it was you
  state.answers[id] = { choice, ms: Math.max(0, now - state.askedAt) };
  return true;
}

const allOf = (ids, connected, has) => {
  const here = ids.filter(id => connected.has(id));
  return here.length > 0 && here.every(has);
};
// True when everyone still connected has done their bit, so there's no need to run down the clock.
export function everyoneDone(state, connected) {
  if (state.pausedLeft !== null) return false;
  // The last bet waits for everyone, so a phone dropping out for a moment can't cost someone the game.
  if (step(state)?.kind === 'final') return Object.keys(state.players).every(id => (state.phase === 'bet' ? state.bets[id] !== undefined : state.phase === 'ask' && state.answers[id]));
  if (state.phase === 'ask') return allOf(answerers(state), connected, id => state.answers[id]);
  if (state.phase === 'draw') return allOf(Object.keys(state.players).filter(id => id !== step(state).drawer), connected, id => state.draw.guessed[id] !== undefined);
  return false;
}

// ---------- Dog dares ----------
export function dareDone(state, id, ok, now) {
  const d = state.dare;
  if (state.phase !== 'dare' || state.pausedLeft !== null || d.id !== id || d.done !== null) return false;
  d.done = !!ok;
  if (ok) state.players[id].score += DARE_PRIZE;
  state.endsAt = now + T.dareDone;
  return true;
}

// ---------- DJ round ----------
export function djPlaying(state, id, now) {
  if (state.phase !== 'ready' || state.pausedLeft !== null || step(state).dj !== id) return false;
  ask(state, now);
  return true;
}

// Tapping the Spotify link starts a countdown, so the DJ never has to come back to the game: about 10 seconds to
// press play and 20 to listen, then the answers appear by themselves.
export const CUE_MS = 30_000;
export function djCue(state, id, now, on = true) {
  if (state.phase !== 'ready' || state.pausedLeft !== null || step(state).dj !== id || !!state.cued === on) return false;
  state.cued = on;
  state.endsAt = now + (on ? CUE_MS : T.ready);
  return true;
}

export function djSwap(state, id, now) {
  const s = step(state);
  if (state.phase !== 'ready' || s.dj !== id) return false;
  const set = state.rehearsal ? content.REHEARSAL : { hits: content.HITS, classics: content.CLASSICS };
  const pool = [set.hits, set.classics].find(list => list.some(h => h[0] === s.song.title));
  const used = new Set(state.steps.filter(x => x.song).map(x => x.song.title));
  const artists = new Set(state.steps.filter(x => x.song && x !== s).map(x => x.song.artist));
  const fresh = shuffle(pool.filter(h => !used.has(h[0])));
  const spare = fresh.find(h => !artists.has(h[1])) || fresh[0];
  if (!spare) return false;
  Object.assign(s, djStep(pool, spare, id));
  if (state.cued) djCue(state, id, now, false);
  return true;
}

// ---------- Last bet ----------
export const stakeFor = p => Math.max(p.score, MIN_STAKE);
const betFor = (p, share) => (share === 1 ? stakeFor(p) : Math.round((stakeFor(p) * share) / 10) * 10);
export function bet(state, id, n) {
  const p = state.players[id];
  if (state.phase !== 'bet' || state.pausedLeft !== null || !p || !Number.isInteger(n) || BETS[n] === undefined) return false;
  state.bets[id] = betFor(p, BETS[n]);
  return true;
}

// ---------- Drawing round ----------
export function oneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

const plain = s => norm(String(s).toLowerCase().replace(/^\s*(a|an|the|some)\s+/, '')).replace(/s$/, '');
export const canGuess = (state, id) => state.phase === 'draw' && !!state.players[id] && id !== step(state).drawer && state.draw.guessed[id] === undefined;

// Everyone who guessed it already has their points. This shows them again, and pays the artist.
function endDrawing(state) {
  const { guessed } = state.draw;
  for (const p of Object.values(state.players)) p.gain = guessed[p.id] || 0;
  const artist = state.players[step(state).drawer];
  if (artist) { artist.gain = ARTIST_SHARE * Object.keys(guessed).length; artist.score += artist.gain; }
  const s = step(state), all = state.draw.strokes, points = all.reduce((n, x) => n + x.p.length, 0), every = Math.ceil(points / 1500); // thinned out, to keep the saved game small
  (state.gallery ||= []).push({ drawer: s.drawer, word: s.word, got: Object.keys(guessed).length, strokes: every < 2 ? all : all.map(x => ({ ...x, p: x.p.filter((_, i) => i % every === 0 || i === x.p.length - 1) })) });
  (state.asked ||= []).push(tag(s.word));
}

// Returns 'correct', 'wrong' or 'ignored'.
export function guess(state, id, text, now) {
  if (state.pausedLeft !== null || !canGuess(state, id)) return 'ignored';
  const s = step(state), d = state.draw;
  const shown = str(text, 40);
  if (!plain(shown) || now - (d.last[id] || 0) < 600) return 'ignored';
  d.last[id] = now;
  const g = plain(shown), w = plain(s.word);
  if (g === w || (w.length >= 5 && oneEdit(g, w))) {
    const pts = points(now - state.askedAt, T.draw);
    d.guessed[id] = pts;
    state.players[id].score += pts;
    d.feed.push({ id, got: true });
    return 'correct';
  }
  stats(state.players[id]).guesses += 1;
  d.feed.push({ id, text: shown });
  if (d.feed.length > 12) d.feed.shift();
  return 'wrong';
}

// ---------- Clock ----------
export function nextWake(state) {
  if (state.pausedLeft !== null || state.endsAt === null) return null;
  return state.endsAt;
}

export function tick(state, now) {
  let changed = false;
  for (let n = 0; n < 50; n++) {
    if (state.pausedLeft !== null || state.endsAt === null) break;
    if (now < state.endsAt) break;
    advance(state, now);
    changed = true;
  }
  return changed;
}

export function pause(state, now) {
  if (state.endsAt === null || state.pausedLeft !== null) return false;
  state.pausedLeft = Math.max(0, state.endsAt - now);
  state.pausedAt = now;
  return true;
}

export function resume(state, now) {
  if (state.pausedLeft === null) return false;
  state.tvGone = false;
  state.endsAt = now + state.pausedLeft;
  if (state.askedAt !== null) state.askedAt += now - state.pausedAt;
  state.pausedLeft = null;
  return true;
}

export function skip(state, now) {
  if (['lobby', 'final'].includes(state.phase)) return false;
  state.pausedLeft = null;
  return advance(state, now);
}

export function restart(state) {
  Object.assign(state, { phase: 'lobby', steps: [], i: -1, endsAt: null, pausedLeft: null, askedAt: null, answers: {}, bets: {}, draw: null, round: 0, startedAt: null, gallery: [], awards: null, dare: null, dared: [] });
  for (const p of Object.values(state.players)) Object.assign(p, { score: 0, gain: 0, right: 0, st: null });
}

// ---------- What each screen is allowed to see ----------
function ranking(state) {
  const all = Object.values(state.players).sort((a, b) => b.score - a.score || a.joinedAt - b.joinedAt);
  return all.map(p => ({ id: p.id, name: p.name, colour: p.colour, score: p.score, gain: p.gain, right: p.right, rank: 1 + all.findIndex(o => o.score === p.score) }));
}

const totalRounds = state => state.steps.filter(s => s.k === 'intro').length;

function common(state, now) {
  const s = step(state);
  const v = {
    type: 'state', now, pin: state.pin, rehearsal: state.rehearsal, phase: state.phase, i: state.i,
    endsAt: state.endsAt, pausedLeft: state.pausedLeft, round: state.round, rounds: totalRounds(state),
    kind: s?.kind ?? null, n: s?.n ?? 0, of: s?.of ?? 0,
    names: NAMES,
  };
  if (s && ROUNDS[s.kind]) {
    const intro = state.steps.slice(0, state.i + 1).findLast(x => x.k === 'intro');
    Object.assign(v, { title: intro?.title || ROUNDS[s.kind].title, how: intro?.how || ROUNDS[s.kind].how });
  }
  if (['ask', 'ready', 'draw'].includes(state.phase)) v.length = T[state.phase === 'ready' ? 'ready' : s.kind];
  if (s?.dj) { v.dj = s.dj; v.cued = state.phase === 'ready' && !!state.cued; }
  if (['ask', 'hold', 'reveal'].includes(state.phase)) {
    const reveal = state.phase === 'reveal';
    v.q = {
      text: s.text, quote: s.quote || '',
      options: s.author ? s.options.map(id => state.players[id]?.name || id) : s.options,
      people: s.author ? s.options : null,
      correct: reveal ? s.correct : null, fact: reveal ? s.fact : '',
      author: reveal ? s.author || null : null,
    };
  }
  if (state.phase === 'dare') v.dare = { ...state.dare, prize: DARE_PRIZE };
  if (state.phase === 'award') v.award = state.awards[s.n - 1];
  if (state.phase === 'gallery') { const { strokes, ...d } = state.gallery[s.n - 1]; v.picture = d; }
  if (state.phase === 'bet') v.topic = s.topic;
  if (state.phase === 'draw' || state.phase === 'drawReveal') {
    const d = state.draw, reveal = state.phase === 'drawReveal';
    v.draw = { drawer: s.drawer, feed: d.feed, got: Object.keys(d.guessed), blanks: s.word.replace(/[a-z]/gi, '_'), word: reveal ? s.word : null };
  }
  return v;
}

export function hostView(state, connected, now) {
  const s = step(state);
  return {
    ...common(state, now), role: 'host',
    tvGone: !!state.tvGone,
    picture: state.phase === 'gallery' ? state.gallery[s.n - 1] : null,
    chase: state.phase === 'ask' && !!s.squirrel,
    tune: s?.tune && ['ask', 'reveal'].includes(state.phase) ? s.tune : null,
    players: ranking(state).map(p => ({ ...p, connected: connected.has(p.id), ...(state.phase === 'reveal' ? { run: state.players[p.id].st?.run ?? 0, ms: state.answers[p.id]?.ms ?? null } : {}), secrets: secretsDone(state.players[p.id]), done: state.phase === 'bet' ? state.bets[p.id] !== undefined : !!state.answers[p.id], choice: state.phase === 'reveal' ? state.answers[p.id]?.choice ?? null : null, bet: ['ask', 'hold', 'reveal'].includes(state.phase) && s.kind === 'final' ? state.bets[p.id] ?? 0 : null })),
    waitingFor: state.phase === 'ask' ? answerers(state).length : Object.keys(state.players).length,
    startedAt: state.startedAt,
  };
}

export function playerView(state, id, connected, now) {
  const s = step(state);
  const p = state.players[id];
  const v = { ...common(state, now), role: 'player', players: ranking(state).map(x => ({ ...x, connected: connected.has(x.id), ready: secretsDone(state.players[x.id]) })), me: ranking(state).find(x => x.id === id) || null };
  if (!p) return v;
  if (state.phase === 'lobby') Object.assign(v, { prompts: content.SECRETS.map(x => x.ask), secrets: p.secrets, secretsDone: secretsDone(p) });
  if (state.phase === 'ready' && s.dj === id) v.song = s.song;
  if (['ask', 'hold', 'reveal'].includes(state.phase)) Object.assign(v, { mine: state.answers[id]?.choice ?? null, isDj: s.dj === id, isAuthor: s.author === id, song: s.dj === id ? s.song : null, bet: s.kind === 'final' ? state.bets[id] ?? 0 : null });
  if (state.phase === 'bet') Object.assign(v, { stake: stakeFor(p), bet: state.bets[id] ?? null, bets: BETS.map(b => betFor(p, b)) });
  if (state.phase === 'draw') Object.assign(v, { word: s.drawer === id ? s.word : null, canGuess: canGuess(state, id), gotIt: state.draw.guessed[id] !== undefined ? { word: s.word, pts: state.draw.guessed[id] } : null });
  return v;
}
