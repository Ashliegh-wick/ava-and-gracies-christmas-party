// The dogs notice things. Each entry looks at the screen and, if it applies, says something about a real person.
// [speaker, text, Ava's face, Gracie's face]
const pick = list => list[Math.floor(Math.random() * list.length)];
let said = [], about = '', heard = [];
// Like pick, but works through the whole list before repeating a joke.
const turn = (name, list) => { const left = list.map((l, i) => [l, `${name}${i}`]).filter(x => !heard.includes(x[1])); if (!left.length) heard = heard.filter(h => !h.startsWith(name)); const x = left.length ? pick(left) : [pick(list), '']; heard.push(x[1]); return x[0]; };

// ---------- The family ----------
// Only used when that person is playing. '' is for the dogs' own stories.
const FAMILY = {
  david: [['g', 'David is not asleep. He is resting his eyes. Loudly.', 'happy', 'smug'], ['a', 'David! David! Are you AWAKE? I will lick your face to check!', 'happy', 'smug'], ['g', 'If David nods off, nobody move. It is the best lap in the house.', 'idle', 'smug'], ['g', 'David will see in the New Year with his eyes closed. Like me.', 'happy', 'smug'], ['g', 'David and I share a hobby. It is lying down.', 'happy', 'smug']],
  ashliegh: [['g', 'Ash is not Tina Turner. We have all tried to tell her.', 'happy', 'smug'], ['a', 'Ash is SIMPLY THE LOUDEST!', 'happy', 'smug'], ['g', 'Somebody hide the hairbrush. Ash is about to do Tina.', 'shock', 'smug'], ['a', 'When Ash does Tina Turner I howl. That is called HARMONY!', 'happy', 'shock']],
  michelle: [['a', 'Shell has BROWN BREAD! With LURPAK! I mean, Shell has nothing! Look away!', 'shock', 'smug'], ['g', 'I sit next to Shell for her personality. And the brown bread and Lurpak.', 'happy', 'smug'], ['a', 'I love you all the same! But Shell has the Lurpak, so Shell is first!', 'happy', 'smug'], ['g', 'Shell, under the table. Usual place. Brown bread. Lurpak. Come alone.', 'shock', 'smug']],
  matthew: [['g', 'Matt is here, and it is still today. We are very proud.', 'happy', 'smug'], ['a', 'Matt was only a BIT late! He is getting SO good at it!', 'happy', 'smug'], ['g', 'Matt’s resolution is to be on time. He starts tomorrow. Around lunch.', 'happy', 'smug'], ['g', 'We told Matt this started an hour ago. That is why he is on time.', 'happy', 'smug']],
  '': [['a', 'Has anyone lost a sock? No reason! No reason at ALL!', 'shock', 'smug'], ['g', 'Ava is the national sock stealing champion. Count your feet.', 'happy', 'smug'], ['a', 'I did not steal your sock. I am looking after it. Forever.', 'happy', 'smug'], ['g', 'Whoever wins gets a kiss. Whoever loses gets a kiss. You are all getting a kiss.', 'happy', 'happy'], ['a', 'Gracie gives the most kisses in the WORLD! Shut your mouth when she does it!', 'happy', 'happy'], ['g', 'I have not kissed anybody for four minutes. Who is ready?', 'idle', 'happy']],
};
const here = (S, id) => S.players.some(p => p.id === id);
function family(S) {
  const all = Object.entries(FAMILY).filter(([id]) => !id || here(S, id)).flatMap(([id, lines]) => lines.map((line, i) => ({ key: `fam-${id}${i}`, line }))).filter(x => !heard.includes(x.key));
  if (!all.length) return null;
  const x = pick(all);
  heard.push(x.key);
  return x.line;
}
// The moments that were made for somebody.
function moment(S) {
  if (S.phase !== 'reveal' || S.kind === 'who' || S.kind === 'final') return null;
  if (S.kind === 'dj' && /Tina Turner/.test(S.q.fact) && here(S, 'ashliegh')) return turn('tina', [['g', 'By Tina Turner. Not by Ash. I know it is easy to get confused.', 'happy', 'smug'], ['a', 'ASH! They are playing YOUR song! Do the LEGS!', 'happy', 'smug']]);
  const slow = id => S.players.find(p => p.id === id && p.id !== S.dj && p.connected && p.choice === null);
  if (slow('david')) return turn('zzz', [['g', 'No answer from David. Somebody hold a mirror under his nose.', 'shock', 'smug'], ['a', 'DAVID! WAKE UP! There was a QUESTION!', 'shock', 'smug']]);
  if (slow('matthew')) return turn('tardy', [['g', 'Matt’s answer is on its way. It is just leaving the house now.', 'happy', 'smug'], ['a', 'Matt was late! But less late than LAST time!', 'happy', 'smug']]);
  return null;
}

function reveal(S) {
  const out = [], add = (key, who, ...lines) => out.push({ key, who, line: pick(lines) });
  const P = S.players, played = P.filter(p => p.id !== S.dj && p.id !== S.q.author), right = played.filter(p => p.choice === S.q.correct), wrong = played.filter(p => p.choice !== null && p.choice !== S.q.correct), late = played.filter(p => p.choice === null && p.connected);
  if (S.kind === 'final') {
    const rich = P.filter(p => p.gain > 0).sort((a, b) => b.gain - a.gain)[0], poor = P.filter(p => p.gain < 0).sort((a, b) => a.gain - b.gain)[0];
    if (poor) add('ate', poor.name, ['g', `${poor.name}’s points were delicious. A little salty. Those were the tears.`, 'shock', 'smug'], ['a', `${poor.name}! We ate your points! SORRY! They were SO good!`, 'happy', 'smug']);
    if (rich) add('rich', rich.name, ['a', `${rich.name} is RICH! ${rich.name}, I have always loved you!`, 'happy', 'smug']);
    return out;
  }
  if (S.kind === 'who') {
    const a = P.find(p => p.id === S.q.author);
    if (a && !right.length) add('liar', a.name, ['g', `${a.name} fooled every one of you. I am a little bit in love.`, 'shock', 'smug'], ['a', `${a.name}! You looked so INNOCENT!`, 'shock', 'smug']);
    if (a && right.length === played.length) add('book', a.name, ['g', `Of course it was ${a.name}. We all knew. The neighbours knew.`, 'happy', 'smug'], ['a', `${a.name}, your face told EVERYONE!`, 'happy', 'smug']);
    return out;
  }
  for (const p of played) {
    if (p.run <= -3) add('cold', p.name, ['g', `${p.name}, that is ${-p.run} wrong in a row. I am a dog and I knew that one.`, 'shock', 'smug'], ['a', `${-p.run} wrong in a row, ${p.name}! I still think you are the CLEVEREST!`, 'happy', 'smug'], ['g', `${p.name} has now lost ${-p.run} in a row. Somebody check for a pulse.`, 'shock', 'smug']);
    if (p.run >= 3) add('hot', p.name, ['g', `${p.name} has got ${p.run} in a row. Check their sleeves.`, 'idle', 'smug'], ['a', `${p.run} in a row! ${p.name} is a GENIUS! Genius, throw the ball!`, 'happy', 'smug'], ['g', `${p.run} in a row, ${p.name}. Nobody likes a show-off.`, 'idle', 'smug']);
    if (wrong.includes(p) && p.ms < 3500) add('hasty', p.name, ['g', `${p.name} was so fast. And so, so wrong.`, 'shock', 'smug'], ['a', `${p.name} did it like me! Run first, think NEVER!`, 'happy', 'smug']);
    if (right.includes(p) && p.ms < 3000) add('quick', p.name, ['g', `${p.name} got that in ${Math.max(1, Math.round(p.ms / 1000))} second${p.ms < 1500 ? '' : 's'}. Suspicious.`, 'idle', 'smug'], ['a', `${p.name} is faster than ME! And I once caught a sandwich mid-air!`, 'shock', 'idle']);
  }
  if (played.length > 2 && right.length === 1) add('only', right[0].name, ['g', `Only ${right[0].name} got that. The rest of you, look at your paws.`, 'shock', 'smug'], ['a', `${right[0].name} is the ONLY clever one! I am sitting next to ${right[0].name}!`, 'happy', 'smug']);
  if (played.length > 2 && wrong.length === 1 && right.length === played.length - 1) add('odd', wrong[0].name, ['g', `Everybody got that. Except ${wrong[0].name}. We do not need to dwell on it. ${wrong[0].name}.`, 'idle', 'smug'], ['a', `It is OK, ${wrong[0].name}. Sometimes I run into the patio door.`, 'happy', 'idle']);
  if (late.length) add('late', late[0].name, ['g', `${late[0].name} did not even answer. I respect that.`, 'idle', 'smug'], ['a', `${late[0].name} was too slow! Did you see a squirrel?`, 'happy', 'smug']);
  if (S.kind === 'dj' && !right.length) { const dj = P.find(p => p.id === S.dj); if (dj) add('dj', dj.name, ['g', `${dj.name}, nobody knew it. Please hand back the headphones.`, 'shock', 'smug']); }
  return out;
}

function drawn(S) {
  const artist = S.players.find(p => p.id === S.draw.drawer)?.name || 'Somebody', out = [];
  const odd = S.draw.feed.filter(f => f.text), f = odd.length && pick(odd), who = f && S.players.find(p => p.id === f.id)?.name;
  if (f && who) out.push({ key: 'odd-guess', who, line: pick([['g', `${who} guessed “${f.text}”. I want everyone to think about that.`, 'happy', 'smug'], ['a', `“${f.text}”! ${who}, I thought so TOO!`, 'happy', 'smug']]) });
  if (!S.draw.got.length) out.push({ key: 'bad-art', who: artist, line: pick([['g', `${artist}, I have left better pictures on the lawn.`, 'shock', 'smug'], ['a', `${artist}, I love it! What IS it? Do not tell me! What is it?`, 'happy', 'smug']]) });
  else if (S.draw.got.length === S.players.length - 1) out.push({ key: 'good-art', who: artist, line: pick([['a', `${artist} did an ART! Put it on the fridge! Near the Lurpak!`, 'happy', 'happy'], ['g', `Not bad, ${artist}. I have only two complaints.`, 'happy', 'smug']]) });
  return out;
}

function scores(S) {
  const [first, second] = S.players, last = S.players.at(-1), out = [];
  if (S.players.length < 2 || !first.score) return out;
  const gap = first.score - second.score;
  if (gap > 0 && gap <= 300) out.push({ key: 'close', who: first.name, line: ['a', `Only ${gap} points between ${first.name} and ${second.name}! I cannot LOOK!`, 'shock', 'smug'] });
  if (gap >= 1500) out.push({ key: 'far', who: first.name, line: ['g', `${first.name} is miles ahead. Somebody hide their phone.`, 'happy', 'smug'] });
  if (last.score < first.score) out.push({ key: 'last', who: last.name, line: pick([['g', `${last.name}, come and sit by me. We do not need points where we are going.`, 'idle', 'idle'], ['a', `${last.name} is last! That means ${last.name} needs the most cuddles! I am COMING!`, 'happy', 'smug']]) });
  return out;
}

const ready = S => { const n = S.players.find(p => p.id === S.dj)?.name; return n ? [{ key: 'deck', who: n, line: pick([['g', `${n} is in charge of the music. Lord help us.`, 'happy', 'smug'], ['a', `DJ ${n}! DJ ${n}! Play the one with the BARKING!`, 'happy', 'smug'], ['g', `Whatever ${n} plays, I shall leave the room slowly.`, 'idle', 'smug']]) }] : []; };

const reviews = S => {
  const p = S.picture, n = S.players.find(x => x.id === p.drawer)?.name || 'the artist';
  if (!p.strokes.length) return [['g', 'A blank canvas. Brave. Or they dropped the phone.', 'idle', 'smug'], ['g', `${n} has captured nothing. Perfectly.`, 'idle', 'smug']];
  return [
    ['g', `${n} works mostly in phone, using the wrong finger.`, 'idle', 'smug'], ['g', 'Haunting. Not on purpose, I think.', 'idle', 'smug'], ['g', `You can feel the pain. Mostly mine.`, 'happy', 'smug'],
    ['g', 'One of the great works of the last twenty minutes.', 'idle', 'smug'], ['g', `The Tate has called. They would like ${n} to stop.`, 'happy', 'smug'], ['a', 'I would lick this. That is my HIGHEST score!', 'happy', 'smug'],
    ['g', 'Priced at four million pounds, or one sausage.', 'idle', 'smug'], ['g', `Is it upside down? No? Oh, ${n}.`, 'happy', 'smug'],
    p.got ? ['a', `${p.got === 1 ? 'Somebody' : `${p.got} people`} knew what it was! It is basically a PHOTO!`, 'happy', 'smug'] : ['g', `Nobody guessed it. ${n} was simply ahead of their time.`, 'idle', 'smug'],
  ];
};

// Something to say about somebody, or null for one of the usual lines. Never the same joke twice running, and it shares the teasing out.
export function tease(S) {
  let list;
  const special = moment(S);
  if (special) return special;
  // Never while people are guessing whose secret it is: it could give someone away.
  if (S.phase === 'standings' ? Math.random() < .5 : ['ask', 'ready', 'intro', 'drawReveal'].includes(S.phase) && S.kind !== 'who' && S.kind !== 'final' && !S.tune && Math.random() < .22) { const line = family(S); if (line) return line; }
  if (S.phase === 'gallery') list = reviews(S).map(line => ({ key: line[1].slice(-24), who: '', line }));
  else if (S.phase === 'dare') {
    const n = S.players.find(p => p.id === S.dare.id)?.name || 'You';
    return S.dare.done === null ? turn('dare', [['g', `${n}, you are last. These are the rules. I made them up.`, 'happy', 'smug'], ['a', `${n}! ${n}! Do it! Do it! DO IT!`, 'happy', 'smug'], ['g', `No pressure, ${n}. We are all just staring at you.`, 'happy', 'smug']])
      : S.dare.done ? pick([['a', `BEST THING I HAVE EVER SEEN! Again, ${n}!`, 'happy', 'happy'], ['g', `I have seen some things, ${n}. That was one of them.`, 'happy', 'smug']]) : pick([['g', `Fair enough, ${n}. I never do what I am told either.`, 'happy', 'smug'], ['a', `That is OK, ${n}! I am scared of the hoover!`, 'happy', 'idle']]);
  }
  else if (S.phase === 'award') { const n = S.players.find(p => p.id === S.award.id)?.name || 'You'; return turn('award', [['a', `${n} won a THING! Can I chew it?`, 'happy', 'smug'], ['g', `Congratulations, ${n}. Try to look surprised.`, 'happy', 'smug'], ['a', `Speech! Speech! Shorter than that, ${n}!`, 'happy', 'happy'], ['g', `Well deserved, ${n}. I chose it myself.`, 'happy', 'smug'], ['g', `Clap for ${n}, everybody. My paws are busy.`, 'happy', 'smug'], ['a', `I would give it to ${n} TWICE!`, 'happy', 'smug']]); }
  else list = S.phase === 'reveal' ? reveal(S) : S.phase === 'drawReveal' ? drawn(S) : S.phase === 'standings' ? scores(S) : S.phase === 'ready' && !S.cued ? ready(S) : [];
  if (S.phase !== 'gallery' && Math.random() > .8) return null;
  const fresh = list.filter(x => !said.slice(-4).includes(x.key));
  const best = fresh.filter(x => x.who !== about);
  const x = pick(best.length ? best : fresh);
  if (!x) return S.phase === 'gallery' ? list[0].line : null;
  said.push(x.key); about = x.who;
  return x.line;
}
