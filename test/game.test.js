import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/game.js';
import * as c from '../src/content.js';

const four = (opts = {}) => {
  const s = g.newRoom({ pin: '1234', hostKey: 'k', now: 0, ...opts });
  for (const n of g.NAMES) { const { id } = g.addPlayer(s, n, 0); g.setSecrets(s, id, [`${n} one`, `${n} two`, `${n} three`]); }
  return s;
};
const everyone = s => new Set(Object.keys(s.players));

test('content is complete and well formed', () => {
  for (const x of [...c.QUIZ.flat(), ...c.FINAL, ...c.REHEARSAL.quiz.flat(), ...c.REHEARSAL.final]) {
    assert.equal(new Set(x.answers).size, 4, x.text);
    assert.ok(x.fact.length > 5 && x.fact.length < 130, x.fact);
    assert.ok(x.text.length < 130, x.text);
  }
  for (const t of [...c.CAROLS, ...c.REHEARSAL.carols]) for (const n of t.notes.split(' ')) assert.match(n, /^[A-G]#?[3-6](:\d*\.?\d+)?$/, `${t.name} ${n}`);
  const songs = [...c.HITS, ...c.CLASSICS];
  assert.equal(new Set(songs.map(h => h[0])).size, songs.length);
  assert.ok(songs.every(h => h.length === 2 && h[1]));
});

test('a full four-player game runs to the end, everyone draws and DJs once', () => {
  for (let run = 0; run < 200; run++) {
    const s = four();
    let now = 0, guard = 0;
    g.start(s, now);
    const kinds = {};
    const djs = [], drawers = [];
    while (s.phase !== 'final' && guard++ < 500) {
      now += 1000;
      const st = g.step(s);
      if (s.phase === 'ready') { assert.equal(g.playerView(s, st.dj, everyone(s), now).song.title, st.song.title); djs.push(st.dj); assert.ok(g.djPlaying(s, st.dj, now)); }
      else if (s.phase === 'ask') {
        kinds[st.kind] = (kinds[st.kind] || 0) + 1;
        assert.equal(g.hostView(s, everyone(s), now).q.correct, null);
        for (const id of g.answerers(s)) {
          let pick = Math.floor(Math.random() * st.options.length);
          if (st.author && st.options[pick] === id) pick = st.correct;
          assert.ok(g.answer(s, id, pick, now));
        }
        assert.ok(g.everyoneDone(s, everyone(s)));
        g.advance(s, now);
      } else if (s.phase === 'bet') { for (const id of everyone(s)) g.bet(s, id, 3); assert.ok(g.everyoneDone(s, everyone(s))); g.advance(s, now); }
      else if (s.phase === 'draw') {
        drawers.push(st.drawer);
        const mate = Object.keys(s.players).find(id => id !== st.drawer && s.teams[id] === s.teams[st.drawer]);
        const rival = Object.keys(s.players).find(id => s.teams[id] !== s.teams[st.drawer]);
        assert.equal(g.guess(s, rival, st.word, now), 'ignored', 'rivals wait for the steal');
        assert.equal(g.guess(s, mate, 'zzz', now), 'wrong');
        assert.equal(g.guess(s, mate, `A ${st.word.toUpperCase()}`, now + 700), 'correct');
        assert.equal(s.players[mate].gain, s.players[st.drawer].gain);
      } else g.skip(s, now);
    }
    assert.equal(s.phase, 'final');
    assert.deepEqual(kinds, { quiz: 10, carol: 6, dj: 8, who: 8, final: 1 });
    assert.equal(djs.length, 8);
    for (const id of everyone(s)) {
      const mine = s.steps.filter(x => x.dj === id).map(x => c.CLASSICS.some(h => h[0] === x.song.title));
      assert.deepEqual(mine.sort(), [false, true], 'one Christmas song and one favourite each');
    }
    assert.ok(djs.every((id, n) => id !== djs[n + 1]), 'nobody DJs twice in a row');
    const played = s.steps.filter(x => x.song).map(x => x.song.title);
    assert.equal(new Set(played).size, 8);
    assert.equal(new Set(s.steps.filter(x => x.song && c.CLASSICS.some(h => h[0] === x.song.title)).map(x => x.song.artist)).size, 4);
    assert.equal(played.filter(x => c.CLASSICS.some(h => h[0] === x)).length, 4);
    assert.equal(new Set(drawers).size, 4);
    assert.ok(Object.values(s.players).every(p => p.score >= 0));
  }
});

test('nothing on any screen gives an answer away early', () => {
  const s = four();
  g.start(s, 0);
  while (s.phase !== 'final') {
    const st = g.step(s);
    for (const v of [g.hostView(s, everyone(s), 0), ...Object.keys(s.players).map(id => g.playerView(s, id, everyone(s), 0))]) {
      const text = JSON.stringify(v);
      if (['ask', 'hold'].includes(s.phase)) { assert.equal(v.q.correct, null); assert.equal(v.q.fact, ''); assert.equal(v.q.author, null); }
      if (s.phase === 'ask' && st.author && v.role === 'host') assert.ok(!text.includes('isAuthor'));
      if (s.phase === 'ready' && v.me?.id !== st.dj) assert.ok(!text.includes(st.song.title));
      if (s.phase === 'draw' && v.me?.id !== st.drawer) assert.ok(!text.includes(`"word":"${st.word}"`));
      if (s.phase === 'intro' || s.phase === 'standings') assert.ok(!v.q);
    }
    if (s.phase === 'ready') g.djPlaying(s, st.dj, 0); else g.skip(s, 0);
  }
});

test('the clock alone finishes the game, even if nobody touches a phone', () => {
  const s = four();
  let now = 0, n = 0;
  g.start(s, now);
  while (s.phase !== 'final' && n++ < 500) { now = g.nextWake(s); g.tick(s, now); }
  assert.equal(s.phase, 'final');
  console.log('longest possible game:', Math.round(now / 60000), 'minutes');
});

test('steals open near the end and score for the other team', () => {
  const s = four();
  g.start(s, 0);
  while (s.phase !== 'draw') g.skip(s, 0);
  const st = g.step(s);
  const rival = Object.keys(s.players).find(id => s.teams[id] !== s.teams[st.drawer]);
  s.draw.drew = true;
  const at = g.nextWake(s);
  g.tick(s, at);
  assert.ok(s.draw.stealing);
  assert.equal(g.guess(s, rival, st.word, at + 10), 'correct');
  assert.equal(s.players[rival].gain, 1000);
  assert.equal(s.players[st.drawer].gain, 0);
});

test('bets, fooling people and the DJ all pay out', () => {
  const s = four();
  g.start(s, 0);
  while (g.step(s).kind !== 'who' || s.phase !== 'ask') g.skip(s, 0);
  const { author, options } = g.step(s);
  assert.equal(g.answer(s, author, 0, 0), false);
  for (const id of g.answerers(s)) g.answer(s, id, options.findIndex(o => o !== id && o !== author), 0);
  g.advance(s, 0);
  assert.equal(s.players[author].gain, 900);
  while (g.step(s).kind !== 'dj' || s.phase !== 'ready') g.skip(s, 0);
  const before = g.step(s).song.title;
  assert.ok(g.djSwap(s, g.step(s).dj, 0));
  assert.notEqual(g.step(s).song.title, before);
  g.djPlaying(s, g.step(s).dj, 0);
  const dj = g.step(s).dj;
  g.answer(s, g.answerers(s)[0], g.step(s).correct, 0);
  g.advance(s, 0);
  assert.equal(s.players[dj].gain, 700);
  while (s.phase !== 'bet') g.skip(s, 0);
  s.players.david.score = 0; s.players.michelle.score = 4000;
  g.bet(s, 'david', 3); g.bet(s, 'michelle', 2);
  g.advance(s, 0);
  g.answer(s, 'david', g.step(s).correct, 0); g.answer(s, 'michelle', (g.step(s).correct + 1) % 4, 0);
  assert.ok(!g.everyoneDone(s, new Set(['david', 'michelle'])), 'the last question waits for phones that dropped out');
  g.advance(s, 0);
  assert.equal(s.phase, 'hold');
  assert.ok(g.hostView(s, everyone(s), 0).q.correct === null);
  assert.equal(s.players.david.score, 0);
  g.advance(s, 0);
  assert.equal(s.players.david.score, 1000);
  assert.equal(s.players.michelle.score, 2000);
});

test('pausing freezes the clock, and small groups still work', () => {
  const s = four();
  g.start(s, 0);
  g.pause(s, 2000);
  assert.equal(g.nextWake(s), null);
  assert.equal(g.tick(s, 1e9), false);
  g.resume(s, 1e9);
  assert.equal(s.endsAt, 1e9 + 10_000);
  for (const names of [['A'], ['A', 'B'], ['A', 'B', 'C']]) {
    const r = g.newRoom({ pin: '1', hostKey: 'k', now: 0 });
    names.forEach(n => g.addPlayer(r, n, 0));
    let now = 0, n = 0;
    g.start(r, now);
    while (r.phase !== 'final' && n++ < 500) { now = g.nextWake(r); g.tick(r, now); g.hostView(r, everyone(r), now); }
    assert.equal(r.phase, 'final');
  }
});

test('the rehearsal shares nothing with the real game', () => {
  const real = new Set([...c.QUIZ.flat().map(x => x.text), ...c.HITS.map(h => h[0]), ...c.CLASSICS.map(h => h[0]), ...c.CAROLS.map(x => x.name), ...c.WORDS]);
  const r = c.REHEARSAL;
  for (const x of [...r.quiz.flat().map(x => x.text), ...r.hits.map(h => h[0]), ...r.classics.map(h => h[0]), ...r.carols.map(x => x.name), ...r.words]) assert.ok(!real.has(x), x);
});

test('someone who has not started drawing keeps their turn, and secrets avoid the same author twice running', () => {
  for (let n = 0; n < 100; n++) {
    const s = four();
    g.start(s, 0);
    const authors = s.steps.filter(x => x.author).map(x => x.author);
    assert.ok(authors.every((a, i) => a !== authors[i + 1]));
    assert.deepEqual(s.steps.filter(x => x.k === 'intro').map(x => x.kind), ['quiz', 'carol', 'who', 'dj', 'draw', 'final']);
  }
  const s = four();
  g.start(s, 0);
  while (s.phase !== 'draw') g.skip(s, 0);
  g.tick(s, 50_000);
  assert.equal(s.phase, 'draw');
});

test('pretend players only join rehearsals, and the real person gets a turn at everything', () => {
  assert.equal(g.addPlayer(g.newRoom({ pin: '1', hostKey: 'k', now: 0 }), 'David', 0, true).ok, false);
  for (let n = 0; n < 100; n++) {
    const s = g.newRoom({ pin: '1', hostKey: 'k', rehearsal: true, now: 0 });
    g.addPlayer(s, 'Ashliegh', 0);
    for (const b of ['David', 'Michelle', 'Matthew']) g.addPlayer(s, b, 0, true);
    g.start(s, 0);
    assert.equal(s.steps.find(x => x.dj).dj, 'ashliegh');
    const draws = s.steps.filter(x => x.k === 'draw').map(x => x.drawer);
    assert.equal(draws[0], 'ashliegh');
    assert.equal(s.teams[draws[1]], s.teams.ashliegh);
  }
});

test('opening the song starts a countdown, then the answers appear without the DJ coming back', () => {
  const s = four();
  g.start(s, 0);
  while (s.phase !== 'ready') g.skip(s, 0);
  const { dj } = g.step(s), other = Object.keys(s.players).find(id => id !== dj), at = s.i;
  assert.equal(g.djCue(s, other, 0), false);
  assert.ok(g.djCue(s, dj, 0));
  assert.equal(g.djCue(s, dj, 5000), false, 'tapping the link again does not restart it');
  assert.ok(g.djCue(s, dj, 5000, false), 'asking for more time stops the countdown');
  assert.ok(g.djCue(s, dj, 6000));
  assert.equal(s.endsAt, 36_000);
  g.tick(s, 36_000);
  assert.equal(s.phase, 'ask');
  assert.equal(s.i, at);
  while (s.phase !== 'ready') g.skip(s, 0);
  assert.equal(s.cued, false);
  g.tick(s, s.endsAt);
  assert.notEqual(s.phase, 'ask', 'a DJ who never starts loses the turn');
});
