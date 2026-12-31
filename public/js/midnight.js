// New Year's Eve: counts down to the real midnight, whatever the game is doing, then sets off the (quiet) fireworks.
// To see it early, open /tv?midnight=30 and it pretends midnight is 30 seconds away.
const preview = Number(new URLSearchParams(location.search).get('midnight'));
const opened = Date.now(), today = new Date();
const target = preview > 0 ? opened + preview * 1000 : today.getMonth() === 11 && today.getDate() === 31 ? new Date(today.getFullYear() + 1, 0, 1).getTime() : null;
export const YEAR = today.getMonth() === 11 ? today.getFullYear() + 1 : today.getFullYear();

export const bottle = `<svg class="bottle" viewBox="0 0 120 330" aria-hidden="true"><g class="cork"><path d="M46 6q14-10 28 0l-3 16H49z" fill="#d9a066"/><path d="M49 20h22v20H49z" fill="#c08a52"/></g>
  <path d="M47 42h26v70c0 26 30 34 30 70v128q0 14-14 14H31q-14 0-14-14V182c0-36 30-44 30-70z" fill="#1f5b3a"/><path d="M47 42h26v58H47z" fill="#ffb52e"/><path d="M47 88h26v12H47z" fill="#e58a12"/><path d="M28 190c0-24 12-34 18-44v170H34q-6 0-6-8z" fill="#fff" opacity=".16"/>
  <path d="M17 204h86v72H17z" fill="#fff7e8"/><path d="M17 204h86v7H17zM17 269h86v7H17z" fill="#ffb52e"/><ellipse cx="60" cy="249" rx="13" ry="10" fill="#1c1820"/><g fill="#1c1820"><ellipse cx="43" cy="237" rx="5" ry="7"/><ellipse cx="54" cy="228" rx="5" ry="7.500"/><ellipse cx="66" cy="228" rx="5" ry="7.500"/><ellipse cx="77" cy="237" rx="5" ry="7"/></g></svg>`;
export const fizz = (n = 26) => Array.from({ length: n }, (_, i) => `<i class="fz" style="--x:${Math.round(Math.sin(i * 2.4) * (40 + (i * 23) % 190))}px;--y:${-(150 + (i * 47) % 300)}px;--s:${8 + (i * 5) % 14}px;--w:${(i * 31) % 420}ms"></i>`).join('');
export const pop = () => `<div class="popper" aria-hidden="true">${bottle}<div class="spray">${fizz()}</div></div>`;

const words = ms => { const m = Math.ceil(ms / 60000), h = Math.floor(m / 60); return h ? `${h} hr${h > 1 ? 's' : ''} ${m % 60} min` : `${m} minute${m === 1 ? '' : 's'}`; };
export const toMidnight = () => (target && target > Date.now() ? `${words(target - Date.now())} until midnight` : '');

function fireworks(canvas) {
  const g = canvas.getContext('2d'), W = canvas.width = 1280, H = canvas.height = 720, colours = ['#ffcf5a', '#ff6b8a', '#8fd0ff', '#7fd6a4', '#d9a6ff', '#fff7e8'];
  let bits = [], next = 0, last = performance.now();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  (function frame(t) {
    if (!canvas.isConnected) return;
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (t > next) {
      next = t + (calm ? 1500 : 380 + Math.random() * 420);
      const x = 120 + Math.random() * 1040, y = 70 + Math.random() * 330, c = colours[Math.floor(Math.random() * 6)], n = 70, r = 150 + Math.random() * 190;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, v = r * (i % 2 ? 1 : .6) * (.92 + Math.random() * .16); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c }); }
    }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = `rgba(0,0,0,${1 - .02 ** dt})`; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    bits = bits.filter(b => (b.life -= dt * .62) > 0);
    for (const b of bits) { b.vx *= .24 ** dt; b.vy = b.vy * .24 ** dt + 70 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.globalAlpha = b.life; g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, 1.5 + b.life * 2.6, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    requestAnimationFrame(frame);
  })(last);
}

// `on.pause()` stops the game just before; `on.tick()`, `on.party()` make the noise; `on.dogs` is the picture of the pair.
export function watch(stage, on) {
  if (!target) return;
  let shown = null, el = null, over = false;
  const timer = setInterval(() => {
    const left = target - Date.now(), s = Math.ceil(left / 1000);
    document.querySelectorAll('[data-tomid]').forEach(x => { x.textContent = toMidnight(); });
    if (left < -3600_000) { clearInterval(timer); return; } // the page was asleep: too late to shout
    if (left > 30_000 || over || s === shown) return;
    shown = s;
    if (!el) { el = document.createElement('div'); el.className = 'midnight'; stage.append(el); }
    if (left > 0) {
      on.pause();
      el.innerHTML = s > 10 ? `<p>Glasses up, everybody!</p><h1>${YEAR} in ${s}</h1><div class="duo">${on.dogs()}</div>` : `<div class="count">${s}</div>`;
      if (s <= 10) on.tick();
      return;
    }
    over = true; clearInterval(timer);
    el.innerHTML = `<canvas aria-hidden="true"></canvas><p>Happy New Year!</p><h1>${YEAR}</h1><div class="duo">${on.dogs()}</div>${pop()}<button class="btn gold">Back to the party</button><small>Quiet fireworks, for the dogs</small>`;
    fireworks(el.querySelector('canvas'));
    on.party();
    const close = () => { el?.remove(); el = null; on.done(); };
    el.querySelector('button').addEventListener('click', close);
    setTimeout(close, 90_000);
  }, 200);
}
