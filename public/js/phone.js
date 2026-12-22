import { esc, fmt, LETTERS, store, bauble, clock, connect, createBoard, createPad, DRAW_COLOURS, DRAW_COLOUR_NAMES, keepAwake, announce } from './common.js';
import { ava, gracie } from './dogs.js';
import { wrap } from './paper.js';
import { burst } from './sparkle.js';

const $ = id => document.getElementById(id);
const main = $('main'), top = $('top'), foot = $('foot');
const COLOURS = { David: '#1F5FA8', Michelle: '#D6417B', Matthew: '#1E7A4C', Ashliegh: '#E8A317' };
let editing = false; // changing secrets in the lobby
let S = null, conn = null, pin = '', shown = '', board = null, pad = null, strokes = [], sure = 0;
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
// When the keyboard opens, bring the box being typed in (and its question) into the space that is left.
let tall = innerHeight;
addEventListener('resize', () => {
  const el = document.activeElement;
  if (innerHeight < tall - 120 && el?.matches?.('input')) (el.closest('label') || el).scrollIntoView({ block: 'center' });
  tall = innerHeight;
});
const set = (html, mid = false) => { main.innerHTML = html; main.classList.toggle('mid', mid); scrollTo(0, 0); };

// ---------- Joining ----------
function askPin(error = '') {
  wrap(document.body, 'lobby'); top.innerHTML = ''; foot.innerHTML = '';
  set(`<div class="pair">${ava('happy')}${gracie('blep')}</div><form class="label stack" id="pinForm"><h1>Ava & Gracie’s Christmas Party</h1><label class="f">Number on the TV<input class="pin" id="pin" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="0000"></label>${error ? `<p role="alert"><b>${esc(error)}</b></p>` : ''}<button class="btn">Next</button></form><a class="on" style="text-align:center;padding:12px" href="/tv">Setting up the TV? Go here</a>`, true);
  $('pinForm').addEventListener('submit', e => { e.preventDefault(); pin = $('pin').value.replace(/\D/g, ''); pin.length === 4 ? pickName() : askPin('The number has four digits.'); });
}
async function pickName(error = '') {
  let info;
  try { const r = await fetch(`/api/rooms/${pin}`); if (!r.ok) return askPin('That number isn’t on tonight. Check the TV.'); info = await r.json(); } catch { return askPin('No internet. Check your Wi-Fi and try again.'); }
  history.replaceState(null, '', `/?pin=${pin}`);
  wrap(document.body, 'lobby'); top.innerHTML = ''; foot.innerHTML = '';
  const busy = n => info.players.find(p => p.name === n)?.connected;
  set(`<h1 class="on">Who are you?</h1>${error ? `<p class="label" role="alert">${esc(error)}</p>` : ''}<div class="names">${info.names.map(n => `<button class="label" data-name="${n}">${bauble({ name: n, colour: COLOURS[n] || '#555' })}${n}${busy(n) ? '<small>Already in</small>' : ''}</button>`).join('')}</div>
    <form class="label stack" id="other"><label class="f">Somebody else?<input id="nm" maxlength="14" autocomplete="off" placeholder="Your name"></label><button class="btn">Join in</button></form>`);
  main.onclick = e => {
    const b = e.target.closest('[data-name]');
    if (!b) return;
    const small = b.querySelector('small');
    if (small && !b.dataset.sure) { b.dataset.sure = 1; small.textContent = `Tap again if you’re ${b.dataset.name}`; return; }
    join(b.dataset.name);
  };
  $('other').addEventListener('submit', e => { e.preventDefault(); const n = $('nm').value.trim(); if (n) join(n); });
}
function join(name) {
  main.onclick = null; shown = ''; S = null;
  store.set('agcp-me', { pin, name });
  keepAwake();
  set('<p class="on" style="text-align:center">Finding a seat…</p>', true);
  conn?.close();
  conn = connect(`/api/rooms/${pin}/ws?role=player&name=${encodeURIComponent(name)}`, {
    onMessage(m) {
      if (m.type === 'state') render(m);
      if (m.type === 'strokes') { strokes = m.strokes; board?.set(strokes); }
      if (m.type === 'stroke') { strokes.push(m); board?.add(m); }
      if (m.type === 'undo') { strokes = strokes.filter(s => s.s !== m.s); board?.undo(m.s); }
      if (m.type === 'clear') { strokes = []; board?.clear(); }
      if (m.type === 'wrong') { const i = $('g'); if (i) { i.classList.remove('nudge'); void i.offsetWidth; i.classList.add('nudge'); i.placeholder = 'Not that. Try again'; buzz(20); } }
    },
    onStatus(ok) { $('net').classList.toggle('hidden', ok); },
    onFatal(why) { store.del('agcp-me'); conn = null; S = null; pickName(why); },
  });
}

// ---------- Rendering ----------
const P = id => S.players.find(p => p.id === id);
const nm = id => esc(P(id)?.name || 'Someone');
const at = () => `${S.i}:${S.phase}`;

function render(next) {
  const prev = S; S = next;
  if (!S.me) return;
  if (editing && S.phase === 'lobby') return; // don't wipe what they're typing
  editing = false;
  const key = [S.phase, S.i, S.pausedLeft !== null, S.phase === 'ask' ? S.mine : '', S.phase === 'bet' ? S.bet : '', S.phase === 'ready' ? `${S.song?.title}${S.cued}` : '', S.phase === 'draw' ? S.canGuess : '', S.phase === 'lobby' ? S.secretsDone : '', S.dare?.done].join('|');
  header();
  if (key === shown) return patch();
  shown = key; sure = 0;
  wrap(document.body, S.phase === 'lobby' ? 'lobby' : S.phase === 'final' ? 'quiz' : S.kind);
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--paper').trim();
  // Don't rebuild the canvas mid-drawing: it would drop the line under your finger.
  pad?.destroy(); board?.destroy(); pad = board = null;
  if (S.phase === 'draw' && prev && prev.i !== S.i) strokes = [];
  if (S.pausedLeft !== null) set(`<div class="peek">${gracie('smug')}</div><div class="label result"><h1>Snack break</h1><p>The game is paused for everyone. If the TV has gone to sleep, wake it up first.</p></div><button class="btn gold" data-do="resume">Carry on</button>`, true);
  else screens[S.phase]();
  footer();
  if (prev && prev.phase !== S.phase && S.me.gain > 0 && ['reveal', 'drawReveal'].includes(S.phase)) setTimeout(() => burst(main, main.querySelector('.dog'), 14, 95), 250);
  if (prev && prev.phase !== S.phase) {
    if (S.phase === 'reveal') buzz(S.me.gain > 0 ? [40, 60, 40] : 80);
    if (S.phase === 'ready' && S.song || S.dare?.id === S.me.id) buzz([100, 80, 100]);
    if (S.phase === 'draw' && S.word) buzz([100, 80, 100]);
    if (S.phase === 'ask') announce(S.q.text);
  }
}
function header() {
  top.innerHTML = `${bauble(S.me)}<span>${esc(S.me.name)}</span><span class="pts">${S.phase === 'lobby' ? '' : fmt(S.me.score)}</span>${(['ask', 'draw', 'bet'].includes(S.phase) || S.dare?.done === null || S.song && S.phase === 'ready') && S.pausedLeft === null ? '<span class="clock" id="clock"></span>' : ''}`;
  tickClock();
}
function footer() {
  if (S.phase === 'lobby' || S.phase === 'final' || S.pausedLeft !== null) { foot.innerHTML = ''; return; }
  foot.innerHTML = `<button data-do="pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 6v12M15.500 6v12"/></svg>Pause</button>`;
}
function patch() {
  if (S.phase === 'lobby') { const l = $('here'); if (l) l.innerHTML = here(); const b = $('startBtn'); if (b) b.disabled = S.players.length < 2; }
}

const songLinks = () => { const q = encodeURIComponent(`${S.song.title} ${S.song.artist}`); return `<div class="links"><a class="btn" data-cue target="_blank" rel="noopener" href="https://open.spotify.com/search/${q}">Spotify</a><a class="btn" data-cue target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${q}">YouTube</a></div>`; };
const leave = () => `<button type="button" class="link" data-leave>Not ${esc(S.me.name)}? Change name</button>`;
const here = () => S.players.map(p => bauble(p)).join(' ');
const wait = (dog, title, text) => set(`<div class="peek">${dog}</div><div class="label result"><h1>${title}</h1><p>${text}</p></div>`, true);

const screens = {
  lobby() {
    if (!S.secretsDone) {
      // Keep anything half typed if someone else joins meanwhile.
      const draft = store.get(`agcp-draft-${S.pin}-${S.me.id}`, []);
      set(`<h1 class="on">Three secret questions</h1><p class="on">They come back later in the game, so be honest and a little bit silly. Nobody sees whose they are until then.</p><form class="label stack" id="secrets">${S.prompts.map((p, i) => `<label class="f">${esc(p)}<input maxlength="70" autocomplete="off" value="${esc(S.secrets[i] || draft[i] || '')}" required></label>`).join('')}<button class="btn">Done</button></form>${leave()}`);
      const inputs = [...main.querySelectorAll('input')];
      $('secrets').addEventListener('input', () => store.set(`agcp-draft-${S.pin}-${S.me.id}`, inputs.map(i => i.value)));
      $('secrets').addEventListener('submit', e => { e.preventDefault(); if (conn.send({ type: 'secrets', list: inputs.map(i => i.value) })) { editing = false; shown = ''; } });
      return;
    }
    set(`<div class="pair">${ava('happy')}${gracie('smug')}</div><div class="label result stack"><h1>You’re in, ${esc(S.me.name)}</h1><p>Your secrets are safe with us. For now.</p><p id="here">${here()}</p></div><button class="btn gold" id="startBtn" data-do="start" ${S.players.length < 2 ? 'disabled' : ''}>Everyone’s here, start!</button><button class="link" id="edit">Change my secrets</button>${leave()}`, true);
    $('edit').addEventListener('click', () => { editing = true; S.secretsDone = false; shown = ''; screens.lobby(); });
  },
  intro() { set(`<div class="on stack"><p><b>${S.kind === 'final' ? 'Last round' : `Round ${S.round} of ${S.rounds}`}</b></p><h1 style="font-size:48px">${esc(S.title)}</h1><p>${esc(S.how)}</p></div>`, true); },
  ready() {
    if (!S.song) return S.cued ? wait(ava('happy'), 'Listen!', 'Name the song. The answers will appear in a moment.') : wait(gracie('blep'), `${nm(S.dj)} is the DJ`, 'Get ready to name the song.');
    const card = `<div class="label stack"><p>Play this out loud</p><p class="song">${esc(S.song.title)}</p><p class="quiet">${esc(S.song.artist)}</p></div>`;
    if (S.cued) return set(`<p class="on"><b>Press play on your song!</b></p>${card}<p class="on">You don’t need to come back here. The answers appear on the TV by themselves, and the TV tells you when to stop the music.</p><button class="btn gold" data-do="wait">I need more time</button>${songLinks()}<button class="link" data-do="swap">Can’t find it? Give me another</button>`);
    set(`<p class="on"><b>You’re the DJ. Hide your screen!</b></p>${card}${songLinks()}<p class="on"><b>Tap one, then press play.</b> That’s all: a countdown starts on the TV and you don’t need to come back.</p><button class="link" data-do="playing">Playing it another way? Show the answers now</button><button class="link" data-do="swap">Can’t find it? Give me another</button><button class="link" data-do="skip">Skip my turn</button>`);
  },
  ask() {
    if (S.isDj) return set(`<div class="peek">${ava('happy')}</div><div class="label result"><h1>Nice tune</h1><p>Keep it playing until the TV says stop, and don’t mouth the words. You score if anyone gets it.</p></div><p class="on"><b>Stopped? Hide your screen and restart it:</b> ${esc(S.song.title)}, ${esc(S.song.artist)}</p>${songLinks()}`, true);
    if (S.isAuthor) return wait(gracie('smug'), 'This one’s yours', 'Look innocent. You score for everyone you fool.');
    const { q } = S;
    set(`<div class="label q">${esc(q.text)}${q.quote ? `<em>${esc(q.quote)}</em>` : ''}${S.kind === 'final' ? `<p class="quiet" style="font-size:18px;margin-top:8px">You bet ${fmt(S.bet)}</p>` : ''}</div>${q.options.map((o, i) => (q.people?.[i] === S.me.id ? '' : `<button class="opt o${i} ${S.mine === null ? '' : S.mine === i ? 'mine' : 'off'}" data-choice="${i}" ${S.mine === null ? '' : 'disabled'}>${q.people ? '' : `<span class="letter">${LETTERS[i]}</span>`}<span>${esc(o)}</span></button>`)).join('')}${S.mine !== null ? '<p class="on" style="text-align:center"><b>Locked in. Poker face, please.</b></p>' : ''}`);
  },
  hold() { set('<h1 class="on" style="text-align:center">Eyes on the TV…</h1>', true); },
  reveal() {
    const { q } = S, g = S.me.gain, ok = S.mine === q.correct;
    const title = S.isDj ? (g ? 'They got it!' : 'Nobody got it') : S.isAuthor ? (g ? 'You fooled them!' : 'They know you too well') : ok ? 'Yes!' : S.mine === null ? 'Too slow' : 'Not this time';
    set(`<div class="peek">${g > 0 ? ava('happy') : gracie(S.mine === null ? 'smug' : 'shock')}</div><div class="label result ${g < 0 ? 'bad' : ''}"><h1>${title}</h1>${g ? `<p class="gain">${g > 0 ? '+' : '−'}${fmt(Math.abs(g))}</p>` : ''}<p>${ok && !S.isDj ? '' : 'It was '}<b>${esc(q.options[q.correct])}</b></p></div>`, true);
  },
  standings() { set(`<div class="label"><h1>${S.me.rank === 1 ? 'You’re in the lead!' : `You’re ${['', '1st', '2nd', '3rd', '4th', '5th', '6th'][S.me.rank]}`}</h1>${S.players.map(p => `<div class="rank">${bauble(p)}<span>${esc(p.name)}</span><span>${fmt(p.score)}</span></div>`).join('')}</div>`, true); },
  dare() {
    const { id, text, done, prize } = S.dare, mine = id === S.me.id;
    if (done !== null) return wait(done ? ava('happy') : gracie('smug'), done ? 'Good human!' : 'No shame in it', done ? `${mine ? 'You' : nm(id)} earned ${prize} points.` : 'The dogs would have said no too.');
    if (!mine) return wait(gracie('smug'), `Dog dare for ${nm(id)}!`, 'Watch closely. Cheering is allowed.');
    set(`<div class="label result"><p><b>Dog dare!</b></p><h1 style="font-size:34px">${esc(text)}</h1></div><button class="btn gold" data-dare="1">I did it! +${prize}</button><button class="link" data-dare="0">I’d rather not</button>`, true);
  },
  gallery() { const p = S.picture; wait(gracie('smug'), `“${esc(p.word[0].toUpperCase() + p.word.slice(1))}”`, `by ${p.drawer === S.me.id ? 'you, the artist' : nm(p.drawer)}. Eyes on the TV.`); },
  award() { const a = S.award, mine = a.id === S.me.id; wait(mine ? ava('happy') : gracie('blep'), mine ? `You won ${esc(a.title)}!` : esc(a.title), mine ? esc(a.why) : `goes to ${nm(a.id)}. Give them a clap.`); },
  bet() {
    set(`<div class="on stack"><p>The last question is about</p><h1>${esc(S.topic)}</h1><p><b>Right: you win your bet. Wrong: you lose it.</b></p></div><div class="bets">${S.bets.map((b, i) => `<button class="label ${S.bet === b ? 'mine' : ''}" data-bet="${i}"><b>${fmt(b)}</b>${['Play it safe', 'A nibble', 'Half', 'The lot!'][i]}</button>`).join('')}</div>${S.bet !== null ? '<p class="on" style="text-align:center"><b>Bet placed.</b> You can still change it until everyone is in.</p>' : ''}`, true);
  },
  draw() {
    const d = S.draw;
    if (S.word) {
      set(`<div class="label word"><p class="quiet">Draw this for everyone</p><h1>${esc(S.word[0].toUpperCase() + S.word.slice(1))}</h1></div><div class="board"><canvas id="cv" aria-label="Draw here"></canvas></div><div class="tools">${[0, 6, 4, 7, 3, 2, 1, 8, 9, 10].map(i => `<button class="sw ${i === 0 ? 'on' : ''}" data-c="${i}" style="background:${DRAW_COLOURS[i]}" aria-label="${DRAW_COLOUR_NAMES[i]}"></button>`).join('')}<button class="tool" data-c="5">Rub</button><button class="tool" data-w>Thick</button><button class="tool" data-undo>Undo</button><button class="tool" data-clear>Clear</button></div>`);
      board = createBoard($('cv')); board.set(strokes);
      pad = createPad($('cv'), board, m => { strokes.push(m); conn.send(m); });
      return;
    }
    set(`<h1 class="on" style="font-size:29px">${nm(d.drawer)} is drawing</h1><div class="board"><canvas id="cv" aria-label="The drawing"></canvas></div>${S.gotIt ? `<div class="label result" style="padding:18px"><h1 style="font-size:34px">You got it!</h1><p class="gain">+${fmt(S.gotIt.pts)}</p><p>It’s <b>${esc(S.gotIt.word)}</b>. Don’t tell the others!</p></div>` : '<form class="guess" id="gf"><input id="g" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="Your guess" placeholder="What is it?"><button class="btn gold">Go</button></form>'}`);
    board = createBoard($('cv')); board.set(strokes);
    $('gf')?.addEventListener('submit', e => { e.preventDefault(); const t = $('g').value.trim(); if (t) conn.send({ type: 'guess', text: t }); $('g').value = ''; $('g').focus({ preventScroll: true }); });
  },
  drawReveal() {
    const d = S.draw, g = S.me.gain;
    set(`<div class="peek">${g ? ava('happy') : gracie('smug')}</div><div class="label result"><h1>${d.drawer === S.me.id ? (g ? `${d.got.length} got your drawing!` : 'A misunderstood genius') : g ? 'You got it!' : d.got.length ? 'Not this time' : 'Nobody got it'}</h1>${g ? `<p class="gain">+${fmt(g)}</p>` : ''}<p>It was <b>${esc(d.word)}</b></p></div>`, true);
  },
  final() {
    const won = S.me.rank === 1;
    const go = () => set(`<div class="pair">${ava('happy')}${gracie(won ? 'happy' : 'smug')}</div><div class="label result"><h1>${won ? 'You won!' : `You came ${['', '1st', '2nd', '3rd', '4th', '5th', '6th'][S.me.rank]}`}</h1><p class="gain">${fmt(S.me.score)}</p><p>${!S.me.score ? 'You bet the lot and the dogs ate it. Gracie says thank you, it was delicious.' : won ? 'Ava says you’re a very good human. You get first pick of the chocolates.' : 'Gracie says it’s the taking part that counts. She doesn’t mean it.'}</p></div>`, true);
    set('<h1 class="on" style="text-align:center">Eyes on the TV…</h1>', true);
    setTimeout(() => S?.phase === 'final' && go(), 5200);
  },
};

// ---------- Taps ----------
document.addEventListener('click', e => {
  if (!conn || !S) return;
  if (e.target.closest('[data-leave]')) { store.del('agcp-me'); editing = false; conn.close(); conn = null; S = null; $('net').classList.add('hidden'); pickName(); return; }
  if (e.target.closest('[data-cue]')) { conn.send({ type: 'cue' }); return; } // opening the song starts the countdown
  const c = e.target.closest('[data-choice]');
  if (c && !c.disabled) {
    if (conn.send({ type: 'answer', choice: Number(c.dataset.choice) })) { buzz(30); render({ ...S, mine: Number(c.dataset.choice) }); }
    return;
  }
  const da = e.target.closest('[data-dare]');
  if (da) { conn.send({ type: 'dare', ok: da.dataset.dare === '1' }); buzz(30); return; }
  const b = e.target.closest('[data-bet]');
  if (b) { conn.send({ type: 'bet', n: Number(b.dataset.bet) }); buzz(30); return; }
  const d = e.target.closest('[data-do]')?.dataset.do;
  if (d) {
    const slow = S.players.filter(p => p.connected && !p.ready).map(p => p.name);
    if (d === 'start' && slow.length && Date.now() - sure > 5000) { sure = Date.now(); e.target.textContent = `${slow.join(' and ')} still writing. Start anyway?`; return; }
    // Only the DJ can skip from a phone, and only their own turn. Everything else moves on by itself.
    if (d === 'skip' && Date.now() - sure > 4000) { sure = Date.now(); e.target.textContent = 'Tap again to skip your turn'; return; }
    conn.send({ type: d, at: at() });
    return;
  }
  if (!pad) return;
  const col = e.target.closest('[data-c]');
  if (col) { pad.setTool({ c: Number(col.dataset.c) }); main.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === col)); }
  const w = e.target.closest('[data-w]');
  if (w) { const thick = pad.tool().w !== 2; pad.setTool({ w: thick ? 2 : 1 }); w.classList.toggle('on', thick); }
  if (e.target.closest('[data-undo]')) { const id = board.lastId(); if (id !== null) { board.undo(id); strokes = strokes.filter(s => s.s !== id); conn.send({ type: 'undo' }); } }
  if (e.target.closest('[data-clear]')) { board.clear(); strokes = []; conn.send({ type: 'clear' }); }
});

function tickClock() {
  const el = $('clock');
  if (!el || !S) return;
  const sec = Math.ceil(clock.left(S) / 1000);
  if (S.phase === 'ready') el.classList.toggle('hidden', !S.cued && sec > 60);
  el.textContent = sec; el.classList.toggle('hot', sec <= 5);
}
setInterval(tickClock, 250);

// ---------- Start ----------
pin = (new URLSearchParams(location.search).get('pin') || '').replace(/\D/g, '').slice(0, 4);
const saved = store.get('agcp-me');
if (saved && saved.pin === pin) {
  fetch(`/api/rooms/${pin}`).then(r => (r.ok ? join(saved.name) : (store.del('agcp-me'), askPin()))).catch(() => askPin());
} else if (pin.length === 4) pickName(); else askPin();
