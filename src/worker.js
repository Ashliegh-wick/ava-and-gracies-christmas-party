// Cloudflare Worker: serves the pages, and runs one Durable Object ("Room") per game PIN.
import { DurableObject } from 'cloudflare:workers';
import * as game from './game.js';

const ROOM_TTL_MS = 3 * 24 * 60 * 60 * 1000; // rooms delete themselves after 3 days
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const randomPin = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 9000 + 1000);
const randomKey = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const room = pin => env.ROOMS.get(env.ROOMS.idFromName(pin));

    if (url.pathname === '/api/rooms' && request.method === 'POST') {
      const { rehearsal } = await request.json().catch(() => ({}));
      for (let i = 0; i < 10; i++) {
        const pin = randomPin();
        const res = await room(pin).fetch('https://room/init', { method: 'POST', body: JSON.stringify({ pin, hostKey: randomKey(), rehearsal }) });
        if (res.status !== 409) return res;
      }
      return json({ error: 'Could not open a room, try again' }, 503);
    }
    let m = url.pathname.match(/^\/api\/rooms\/(\d{4})\/ws$/);
    if (m) {
      if (request.headers.get('Upgrade') !== 'websocket') return json({ error: 'Expected a WebSocket' }, 426);
      return room(m[1]).fetch(request);
    }
    m = url.pathname.match(/^\/api\/rooms\/(\d{4})$/);
    if (m) return room(m[1]).fetch('https://room/info');
    if (url.pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
    return env.ASSETS.fetch(request);
  },
};

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.state = null;
    ctx.blockConcurrencyWhile(async () => { this.state = (await ctx.storage.get('state')) || null; });
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"type":"ping"}', '{"type":"pong"}'));
  }

  live() { return this.state && Date.now() - this.state.createdAt < ROOM_TTL_MS; }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/init') {
      if (this.live()) return json({ error: 'PIN in use' }, 409);
      const body = await request.json();
      await this.ctx.storage.deleteAll();
      this.state = game.newRoom({ ...body, now: Date.now() });
      await this.save();
      return json({ pin: body.pin, hostKey: body.hostKey });
    }
    // One room, called "memory", only keeps the list of what has already been asked, so a second game gets fresh questions.
    if (url.pathname === '/seen') {
      let seen = (await this.ctx.storage.get('seen')) || [];
      if (request.method === 'POST') { const add = await request.json(); seen = [...seen.filter(t => !add.includes(t)), ...add].slice(-600); await this.ctx.storage.put('seen', seen); }
      return json(seen);
    }
    if (url.pathname === '/info') {
      if (!this.live()) return json({ exists: false }, 404);
      const here = this.connected();
      return json({ exists: true, phase: this.state.phase, names: game.NAMES, players: Object.values(this.state.players).map(p => ({ name: p.name, connected: here.has(p.id) })) });
    }
    if (url.pathname.endsWith('/ws')) {
      const refuse = reason => { // accept then close, so the page can show why
        const [client, server] = Object.values(new WebSocketPair());
        server.accept();
        server.close(4003, reason);
        return new Response(null, { status: 101, webSocket: client });
      };
      if (!this.live()) return refuse('This game has finished');
      let attachment;
      if (url.searchParams.get('role') === 'host') {
        if (url.searchParams.get('key') !== this.state.hostKey) return refuse('This is not the TV for that game');
        attachment = { role: 'host' };
      } else {
        const added = game.addPlayer(this.state, url.searchParams.get('name'), Date.now(), url.searchParams.get('bot') === '1');
        if (!added.ok) return refuse(added.error);
        attachment = { role: 'player', id: added.id };
      }
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server, [attachment.role]);
      server.serializeAttachment(attachment);
      if (attachment.role === 'host' && this.state.tvGone) game.resume(this.state, Date.now()); // the TV is back
      await this.save();
      queueMicrotask(() => {
        this.broadcast();
        if (this.state.draw) try { server.send(JSON.stringify({ type: 'strokes', strokes: this.state.draw.strokes })); } catch {}
      });
      return new Response(null, { status: 101, webSocket: client });
    }
    return json({ error: 'Not found' }, 404);
  }

  connected(except) {
    const ids = new Set();
    for (const ws of this.ctx.getWebSockets('player')) {
      if (ws === except || ws.readyState > 1) continue;
      ids.add(ws.deserializeAttachment()?.id);
    }
    return ids;
  }

  async webSocketMessage(ws, raw) {
    if (!this.state) return;
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (!msg || typeof msg !== 'object') return;
    const { role, id } = ws.deserializeAttachment() || {};
    const s = this.state;
    const now = Date.now();
    let changed = false;

    // Anyone can start, pause or skip: it's a living room, not a studio.
    switch (msg.type) {
      case 'start': changed = s.phase === 'lobby' && game.start(s, now, s.rehearsal ? [] : await this.memory()); break;
      case 'pause': changed = game.pause(s, now); break;
      case 'resume': changed = game.resume(s, now); break;
      // The step number stops two people pressing Next together from skipping twice.
      case 'skip': changed = msg.at === `${s.i}:${s.phase}` && now - (s.enteredAt || 0) > 700 && game.skip(s, now); break; // and ignore double taps
      case 'restart': if (role === 'host') { game.restart(s); changed = true; } break;
      case 'remove':
        if (role === 'host' && game.removePlayer(s, msg.id)) {
          for (const p of this.ctx.getWebSockets('player')) if (p.deserializeAttachment()?.id === msg.id) p.close(4001, 'You were taken out of the game. Tap your name to come back.');
          changed = true;
        }
        break;
    }
    if (role === 'player') {
      switch (msg.type) {
        case 'secrets': changed = game.setSecrets(s, id, msg.list); break;
        case 'answer': changed = game.answer(s, id, msg.choice, now); break;
        case 'bet': changed = game.bet(s, id, msg.n); break;
        case 'playing': changed = game.djPlaying(s, id, now); break;
        case 'swap': changed = game.djSwap(s, id, now); break;
        case 'dare': changed = game.dareDone(s, id, msg.ok === true, now); break;
        case 'cue': changed = game.djCue(s, id, now); break;
        case 'wait': changed = game.djCue(s, id, now, false); break;
        case 'guess': {
          const r = game.guess(s, id, msg.text, now);
          if (r === 'wrong') ws.send('{"type":"wrong"}');
          changed = r !== 'ignored';
          break;
        }
        case 'stroke': case 'undo': case 'clear': return this.onDrawing(ws, id, msg);
      }
      if (changed && ['answer', 'bet', 'guess'].includes(msg.type) && game.everyoneDone(s, this.connected())) game.advance(s, now);
    }
    if (changed) { await this.save(); this.broadcast(); }
  }

  // Pen strokes go straight to the other screens, without sending the whole game each time.
  async onDrawing(ws, id, msg) {
    const s = this.state, d = s.draw;
    if (s.phase !== 'draw' || s.pausedLeft !== null || game.step(s).drawer !== id) return;
    let out;
    if (msg.type === 'stroke') {
      const p = (Array.isArray(msg.p) ? msg.p.slice(0, 200) : []).filter(q => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite)).map(([x, y]) => [Math.max(0, Math.min(1000, Math.round(x))), Math.max(0, Math.min(750, Math.round(y)))]);
      if (!p.length || d.strokes.reduce((n, st) => n + st.p.length, 0) > 6000) return;
      const st = { s: Number(msg.s) | 0, c: Math.max(0, Math.min(11, Number(msg.c) | 0)), w: Number(msg.w) === 2 ? 2 : 1, p };
      d.strokes.push(st);
      out = { type: 'stroke', ...st };
    } else if (msg.type === 'undo') {
      const last = d.strokes.at(-1)?.s;
      if (last === undefined) return;
      d.strokes = d.strokes.filter(st => st.s !== last);
      out = { type: 'undo', s: last };
    } else {
      d.strokes = [];
      out = { type: 'clear' };
    }
    const data = JSON.stringify(out);
    for (const other of this.ctx.getWebSockets()) if (other !== ws) try { other.send(data); } catch {}
    if (msg.type !== 'stroke' || msg.done) await this.ctx.storage.put('state', s);
  }

  async webSocketClose(ws) { try { ws.close(); } catch {} await this.onLeave(ws); }
  async webSocketError(ws) { await this.onLeave(ws); }
  async onLeave(ws) {
    if (!this.state) return;
    // If the TV goes, wait for it. It carries on by itself when it's back.
    const wasTv = ws.deserializeAttachment()?.role === 'host';
    if (wasTv && !this.ctx.getWebSockets('host').some(w => w !== ws && w.readyState === 1) && game.pause(this.state, Date.now())) { this.state.tvGone = true; await this.save(); }
    this.broadcast(ws); // a phone going to sleep never skips anyone's turn: the clock does that
  }

  async alarm() {
    if (!this.state) return;
    if (!this.live()) {
      for (const ws of this.ctx.getWebSockets()) ws.close(4002, 'This game has finished');
      await this.ctx.storage.deleteAll();
      this.state = null;
      return;
    }
    if (game.tick(this.state, Date.now())) { await this.save(); this.broadcast(); }
    else await this.schedule();
  }

  async schedule() { await this.ctx.storage.setAlarm(game.nextWake(this.state) ?? this.state.createdAt + ROOM_TTL_MS); }
  async memory(add) {
    try { return await (await this.env.ROOMS.get(this.env.ROOMS.idFromName('memory')).fetch('https://room/seen', add ? { method: 'POST', body: JSON.stringify(add) } : undefined)).json(); } catch { return []; }
  }
  async save() {
    const asked = this.state.asked || [], done = this.state.noted || 0;
    if (asked.length < done) this.state.noted = 0;
    else if (asked.length > done) { this.state.noted = asked.length; if (!this.state.rehearsal) this.ctx.waitUntil(this.memory(asked.slice(done))); }
    await this.ctx.storage.put('state', this.state); await this.schedule();
  }

  broadcast(except) {
    if (!this.state) return;
    const now = Date.now();
    const here = this.connected(except);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except) continue;
      const a = ws.deserializeAttachment() || {};
      try { ws.send(JSON.stringify(a.role === 'host' ? game.hostView(this.state, here, now) : game.playerView(this.state, a.id, here, now))); } catch {}
    }
  }
}
