import { esc, fmt, LETTERS, store, bauble, clock, connect, countUp, createBoard, keepAwake, announce } from './common.js';
import { ava, gracie } from './dogs.js';
import { duo, strike } from './band.js';
import { audio, sfx, music, playTune, stopTune, BAND_NAMES } from './audio.js';
import { wrap } from './paper.js';
import { lights, snow, burst, dash, chase } from './sparkle.js';
import { tease } from './tease.js';
import { watch, toMidnight, pop } from './midnight.js';

const $ = id => document.getElementById(id);
const stage = $('stage'), screen = $('screen'), dogs = $('dogs'), over = $('over');
const KEY = 'agcp-tv';
let S = null, conn = null, board = null, strokes = [], shown = '', lastSec = null, before = {}, timers = [];

// ---------- Fit 1280 x 720 to whatever the TV is ----------
function fit() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `translate(${(innerWidth - 1280 * s) / 2}px, ${(innerHeight - 720 * s) / 2}px) scale(${s})`;
}
addEventListener('resize', fit); fit();
stage.insertAdjacentHTML('beforeend', lights());
let sleep;
const wake = () => { stage.classList.add('awake'); clearTimeout(sleep); sleep = setTimeout(() => stage.classList.remove('awake'), 3500); };
addEventListener('pointermove', wake); addEventListener('keydown', wake);

// ---------- What the dogs say ----------
const LINES = {
  home: [['a', 'A NEW YEAR! Is it here? Is it behind the sofa?', 'happy', 'smug'], ['g', 'My resolution is to be fed more. It is going well.', 'idle', 'smug'], ['a', 'You came! You CAME! Is one of you holding cheese?', 'happy', 'idle'], ['g', 'I was asleep. This had better be good.', 'happy', 'smug']],
  lobby: [['g', 'Tell Matt it started an hour ago. Then he might be on time.', 'happy', 'smug'], ['a', 'Is Shell here? Did she bring the BROWN BREAD?', 'happy', 'smug'], ['a', 'I brought my orange thing! Phones out, everyone.', 'toy', 'idle'], ['g', 'Take your time. I have a sofa to warm up.', 'idle', 'smug']],
  quiz: [['a', 'I know this one! Is it ball?', 'happy', 'idle'], ['g', 'I could tell you. I choose not to.', 'idle', 'smug'], ['a', 'Ooh. Think. Think. Squirrel. Think.', 'shock', 'idle'], ['g', 'Take a guess. It is what Ava does.', 'idle', 'smug'], ['a', 'No looking at other people’s phones. I can see you.', 'smug', 'idle'], ['g', 'I will accept bribes. Sausage based.', 'idle', 'smug'], ["a", "My tail has a theory. My tail is often wrong.", "happy", "smug"], ["g", "Do hurry. Some of us have a nap booked.", "idle", "smug"]],
  porkies: [['a', 'I never lie! I ate the brown bread! See?', 'happy', 'smug'], ['g', 'I have a very honest face. Look at it.', 'idle', 'smug'], ['a', 'It is true! Or it is not! I am so EXCITED!', 'happy', 'smug'], ['g', 'Would I lie to you? For a sausage, yes.', 'idle', 'smug'], ['g', 'I am not blinking. That is just how I sit.', 'idle', 'idle']],
  carol: [['a', 'This is my BEST playing.', 'happy', 'smug'], ['g', 'We rehearsed for nearly four minutes.', 'happy', 'smug'], ['g', 'Please hold your applause. And your ears.', 'idle', 'smug'], ["a", "I only know one note, but I know it LOUD.", "happy", "shock"], ["g", "The neighbours have been warned.", "idle", "smug"]],
  dj: [['a', 'TUUUUNE!', 'happy', 'happy'], ['g', 'Dancing is allowed. Dad dancing is encouraged.', 'happy', 'smug'], ['a', 'My tail is doing the beat!', 'happy', 'idle'], ["g", "I have heard worse. From Ava. This morning.", "shock", "smug"], ["a", "I am going to howl the chorus!", "happy", "shock"], ["g", "Someone is humming. Someone should stop.", "idle", "smug"], ["a", "Spin me round! Actually no, I get sick.", "shock", "idle"], ["g", "My paw is tapping. Tell no one.", "happy", "idle"]],
  ready: [['g', 'No pressure. We are only all staring at you.', 'idle', 'smug'], ['a', 'Turn it up! Turn it UP!', 'happy', 'idle'], ["a", "Is it the squeaky song? I love the squeaky song.", "happy", "idle"], ["g", "Take your time. In dog years, I have been waiting a week.", "idle", "smug"], ["a", "Do you need help? I have paws!", "happy", "smug"], ["g", "Somewhere, a volume button is being pressed the wrong way.", "idle", "smug"], ["a", "Quick, everyone, stretch your legs! I have four!", "happy", "idle"], ["g", "If an advert plays, we all pretend it is the song.", "idle", "smug"]],
  who: [['a', 'Somebody here has gone very quiet.', 'shock', 'smug'], ['g', 'I know who it is. I know everything.', 'idle', 'smug'], ['a', 'Look at their faces! LOOK AT THEIR FACES!', 'happy', 'idle'], ['g', 'I live with these people.', 'idle', 'smug'], ["a", "I would tell you, but I was promised brown bread.", "happy", "smug"], ["g", "One of you is sweating. I can smell it.", "shock", "smug"], ["a", "Was it me? I do lots of things!", "shock", "idle"], ["g", "Note who is suddenly checking their drink.", "idle", "smug"]],
  draw: [['a', 'Is it me? Is it my orange thing?', 'toy', 'idle'], ['g', 'Bold. Is that a leg?', 'idle', 'smug'], ['a', 'Beautiful. No idea what it is.', 'happy', 'idle'], ["g", "Have you ever seen one before?", "idle", "smug"], ["a", "Add a tail! Everything needs a tail!", "happy", "idle"]],
  bet: [['a', 'All in! ALL IN! I do not understand money!', 'happy', 'shock'], ['g', 'I once bet everything on an unattended trifle. No regrets.', 'shock', 'smug']],
  final: [['a', 'I cannot look. Tell me when it is over.', 'shock', 'shock'], ['g', 'Even I am sitting up for this one.', 'shock', 'idle']],
  all: [['a', 'Everybody got it! Treats for EVERYONE!', 'happy', 'happy'], ['g', 'All of you? I am suspicious.', 'happy', 'smug']],
  none: [['a', 'Nobody?! Oh, this is awkward.', 'shock', 'smug'], ['g', 'Remarkable. Not one of you.', 'shock', 'smug']],
  some: [['a', 'Good humans! The rest of you are also here.', 'happy', 'idle'], ['g', 'Some of you were paying attention.', 'idle', 'smug'], ['a', 'I got it wrong too, and I am still a good girl.', 'happy', 'idle'], ['g', 'Hm. Acceptable.', 'happy', 'smug'], ["a", "You were SO close. Or not. I was not looking.", "happy", "idle"], ["g", "I have seen better guesses from the postman.", "idle", "smug"], ["a", "If you got it wrong, I still love you. More, actually.", "happy", "idle"], ["g", "Confident. Wrong, but confident.", "idle", "smug"], ["a", "Right answers get a tummy rub! Who is first?", "happy", "shock"], ["g", "I would blame the wine.", "idle", "smug"], ["a", "Can we check that with a grown-up?", "shock", "smug"], ["g", "Some of you went to school, then.", "idle", "smug"]],
  djReveal: [["a", "Again! Play it AGAIN!", "happy", "happy"], ["g", "Give the DJ a biscuit. Then give me one.", "idle", "smug"], ["a", "I danced so hard I knocked something over.", "shock", "smug"], ["g", "You may turn it down now.", "idle", "smug"], ["a", "Best DJ EVER! Until the next one!", "happy", "idle"], ["g", "A bold choice. I would have picked something with barking.", "idle", "smug"]],
  fooled: [["g", "Lied to your faces. On New Year’s Eve. Superb.", "shock", "smug"], ["a", "I believed them! I believe EVERYONE!", "shock", "smug"], ["g", "And you thought you knew your own family.", "idle", "smug"], ["a", "Sneaky! Can you teach me to do that near the fridge?", "happy", "smug"]],
  caught: [["g", "Nobody was surprised. Nobody.", "idle", "smug"], ["a", "They KNOW you! That is love!", "happy", "happy"], ["g", "You may want to work on your poker face.", "idle", "smug"], ["a", "I knew! I knew! I did not know.", "happy", "smug"]],
  hold: [["a", "I cannot breathe. I am breathing very fast.", "shock", "shock"], ["g", "Nobody move. Except to pass me that biscuit.", "shock", "shock"]],
  finalReveal: [["a", "Somebody is RICH! Somebody is NOT!", "happy", "smug"], ["g", "Points have been eaten. They were delicious.", "shock", "smug"], ["a", "I ate the last biscuit. Was that the last biscuit?", "shock", "smug"]],
  standings: [['g', 'New year, new me. No, I have checked. Same me.', 'idle', 'smug'], ['a', 'My resolution is no more socks! Starting tomorrow! Late tomorrow!', 'happy', 'smug'], ['g', 'I will have whatever they are drinking.', 'happy', 'smug'], ['a', 'Winner throws the orange thing. Those are the rules.', 'toy', 'smug'], ['g', 'Whoever is losing, come here. I will sit on you.', 'idle', 'idle'], ['a', 'Is this a good time for a snack? It is always a good time.', 'happy', 'idle'], ['g', 'Somebody top up the drinks. And my bowl.', 'idle', 'smug']],
  drawn: [['a', 'It DID look like that! Sort of!', 'happy', 'happy'], ['g', 'I would hang that. In the shed.', 'happy', 'smug']],
  undrawn: [['g', 'We shall never speak of this drawing again.', 'shock', 'smug'], ['a', 'I still love it.', 'happy', 'idle']],
  end: [['g', 'That was the best party of the year. There was not much year left.', 'happy', 'smug'], ['a', 'BEST. PARTY. EVER. Again! Again!', 'happy', 'happy'], ['g', 'Well played. Now, about those leftovers.', 'happy', 'smug']],
};
const used = {};
function say(key, special = null) {
  const list = special ? [special] : LINES[key] || LINES.quiz;
  const n = special ? 0 : (used[key] = ((used[key] ?? Math.floor(Math.random() * list.length)) + 1) % list.length);
  const [who, text, a, g] = list[n];
  const band = S?.phase === 'gallery' ? 'critic' : !S || ['lobby', 'standings', 'award', 'final'].includes(S.phase) && a !== 'toy' ? 'cheers' : S?.kind !== 'carol' ? null : S.phase === 'intro' ? 'all' : ['ask', 'reveal'].includes(S.phase) ? S.tune?.band : null;
  dogs.innerHTML = `<p class="bubble label ${who}"><small>${who === 'a' ? 'Ava' : 'Gracie'}</small>${esc(text)}</p><div class="duo">${duo(a, g, band)}</div>`;
  dogs.querySelector(who === 'a' ? '.ava' : '.gracie').classList.add('talk');
}

// ---------- Home ----------
async function home(message = '') {
  S = null; shown = ''; conn?.close(); conn = null;
  music(false); stopTune();
  wrap(stage, 'lobby');
  $('top').innerHTML = ''; over.innerHTML = ''; $('controls').innerHTML = '';
  screen.className = '';
  $('air').innerHTML = snow();
  dogs.classList.add('enter', 'now'); say('home');
  const saved = store.get(KEY);
  let open = null;
  if (saved) { try { const r = await fetch(`/api/rooms/${saved.pin}`); if (r.ok) open = saved; else store.del(KEY); } catch {} }
  screen.innerHTML = `<div class="home"><h1>Ava & Gracie’s New Year Party</h1>
    <p>${message ? esc(message) : 'Put this page on the TV with the sound up. Everyone plays on their own phone.'}</p>
    <div class="acts">${open ? `<button class="btn gold" id="carry">Carry on with ${open.rehearsal ? 'the rehearsal' : 'the party'}</button>` : ''}
    <button class="btn ${open ? '' : 'gold'}" id="new">Start ${open ? 'a new' : 'the'} party</button><button class="btn" id="test">Quick rehearsal</button></div>
    <p>The rehearsal uses practice questions, so it won’t spoil the real ones.</p>${toMidnight() ? `<p class="tomid" data-tomid>${toMidnight()}</p>` : ''}</div>`;
  $('carry')?.addEventListener('click', () => { begin(); host(open); });
  $('new').addEventListener('click', () => { begin(); create(false); });
  $('test').addEventListener('click', () => { begin(); create(true); });
}
function begin() { audio.unlock(); keepAwake(); document.documentElement.requestFullscreen?.().catch(() => {}); }
async function create(rehearsal) {
  try {
    const r = await fetch('/api/rooms', { method: 'POST', body: JSON.stringify({ rehearsal }) });
    if (!r.ok) throw 0;
    const room = { ...(await r.json()), rehearsal };
    store.set(KEY, room);
    host(room);
  } catch { home('That didn’t work. Check the internet connection and try again.'); }
}
function host({ pin, hostKey, rehearsal }) {
  before = {};
  conn = connect(`/api/rooms/${pin}/ws?role=host&key=${hostKey}`, {
    onMessage(m) {
      if (m.type === 'state') render(m);
      if (m.type === 'strokes') { strokes = m.strokes; board?.set(strokes); }
      if (m.type === 'stroke') { strokes.push(m); board?.add(m); }
      if (m.type === 'undo') { strokes = strokes.filter(s => s.s !== m.s); board?.undo(m.s); }
      if (m.type === 'clear') { strokes = []; board?.clear(); }
    },
    onStatus(ok) { stage.querySelector('.netmsg')?.remove(); if (!ok) stage.insertAdjacentHTML('beforeend', '<div class="netmsg">Reconnecting… everyone’s points are safe</div>'); },
    onFatal(why) { store.del(KEY); home(why); },
  });
}

// ---------- Rendering ----------
const P = id => S.players.find(p => p.id === id);
const inkName = p => esc(p?.name || 'Someone');

const keyOf = () => `${S.phase}:${S.i}${S.cued ? ':cued' : ''}${S.dare ? `:${S.dare.done}` : ''}`;
function render(next) {
  const prev = S;
  S = next;
  const key = keyOf();
  const fresh = key !== shown;
  stage.classList.toggle('paused', S.pausedLeft !== null);
  veil();
  if (!fresh) return patch(prev);
  shown = key; lastSec = null;
  timers.forEach(clearTimeout); timers = [];
  over.innerHTML = ''; // no dogs left mid-gallop if someone skips
  const was = getComputedStyle(stage).getPropertyValue('--paper');
  wrap(stage, S.phase === 'lobby' ? 'lobby' : S.phase === 'final' ? 'quiz' : S.kind);
  if (prev && (S.phase === 'intro' || S.phase === 'final')) {
    over.innerHTML = `<div class="rip" style="--was:${was}"><i></i><i></i></div>`; sfx.rip();
    if (S.phase === 'intro') { over.innerHTML += dash() + pop(); timers.push(setTimeout(() => sfx.pop(), 780), setTimeout(() => sfx.woof(), 1300)); }
    timers.push(setTimeout(() => { over.innerHTML = ''; }, 3900));
    dogs.classList.toggle('now', S.phase === 'final');
    dogs.classList.remove('enter'); void dogs.offsetWidth; dogs.classList.add('enter');
  } else dogs.classList.remove('enter');
  board?.destroy(); board = null;
  screen.className = S.phase.startsWith('draw') ? 'wide' : '';
  $('top').innerHTML = topBar();
  const snowy = ['lobby', 'intro', 'standings', 'award', 'final'].includes(S.phase); // not while people are reading a question
  if (snowy !== !!$('air').firstChild) $('air').innerHTML = snowy ? snow() : '';
  screen.innerHTML = ({ lobby, intro, ready, ask, hold: ask, reveal: ask, standings, dare, gallery, award, bet, draw, drawReveal: draw, final })[S.phase]();
  if (S.phase === 'draw' || S.phase === 'drawReveal') { if (S.phase === 'draw' && prev && prev.i !== S.i) strokes = []; board = createBoard(screen.querySelector('canvas')); board.set(strokes); }
  if (S.phase === 'gallery') { board = createBoard(screen.querySelector('canvas')); board.set(S.picture.strokes); }
  if (S.chase) timers.push(setTimeout(squirrel, 5000));
  if (S.phase === 'lobby') drawQr();
  countUp(screen);
  const won = S.phase === 'reveal' ? S.players.some(p => p.choice === S.q.correct) : S.phase === 'drawReveal' && S.draw.got.length > 0;
  stage.classList.toggle('flash', !!won || S.phase === 'final');
  if (S.phase === 'award') timers.push(setTimeout(() => burst(stage, screen.querySelector('.rosette'), 20, 230), 500));
  if (S.dare?.done) burst(stage, screen.querySelector('.dare .bauble'));
  if (won) timers.push(setTimeout(() => burst(stage, screen.querySelector('.opt.yes, .easel .board')), 120));
  if (S.phase === 'final') for (const [n, ms] of [4900, 5600, 6400].entries()) timers.push(setTimeout(() => burst(stage, screen.querySelector('.plinth.r1 .bauble'), 22 + n * 4, 240), ms));
  controls();
  dogs.classList.remove('gone', 'hush');
  speak(prev);
  tidy();
  noise(prev);
  if (S.phase !== 'reveal') for (const p of S.players) if (S.phase === 'standings' || S.phase === 'lobby') before[p.id] = p.score;
}

function topBar() {
  if (S.phase === 'lobby') return '';
  const inRound = ['ask', 'hold', 'reveal', 'ready', 'draw', 'drawReveal'].includes(S.phase);
  const count = { quiz: 'Question', carol: 'Tune', porkies: 'Claim', dj: 'Song', who: 'Secret', draw: 'Drawing', final: '' }[S.kind];
  return `${inRound || S.phase === 'bet' ? `<b>${esc(S.title)}</b>${count ? `<span>${count} ${S.n} of ${S.of}</span>` : ''}` : ''}<span class="right">${S.rehearsal ? '<span class="badge">Rehearsal</span>' : ''}<span>Join with ${S.pin}</span>${['ask', 'draw', 'bet', 'ready'].includes(S.phase) || S.dare && S.dare.done === null ? '<span class="clock" id="clock"></span>' : ['intro', 'reveal', 'drawReveal', 'standings', 'gallery', 'award'].includes(S.phase) ? '<span class="badge">Next in <b id="nextIn"></b></span>' : ''}</span>`;
}

function patch(prev) {
  if (S.phase === 'lobby') {
    $('seats').innerHTML = seats();
    $('howto').textContent = howto();
    $('readyN').textContent = readyN();
    if (S.players.length > (prev?.players.length || 0)) sfx.join();
    controls();
  }
  if (S.phase === 'ask' || S.phase === 'bet') {
    const n = S.players.filter(p => p.done).length;
    if (n > prev.players.filter(p => p.done).length) sfx.lock();
    const f = $('folk'); if (f) f.innerHTML = folk();
  }
  if (S.phase === 'draw') {
    if (S.draw.got.length > prev.draw.got.length) sfx.join();
    $('side').innerHTML = side();
    tidy();
  }
}

function speak(prev) {
  let key = { lobby: 'lobby', intro: S.kind, ready: S.cued ? 'dj' : 'ready', ask: S.kind, standings: 'standings', bet: 'bet', draw: 'draw', final: 'end' }[S.phase];
  if (S.phase === 'reveal') { const here = S.players.filter(p => p.choice !== null), ok = here.filter(p => p.choice === S.q.correct).length; key = !ok ? 'none' : ok === S.waitingFor || ok === here.length && ok > 1 ? 'all' : 'some'; }
  if (S.phase === 'reveal') {
    if (S.kind === 'final') key = 'finalReveal';
    else if (S.kind === 'dj' && key === 'some') key = 'djReveal';
    else if (S.kind === 'who') key = (P(S.q.author)?.gain || 0) >= 600 ? 'fooled' : 'caught';
  }
  if (S.phase === 'hold') key = 'hold';
  if (S.phase === 'drawReveal') key = S.draw.got.length ? 'drawn' : 'undrawn';
  say(key, S.phase === 'final' ? null : tease(S));
  const words = { intro: `Round ${S.round}. ${S.title}. ${S.how}`, ask: S.q?.text, reveal: S.q && S.phase === 'reveal' ? `The answer was ${S.q.options[S.q.correct]}.` : '', standings: 'Scores so far.', dare: S.dare && `${P(S.dare.id)?.name}, your dare is: ${S.dare.text}`, award: S.award && `${S.award.title}: ${P(S.award.id)?.name}. ${S.award.why}`, final: 'Final scores.' }[S.phase];
  if (words) announce(words);
}

function noise(prev) {
  if (S.phase === 'ask' && S.tune && S.pausedLeft === null) playTune(S.tune, Math.max(0, (S.length - clock.left(S)) / 1000 - 1), (i, d, high) => S?.tune && strike(dogs, S.tune.band, i, d, high)); else stopTune();
  music(['lobby', 'intro', 'standings', 'bet'].includes(S.phase) && S.pausedLeft === null);
  if (!prev) return;
  if ((S.phase === 'ask' && !S.tune && S.kind !== 'dj') || S.phase === 'draw') sfx.go();
  if (S.phase === 'hold') sfx.drum(4.2);
  if (S.phase === 'reveal') S.players.some(p => p.choice === S.q.correct) ? sfx.right() : sfx.wrong();
  if (S.phase === 'drawReveal') S.draw.got.length ? sfx.right() : sfx.wrong();
  if (S.phase === 'dare') S.dare.done === null ? sfx.woof() : S.dare.done ? sfx.right() : sfx.wrong();
  if (S.phase === 'gallery') sfx.lock();
  if (S.phase === 'award') sfx.right();
  if (S.phase === 'final') { timers.push(setTimeout(() => sfx.drum(2.4), 2300), setTimeout(() => sfx.fanfare(), 4800), setTimeout(() => sfx.woof(), 6700), setTimeout(() => music(true), 9000)); }
}

// ---------- Screens ----------
const joinUrl = () => `${location.origin}/?pin=${S.pin}`;
function lobby() {
  return `<div class="lobby">
    <div class="label joinbox"><img id="qr" alt="QR code to join the game">
      <div><h1>One code. Everyone’s in.</h1>
        <ol class="steps"><li><b>1</b>Scan the code</li><li><b>2</b>Add your secrets</li><li><b>3</b>Tap start</li></ol>
        <div class="coderow"><div><p class="cap">Party code</p><p class="pin">${S.pin}</p></div>
          <button id="copyBtn">Copy join link</button></div></div></div>
    <p class="howto" id="howto">${howto()}</p>
    <div class="guests"><h2>Your players</h2>${S.rehearsal ? '<span class="tagline">Rehearsal</span>' : ''}<span class="tagline" id="readyN">${readyN()}</span></div>
    <div class="seats" id="seats">${seats()}</div></div>`;
}
const readyN = () => `${S.players.filter(p => p.secrets).length} ready`;
// Once one real person has joined a rehearsal, the other seats can be filled.
const howto = () => (S.players.length > 1 && S.players.every(p => p.secrets) ? 'Everyone’s ready! Tap start on any phone.' : 'When everybody’s ready, tap start on any phone.');
function seats() {
  const extra = S.players.filter(p => !S.names.includes(p.name));
  const all = [...S.names.map(n => S.players.find(p => p.name === n) || { empty: n }), ...extra];
  $('seats')?.classList.toggle('many', all.length > 4);
  return all.map(p => p.empty
    ? `<div class="seat empty"><span class="hole"></span><span><b>${esc(p.empty)}</b><small>Not here yet</small></span></div>`
    : `<button class="label seat ${p.secrets ? 'ok' : ''}" data-remove="${esc(p.id)}">${bauble(p)}<span><b>${esc(p.name)}</b><small>${!p.connected ? 'Phone asleep' : p.secrets ? 'Ready to play' : 'Writing secrets…'}</small></span>${p.secrets ? '<svg class="tick" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20"/><path d="M12 21l6 6 11-13"/></svg>' : ''}</button>`).join('');
}
function drawQr() { const q = qrcode(0, 'M'); q.addData(joinUrl()); q.make(); $('qr').src = q.createDataURL(6, 0); }

function intro() {
  return `<div class="intro"><span class="no">${S.kind === 'final' ? 'Last round' : `Round ${S.round} of ${S.rounds}`}</span><h1>${esc(S.title)}</h1><p>${esc(S.how)}</p></div>`;
}

function ready() {
  const dj = P(S.dj);
  if (S.cued) return `<div class="big-note"><div class="bars" aria-hidden="true">${'<i></i>'.repeat(12)}</div><h1>Listen!</h1><p>${inkName(dj)} is pressing play. Can you name the song? The answers appear when the countdown ends.</p></div>`;
  return `<div class="big-note">${bauble(dj || { name: '?', colour: '#777' })}<h1>${inkName(dj)} is the DJ</h1><p>Your song is on your phone. Tap <b>Spotify</b>, press play and turn it up. Everyone else, no peeking.</p></div>`;
}

// In "Who Said That?" show only a count: the one bauble that never lit up would give the author away.
const folk = () => (S.kind === 'who' ? '' : S.players.filter(p => p.id !== S.dj).map(p => (S.kind === 'final' && S.phase !== 'bet' ? `<span class="g">${bauble(p, p.done ? 'done' : '')}${fmt(p.bet)}</span>` : bauble(p, p.done ? 'done' : ''))).join('')) + (S.phase === 'hold' ? '' : `<span>${S.players.filter(p => p.done).length} of ${S.waitingFor} in</span>`);
// Who chose this answer. In "Who Said That?" the answers are people too, so spell it out.
function pickedBy(i) {
  const who = S.players.filter(p => p.choice === i);
  if (!who.length) return '';
  if (!S.q.people) return `<span class="who">${who.map(p => bauble(p)).join('')}</span>`;
  const names = who.map(p => esc(p.name));
  return `<span class="guessed">Guessed by<b>${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]}</b></span>`;
}
function ask() {
  const { q } = S, rev = S.phase === 'reveal';
  // Names don't get letters: A and D would look like Ashliegh and David.
  const letter = i => (rev && i === q.correct ? '<span class="letter" aria-label="Right answer">✓</span>' : q.people ? '' : `<span class="letter">${LETTERS[i]}</span>`);
  const opts = q.options.map((o, i) => `<div class="opt o${i} ${rev ? (i === q.correct ? 'yes' : 'no') : ''}">${letter(i)}<span>${esc(o)}</span>${rev ? pickedBy(i) : ''}</div>`).join('');
  let body;
  if (q.quote) body = `<p class="ask-for">${esc(q.text)}</p><p class="quote ${q.quote.length > 45 ? 'long' : ''}">${esc(q.quote)}</p>${rev ? `<p class="fact">That was ${inkName(P(q.author))}.</p>` : ''}`;
  else if (S.tune || S.kind === 'dj') body = rev
    ? `<h1 class="${q.options[q.correct].length > 28 ? 'long' : ''}">${esc(q.options[q.correct])}</h1>${q.fact ? `<p class="fact">${esc(q.fact)}${S.kind === 'dj' ? ` <b>${inkName(P(S.dj))}, stop the music!</b>` : ''}</p>` : ''}`
    : `<div class="bars" aria-hidden="true">${'<i></i>'.repeat(12)}</div><h1>${esc(q.text)}</h1><p class="ask-for">${S.tune ? `Performed by ${BAND_NAMES[S.tune.band]}` : `On the decks: ${inkName(P(S.dj))}`}</p>`;
  else body = `${S.phase === 'hold' ? '<p class="ask-for">And the answer is…</p>' : ''}<h1 class="${q.text.length > 95 ? (rev ? 'longest' : 'long') : rev && q.text.length > 50 ? 'long' : ''}">${esc(q.text)}</h1>${rev && q.fact ? `<p class="fact">${esc(q.fact)}</p>` : ''}`;
  const gains = S.players.filter(p => p.gain).sort((a, b) => b.gain - a.gain).map(p => `<span class="g">${esc(p.name)} ${p.gain > 0 ? '+' : '−'}${fmt(Math.abs(p.gain))}</span>`).join('');
  return `<div class="ask ${rev ? 'reveal' : ''}"><div class="label qbox">${body}</div><div class="opts">${opts}</div>${rev ? `<div class="folk gains">${gains || 'No points this time'}</div>` : `<div class="folk" id="folk">${folk()}</div>`}</div>`;
}

function standings() {
  return `<div class="scores"><h1>Scores so far</h1>${S.players.map((p, i) => `<div class="label row ${p.rank === 1 && p.score ? 'first' : ''}" style="animation-delay:${(S.players.length - i) * .13}s"><span class="pos">${p.rank}</span>${bauble(p)}<span>${esc(p.name)}</span><span class="pts" data-from="${before[p.id] || 0}" data-to="${p.score}">${fmt(p.score)}</span></div>`).join('')}</div>`;
}

function dare() {
  const p = P(S.dare.id), { done, text, prize } = S.dare;
  return `<div class="big-note dare"><span class="no">Dog dare!</span>${bauble(p || { name: '?', colour: '#777' })}<h1>${done === null ? esc(text) : done ? `Good human! +${prize}` : 'No dare, no shame'}</h1><p>${done === null ? `<b>${inkName(p)}</b>, you’re last, so this is yours. Do it for ${prize} points, then tap your phone.` : done ? `${inkName(p)} did it, and we all saw.` : `${inkName(p)} keeps their dignity. For now.`}</p></div>`;
}

function gallery() {
  const p = S.picture;
  return `<div class="gallery"><p class="cap">The Labra-doodle Gallery</p><div class="frame"><canvas aria-label="The drawing"></canvas></div><div class="label plaque"><b>${esc(p.word[0].toUpperCase() + p.word.slice(1))}</b><span>by ${inkName(P(p.drawer))}</span><small>Finger on phone, ${new Date().getFullYear()}</small></div></div>`;
}

function award() {
  const p = P(S.award.id), petals = Array.from({ length: 16 }, (_, i) => `<ellipse cx="150" cy="52" rx="27" ry="40" transform="rotate(${i * 22.5} 150 150)" fill="${i % 2 ? '#ffb52e' : '#ffcf5a'}"/>`).join('');
  return `<div class="award"><div class="rosette"><svg viewBox="0 0 300 390" aria-hidden="true"><path d="M104 220L70 380l44-26 30 34 14-150z" fill="#b52a68"/><path d="M196 220l34 160-44-26-30 34-14-150z" fill="#d9478a"/>${petals}<circle cx="150" cy="150" r="88" fill="#fff7e8"/></svg>${bauble(p || { name: '?', colour: '#777' })}</div><div><p>And the award for</p><h1>${esc(S.award.title)}</h1><p>goes to <b>${inkName(p)}</b></p><p class="label why">${esc(S.award.why)}</p></div></div>`;
}

// Ava sees a squirrel. There is nothing anyone can do.
function squirrel() {
  if (S?.phase !== 'ask' || S.pausedLeft !== null || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  over.innerHTML = chase(); sfx.woof();
  dogs.classList.add('gone');
  const bubble = dogs.querySelector('.bubble');
  if (bubble) { bubble.className = 'bubble label a'; bubble.innerHTML = '<small>Ava</small>SQUIRREL!!!'; }
  setTimeout(() => { if (bubble?.isConnected) { bubble.className = 'bubble label g'; bubble.innerHTML = '<small>Gracie</small>Every time. Carry on without her.'; } }, 1700);
  setTimeout(() => { over.innerHTML = ''; dogs.classList.remove('gone'); }, 5200);
}

// Nothing on the drawing screen may slip behind the dogs or their speech bubble: older guesses go first, then the bubble.
function tidy() {
  const list = screen.querySelector('.side .feed, .side .drawpts');
  if (!list) return;
  const bottom = () => list.getBoundingClientRect().bottom, top = sel => dogs.querySelector(sel)?.getBoundingClientRect().top ?? Infinity;
  dogs.classList.remove('hush');
  const scale = stage.getBoundingClientRect().width / 1280, bubble = $('dogs').querySelector('.bubble');
  const line = stage.getBoundingClientRect().top + (720 - 268) * scale;
  while (list.classList.contains('feed') && list.children.length > 1 && bottom() > line) list.firstChild.remove();
  if (bubble && bottom() > line - bubble.offsetHeight * scale - 8 * scale) dogs.classList.add('hush');
}

function bet() {
  return `<div class="big-note"><p>The last question is about</p><h1>${esc(S.topic)}</h1><p>Get it right and you win what you bet. Get it wrong and the dogs eat it. Choose on your phone.</p><div class="folk" id="folk">${folk()}</div></div>`;
}

function side() {
  const d = S.draw, drawer = P(d.drawer);
  if (S.phase === 'drawReveal') {
    const scored = S.players.filter(p => p.gain).sort((a, b) => b.gain - a.gain);
    return `<h1>${d.got.length ? `${d.got.length === S.players.length - 1 ? 'Everyone' : d.got.length === 1 ? 'One person' : `${d.got.length} people`} got it!` : 'Nobody got it'}</h1>${scored.length ? `<div class="drawpts">${scored.map(p => `<div>${bauble(p)}<span>${esc(p.name)}${p.id === d.drawer ? '<small>the artist</small>' : ''}</span><b>+${fmt(p.gain)}</b></div>`).join('')}</div>` : `<p>A brave effort by ${inkName(drawer)}.</p>`}`;
  }
  return `<h1>${inkName(drawer)} is drawing</h1><p>${d.got.length ? `${d.got.length} of ${S.players.length - 1} got it` : 'What is it? Guess on your phone'}</p><div class="feed">${d.feed.slice(-4).map(f => (f.got ? `<div class="yes">${inkName(P(f.id))} got it!</div>` : `<div>${inkName(P(f.id))}: ${esc(f.text)}</div>`)).join('')}</div>`;
}
function draw() {
  const d = S.draw;
  return `<div class="easel"><div><div class="board"><canvas aria-label="The drawing"></canvas></div><div class="blanks ${d.blanks.length > 12 ? 'long' : ''}">${d.word ? esc(d.word[0].toUpperCase() + d.word.slice(1)) : d.blanks.split(' ').map(w => `<span class="wd">${'<i></i>'.repeat(w.length)}</span>`).join('') + `<small>${d.blanks.split(' ').map(w => w.length).join(' and ')} letters</small>`}</div></div><div class="side" id="side">${side()}</div></div>`;
}

function final() {
  const by = S.players, top = by.filter(p => p.rank === 1);
  timers.push(setTimeout(() => { const v = $('verdict'); if (v) v.textContent = top.length > 1 ? 'It’s a tie at the top!' : `${top[0]?.name} wins!`; }, 5300));
  // Last place first, the winner after a drum roll.
  const order = [by[3], by[1], by[0], by[2], by[4], by[5]].filter(Boolean);
  const flakes = Array.from({ length: 26 }, (_, i) => `<i class="flake" style="left:${(i * 53) % 118}%;background:${['#ffb52e', '#fff7e8', '#8fd0ff', '#e2408a', '#4fb27c'][i % 5]};animation-duration:${3.5 + (i % 6) * .6}s;animation-delay:${5 + (i % 9) * .4}s"></i>`).join('');
  return `<div class="podium"><h1 id="verdict">And the winner is…</h1>${flakes}${order.map(p => `<div class="plinth r${p.rank}" style="animation-delay:${p.rank === 1 ? 4.8 : 1 + (4 - Math.min(4, p.rank)) * .6}s">${bauble(p)}<div>${esc(p.name)}</div><div class="block" style="height:${[0, 300, 220, 160, 110, 90, 80][p.rank]}px">${fmt(p.score)}</div></div>`).join('')}</div>`;
}

// ---------- Controls, pause and clock ----------
const at = () => `${S.i}:${S.phase}`;
const ICONS = {
  home: '<path d="M4 11.500 12 5l8 6.500M6.500 10v9h11v-9"/>',
  pause: '<path d="M8.500 6v12M15.500 6v12"/>',
  resume: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>',
  skip: '<path d="M6 6v12l9-6zM18 6v12" fill="currentColor"/>',
  mute: '<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500z" fill="currentColor"/><path d="M15.500 9q2.500 3 0 6M18 6.500q5 5.500 0 11"/>',
  muted: '<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
  full: '<path d="M5 9.500V5h4.500M14.500 5H19v4.500M19 14.500V19h-4.500M9.500 19H5v-4.500"/>',
};
function controls() {
  const b = [];
  if (S.phase === 'lobby') { if (S.players.length) b.push(['start', 'Start the game']); b.push(['home', 'Back to the first screen']); }
  else if (S.phase === 'final') b.push(['restart', 'Play again'], ['home', 'Finish']);
  else b.push([S.pausedLeft === null ? 'pause' : 'resume', S.pausedLeft === null ? 'Pause' : 'Carry on'], ['skip', 'Skip']);
  b.push(['mute', audio.muted ? 'Sound on' : 'Sound off']);
  if (!document.fullscreenElement) b.push(['full', 'Full screen']);
  $('controls').innerHTML = b.map(([a, t]) => (ICONS[a] ? `<button data-do="${a}" class="round" aria-label="${t}" title="${t}"><svg viewBox="0 0 24 24" aria-hidden="true">${a === 'mute' && audio.muted ? ICONS.muted : ICONS[a]}</svg></button>` : `<button data-do="${a}" class="btn gold">${t}</button>`)).join('');
  $('controls').className = S.phase === 'lobby' ? 'on up' : S.phase === 'final' ? 'on' : '';
}
stage.addEventListener('click', e => {
  const d = e.target.closest('[data-do]')?.dataset.do;
  if (e.target.closest('#copyBtn')) {
    const btn = e.target;
    navigator.clipboard?.writeText(joinUrl()).then(() => { btn.textContent = 'Copied!'; setTimeout(() => { btn.textContent = 'Copy join link'; }, 2000); }, () => {});
    return;
  }
  if (e.target.closest('#soundOn')) { audio.unlock(); setTimeout(() => { veil(); noise(null); }, 150); return; }
  const rem = e.target.closest('[data-remove]');
  if (rem) { if (rem.dataset.sure) conn.send({ type: 'remove', id: rem.dataset.remove }); else { rem.dataset.sure = 1; rem.querySelector('small').textContent = 'Click again to take them out'; } return; }
  if (!d) return;
  if (d === 'home') return home();
  if (d === 'mute') { audio.setMuted(!audio.muted); music(false); noise(null); return controls(); }
  if (d === 'full') { document.documentElement.requestFullscreen?.().catch(() => {}); return; }
  const slow = S.players.filter(p => p.connected && !p.secrets).map(p => p.name);
  const btn = e.target.closest('[data-do]');
  if (d === 'start' && slow.length && !btn.dataset.sure) { btn.dataset.sure = 1; btn.textContent = `${slow.join(' and ')} still writing. Start anyway?`; return; }
  conn.send({ type: d, at: at() });
});
document.addEventListener('fullscreenchange', () => S && controls());

let wasPaused = false;
function veil() {
  stage.querySelector('.veil')?.remove();
  if (!audio.ready) stage.insertAdjacentHTML('beforeend', '<div class="veil"><h1>Sound check</h1><button class="btn gold" id="soundOn">Turn the sound on</button></div>');
  else if (S.pausedLeft !== null) stage.insertAdjacentHTML('beforeend', '<div class="veil"><h1>Snack break</h1><p>Tap Carry on, on any phone, when you’re ready.</p></div>');
  if ((S.pausedLeft !== null) !== wasPaused) { wasPaused = S.pausedLeft !== null; controls(); if (keyOf() === shown) noise(null); }
}

function loop() {
  requestAnimationFrame(loop);
  const nextIn = $('nextIn');
  if (S && nextIn) nextIn.textContent = Math.ceil(clock.left(S) / 1000);
  const el = $('clock');
  if (!S || !el) return;
  const left = clock.left(S), sec = Math.ceil(left / 1000);
  if (sec === lastSec) return;
  if (S.phase === 'ready') el.classList.toggle('hidden', sec > 60); // only when time is getting short
  el.textContent = sec;
  el.classList.toggle('hot', sec <= 5 && S.pausedLeft === null);
  if (sec <= 5 && sec > 0 && lastSec !== null && S.pausedLeft === null && !S.tune && S.kind !== 'dj') sfx.tick();
  lastSec = sec;
}
requestAnimationFrame(loop);
home();

// ---------- Midnight ----------
watch(stage, {
  dogs: () => duo('happy', 'happy', 'cheers'),
  pause: () => { if (S && !['lobby', 'final'].includes(S.phase) && S.pausedLeft === null) conn?.send({ type: 'pause' }); stopTune(); },
  tick: () => sfx.tick(),
  party: () => { sfx.pop(); setTimeout(() => sfx.fanfare?.(), 500); setTimeout(() => playTune({ bpm: 105, band: 'bells', notes: 'C4 F4:1.5 F4:.5 F4 A4 G4:1.5 F4:.5 G4 A4 F4:1.5 F4:.5 A4 C5 D5:3 D5 C5:1.5 A4:.5 A4 F4 G4:1.5 F4:.5 G4 A4 F4:1.5 D4:.5 D4 C4 F4:3' }), 2200); },
  done: () => stopTune(),
});
