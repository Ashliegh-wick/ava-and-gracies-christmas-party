// Shared by the TV and the phones.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = n => Number(n || 0).toLocaleString('en-GB');
export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const store = {
  get(key, fallback = null) { try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },
  del(key) { try { localStorage.removeItem(key); } catch {} },
};

// A player's bauble: their colour and initial.
// Michelle and Matthew share an initial, so M names get two letters.
export const bauble = (p, extra = '') => { const two = /^m./i.test(p.name); return `<span class="bauble ${extra}${two ? ' two' : ''}" style="--c:${esc(p.colour)}" title="${esc(p.name)}">${esc(p.name.slice(0, two ? 2 : 1))}</span>`; };

// ---------- Server clock ----------
export const clock = {
  offset: 0,
  now() { return Date.now() + this.offset; },
  left(S) { return S.pausedLeft !== null ? S.pausedLeft : S.endsAt ? Math.max(0, S.endsAt - this.now()) : 0; },
};

// ---------- Live connection, with automatic reconnect ----------
export function connect(path, { onMessage, onStatus, onFatal }) {
  let ws, ping, timer, wait, heard = 0, tries = 0, closed = false;
  // A phone can lose its connection without noticing (after Spotify, or a Wi-Fi change). If a ping gets no reply, start again.
  const check = () => {
    if (closed || ws.readyState !== 1) return;
    const before = heard, mine = ws;
    mine.send('{"type":"ping"}');
    clearTimeout(wait);
    wait = setTimeout(() => { if (!closed && mine === ws && heard === before) { onStatus?.(false); tries = 0; open(); mine.close(); } }, 3500);
  };
  function open() {
    clearTimeout(timer);
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}${path}`);
    const mine = ws;
    mine.addEventListener('open', () => {
      tries = 0;
      onStatus?.(true);
      clearInterval(ping);
      ping = setInterval(check, 8000);
    });
    mine.addEventListener('message', ev => {
      if (mine !== ws) return;
      heard += 1;
      const msg = JSON.parse(ev.data);
      if (msg.type === 'pong') return;
      if (msg.now) clock.offset = msg.now - Date.now();
      onMessage(msg);
    });
    mine.addEventListener('close', ev => {
      if (mine !== ws || closed) return;
      clearInterval(ping);
      if (ev.code >= 4000) { closed = true; return onFatal?.(ev.reason || 'Disconnected'); }
      onStatus?.(false);
      timer = setTimeout(open, Math.min(5000, 400 * 2 ** tries++));
    });
  }
  open();
  // Coming back from Spotify or a locked screen: reconnect straight away rather than waiting.
  document.addEventListener('visibilitychange', () => { if (closed || document.visibilityState !== 'visible') return; if (ws.readyState > 1) { tries = 0; open(); } else check(); });
  return { send(obj) { if (ws.readyState === 1) { ws.send(JSON.stringify(obj)); return true; } return false; }, close() { closed = true; clearTimeout(timer); clearTimeout(wait); clearInterval(ping); ws.close(); } };
}

export function countUp(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const el of root.querySelectorAll('[data-from]')) {
    const from = Number(el.dataset.from), to = Number(el.dataset.to), t0 = performance.now() + 500;
    el.textContent = fmt(from);
    const go = t => { const k = Math.max(0, Math.min(1, (t - t0) / 1100)); el.textContent = fmt(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1 && el.isConnected) requestAnimationFrame(go); };
    requestAnimationFrame(go);
  }
}

// ---------- Drawing board (drawing round) ----------
// Drawings use a 1000 x 750 grid, so every screen scales the same picture to its own size.
export const DRAW_W = 1000;
export const DRAW_H = 750;
// Index = the colour number sent with each stroke (keep existing numbers stable; add new ones at the end).
// Every pen colour has at least 3:1 contrast on the white canvas (WCAG non-text contrast), so drawings read on a shared screen.
export const DRAW_COLOURS = ['#17151c', '#8950FF', '#166BFF', '#059669', '#E56A00', '#FFFFFF', '#E5484D', '#B58900', '#DB2777', '#8B5A2B', '#737B8C', '#0A8FD6'];
export const DRAW_COLOUR_NAMES = ['Black', 'Purple', 'Blue', 'Green', 'Orange', 'Eraser', 'Red', 'Gold', 'Pink', 'Brown', 'Grey', 'Sky blue'];
export const DRAW_COLOUR_ORDER = [0, 10, 9, 6, 4, 7, 3, 11, 2, 1, 8, 5]; // how the swatches are laid out: dark to light, rainbow, eraser last

export function createBoard(canvas) {
  const ctx = canvas.getContext('2d');
  let strokes = [];

  function size() {
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    redraw();
  }
  function paint(st) {
    const kx = canvas.width / DRAW_W;
    const ky = canvas.height / DRAW_H;
    ctx.strokeStyle = DRAW_COLOURS[st.c] || DRAW_COLOURS[0];
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = (st.w === 2 ? 22 : 7) * kx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const p = st.p;
    if (p.length === 1) {
      ctx.beginPath();
      ctx.arc(p[0][0] * kx, p[0][1] * ky, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(p[0][0] * kx, p[0][1] * ky);
    for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0] * kx, p[i][1] * ky);
    ctx.stroke();
  }
  function redraw() {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const st of strokes) paint(st);
  }
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  size();
  return {
    add(st) { strokes.push(st); paint(st); },
    keep(st) { strokes.push(st); }, // already painted locally by the drawer
    paint,
    undo(s) { strokes = strokes.filter(st => st.s !== s); redraw(); },
    clear() { strokes = []; redraw(); },
    set(all) { strokes = [...(all || [])]; redraw(); },
    lastId() { return strokes.length ? strokes[strokes.length - 1].s : null; },
    destroy() { ro.disconnect(); },
  };
}

// Lets the drawer draw with finger, pen or mouse. Sends point batches every 50 ms.
export function createPad(canvas, board, send) {
  let tool = { c: 0, w: 1 };
  let id = Date.now() % 100000;
  let current = null;
  let pending = [];
  let last = null;

  const pos = e => {
    const r = canvas.getBoundingClientRect();
    return [
      Math.round(Math.max(0, Math.min(DRAW_W, ((e.clientX - r.left) / r.width) * DRAW_W))),
      Math.round(Math.max(0, Math.min(DRAW_H, ((e.clientY - r.top) / r.height) * DRAW_H))),
    ];
  };
  function flush(done) {
    if (!current || (!pending.length && !done)) return;
    const pts = last && pending.length ? [last, ...pending] : pending.length ? pending : [last];
    const batch = { s: current, c: tool.c, w: tool.w, p: pts };
    board.keep(batch);
    send({ type: 'stroke', ...batch, done: !!done });
    last = pts[pts.length - 1];
    pending = [];
  }
  const timer = setInterval(() => flush(false), 50);

  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    canvas.setPointerCapture?.(e.pointerId);
    current = ++id;
    const p = pos(e);
    last = null;
    pending = [p];
    board.paint({ c: tool.c, w: tool.w, p: [p] });
  });
  canvas.addEventListener('pointermove', e => {
    if (!current) return;
    e.preventDefault();
    const p = pos(e);
    const prev = pending.length ? pending[pending.length - 1] : last;
    if (prev && Math.abs(prev[0] - p[0]) + Math.abs(prev[1] - p[1]) < 4) return;
    pending.push(p);
    if (prev) board.paint({ c: tool.c, w: tool.w, p: [prev, p] });
  });
  const end = () => {
    if (!current) return;
    flush(true);
    current = null;
    last = null;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') end(); });

  return {
    setTool(t) { tool = { ...tool, ...t }; },
    tool: () => tool,
    destroy() { clearInterval(timer); },
  };
}

// ---------- Keep the screen awake during a game (phones would otherwise lock) ----------
export function keepAwake() {
  if (!('wakeLock' in navigator)) return;
  let lock = null;
  const request = async () => {
    if (document.visibilityState !== 'visible' || lock) return;
    try {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => { lock = null; });
    } catch {}
  };
  document.addEventListener('visibilitychange', request);
  window.addEventListener('pointerdown', request, { once: true });
  request();
}

// ---------- Screen-reader announcements ----------
export function announce(text) {
  const el = document.getElementById('announce');
  if (!el) return;
  el.textContent = '';
  setTimeout(() => { el.textContent = text; }, 50);
}
