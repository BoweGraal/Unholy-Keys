/*  Unholy Keys — Live Relay Server
    Handles rooms, note events, video sync, chat, avatar positions.
    Deploy to Railway/Render free tier.

    Everything a client sends is untrusted. The performer may relay performance
    events; audience members may only chat and move. Nothing a viewer sends is
    forwarded unless it is one of those two message types, rebuilt field by field. */

var WebSocket = require("ws");
var http = require("http");
var fs = require("fs");
var path = require("path");
var YT = require("./ytcharts.js");
/* a YouTube video's real title (YouTube's oEmbed), cached; null if it can't be had in a couple of seconds */
var YTT = {};
function ytTitle(id, cb) {
  if (YTT[id]) return cb(YTT[id]);
  var done = false, fin = function(t) { if (done) return; done = true; if (t) YTT[id] = t; cb(t || null); };
  try {
    var rq = require("https").get({ hostname: "www.youtube.com", path: "/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id), headers: { "User-Agent": "UnholyKeys/1.0" }, timeout: 2500 }, function(res) {
      var b = ""; res.setEncoding("utf8"); res.on("data", function(c) { if (b.length < 20000) b += c; });
      res.on("end", function() { try { var j = JSON.parse(b); fin(String(j.title || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 100)); } catch (e) { fin(null); } });
    });
    rq.on("timeout", function() { rq.destroy(); fin(null); }); rq.on("error", function() { fin(null); });
  } catch (e) { fin(null); }
  setTimeout(function() { fin(null); }, 3000);
}
var PORT = process.env.PORT || 8080;
var rooms = {};
var STARTED = Date.now();
var STREAM_BYTES = 0;   /* stream data sent to viewers since the server started (counts toward the host's bandwidth allowance) */

/* ── HTTP side ──────────────────────────────────────────────────────────────
   /health  JSON status, so you can check a deployed server from any browser.
   Anything else serves the app's own pages from the folder above this one when
   they are there (they are when you run it locally; on Railway/Render only this
   folder is deployed, so those requests simply 404). Serving the pages over
   http:// instead of opening the files directly also keeps the Bit Crush effect
   working, which browsers block on file:// pages. */
var WEB_ROOT = path.resolve(__dirname, "..");
var TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".gif": "image/gif", ".svg": "image/svg+xml", ".ico": "image/x-icon",
  ".wav": "audio/wav", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".ogg": "audio/ogg", ".flac": "audio/flac", ".aac": "audio/aac", ".opus": "audio/ogg", ".md": "text/plain; charset=utf-8" };
/* the practice songs in /songs, for dance practice's song list (GitHub Pages can't list a folder, so the
   page asks GitHub's API there; when the pages come from this server it asks here) */
var SONG_EXT = /\.(mp3|ogg|m4a|wav|flac|aac|opus)$/i;
function songList() {
  try { return fs.readdirSync(path.join(WEB_ROOT, "songs")).filter(function(f) { return SONG_EXT.test(f) && f.charAt(0) !== "."; }).sort(); }
  catch (e) { return []; }
}
function health() {
  var viewers = 0; Object.keys(rooms).forEach(function(k) { viewers += rooms[k].viewers.size; });
  /* version and host: which server this is (the pages show "Render" or "self-hosted" from it) */
  return { ok: true, service: "unholy-keys-relay", version: VERSION, host: HOSTED, name: HOST_NAME, rooms: Object.keys(rooms).length, viewers: viewers,
    uptimeSeconds: Math.round((Date.now() - STARTED) / 1000), node: process.version,
    streamMBSentSinceStart: Math.round(STREAM_BYTES / 1e5) / 10,
    /* real-time health: game messages sent (before compression), snapshots skipped for backed-up connections,
       and how late the server's timers run (p99 over the last minute; under ~20 ms is smooth, 50+ means it's overloaded) */
    clientErrors: ERRS.n, recentErrors: ERRS.list.slice(-5).map(function(e) { return e.at.slice(5, 16) + " " + e.p + " " + e.s + ":" + e.l + " " + e.m; }), movesCapped: NET.capped || 0,
    gameMsgs: NET.msgs, gameMBRaw: Math.round(NET.out / 1e5) / 10, snapshotsSkipped: NET.skipped, compression: "permessage-deflate",
    loopLagMs: LAG ? { mean: Math.round(LAG.mean / 1e5) / 10, p99: Math.round(LAG.percentile(99) / 1e5) / 10, max: Math.round(LAG.max / 1e5) / 10 } : null };
}
var ERRS = { n: 0, list: [], ips: {} };
var LAG = null; try { LAG = require("perf_hooks").monitorEventLoopDelay({ resolution: 2 }); LAG.enable(); setInterval(function() { LAG.reset(); }, 60000).unref(); } catch (e) {}
var STUDIO = require("./studio-commit.js");
var server = http.createServer(function(req, res) {
  var url = (req.url || "/").split("?")[0];
  if (url === "/err" && req.method === "POST") {   /* a game page's error (window.onerror): kept in a short list for /health and the log */
    var ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0], eb = "";
    var lim = ERRS.ips[ip] || (ERRS.ips[ip] = { n: 0, t: Date.now() }); if (Date.now() - lim.t > 3600000) { lim.n = 0; lim.t = Date.now(); }
    req.on("data", function(c) { if (eb.length < 4000) eb += c; });
    req.on("end", function() { res.writeHead(204, { "Access-Control-Allow-Origin": "*" }); res.end(); if (++lim.n > 20) return;
      try { var e = JSON.parse(eb); var rec = { at: new Date().toISOString(), m: str(e.m, 300), s: str(e.s, 80), l: e.l | 0, c: e.c | 0, p: str(e.p, 40), ua: str(e.ua, 120), st: str(e.st, 600) };
        ERRS.list.push(rec); if (ERRS.list.length > 60) ERRS.list.shift(); ERRS.n++; console.log("[client error]", rec.p, rec.s + ":" + rec.l, rec.m); } catch (x) {} });
    return;
  }
  if (url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" });
    return res.end(JSON.stringify(health()));
  }
  if (YT.handle(req, res, url)) return;
  if (STUDIO.handle(req, res, url)) return;   /* the art studio's "Add to the game" button (see studio-commit.js) */   /* YouTube song charts for dance practice (see ytcharts.js) */
  if (url === "/songs/list.json") {
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-cache" });
    return res.end(JSON.stringify(songList()));
  }
  var rel;
  try { rel = decodeURIComponent(url); } catch (e) { res.writeHead(400); return res.end("Bad request"); }
  if (rel === "/") rel = "/index.html";
  var file = path.resolve(WEB_ROOT, "." + rel);
  var ext = path.extname(file).toLowerCase();
  var inside = file.indexOf(WEB_ROOT + path.sep) === 0;
  var hidden = /[\\/](\.|node_modules[\\/]|server[\\/])/.test(file.slice(WEB_ROOT.length));
  if (req.method !== "GET" || !inside || hidden || !TYPES[ext]) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not found"); }
  fs.readFile(file, function(err, data) {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": TYPES[ext], "Cache-Control": "no-cache" });
    res.end(data);
  });
});
/* Text messages stay capped at 16 KB (checked per message below); binary stream packets can be larger (video keyframes). */
/* compression (permessage-deflate): every browser supports it. Game messages repeat almost the same text 10-20 times a
   second, so keeping each connection's compression memory (context takeover) shrinks them about 5x (1.75x without).
   Level 1 = fastest; a 8 KB window and memLevel 7 keep it to roughly 50 KB per connection. Small messages (positions)
   still compress well with the shared memory, so the threshold is low. The live audio/visual stream is sent uncompressed. */
var wss = new WebSocket.Server({ server: server, maxPayload: 256 * 1024,
  perMessageDeflate: process.env.WS_DEFLATE === "0" ? false : { zlibDeflateOptions: { level: 1, memLevel: 7 }, zlibInflateOptions: { chunkSize: 16 * 1024 }, serverMaxWindowBits: 13, clientMaxWindowBits: 13, threshold: 48, concurrencyLimit: 16 } });

var MAX_VIEWERS = 200;
var KQ_MAX = 8;   /* Key Quest: players in a room (the host too; bots don't count) */
function kqHumans(r) { var n = 0; r.viewers.forEach(function(v) { if (!v.ws.bot) n++; }); return n; }
/* The stored video message is from when the performer last sent it. A viewer joining now
   should start where the video is now, so move the time on by however long it has been playing. */
function liveVideo(r) {
  if (!r.video) return null;
  var v = Object.assign({}, r.video);
  if (v.action === "play" && typeof v.time === "number" && r.videoAt)
    v.time = v.time + ((Date.now() - r.videoAt) / 1000) * (typeof v.rate === "number" && v.rate > 0 ? v.rate : 1);
  return v;
}
var PERFORMER_TYPES = { tvpos: 1, av: 1, cal: 1, band: 1, "song-on": 1, note: 1, inst: 1, state: 1, info: 1, video: 1, stream: 1, "perf-name": 1, "show-fx": 1, "perf-pos": 1, "perf-chat": 1, "song-part": 1, "pl-state": 1, solo: 1, pluck: 1 };

/* ── Live sound/visual stream ──
   The performer sends binary packets: byte 0 is the kind (1 = audio, 2 = visuals), the rest is
   opaque to the server. They go to every viewer as-is. A viewer whose connection is backing up
   skips visual packets first, then audio, so one slow phone never slows the show for anyone else. */
var MAX_BUFFER_VISUAL = 512 * 1024, MAX_BUFFER_AUDIO = 2 * 1024 * 1024;
function relayStream(ws, data) {
  if (ws.role !== "performer" || !ws.room || !rooms[ws.room] || rooms[ws.room].performer !== ws) return;
  if (!data || data.length < 2 || !allow(ws, "stream", 300, 150)) return;
  var kind = data[0], r = rooms[ws.room];
  if (kind !== 1 && kind !== 2) return;
  var limit = kind === 1 ? MAX_BUFFER_AUDIO : MAX_BUFFER_VISUAL;
  r.viewers.forEach(function(v) {
    if (v.ws.readyState !== 1 || v.ws.bufferedAmount > limit) return;
    try { v.ws.send(data, { binary: true, compress: false }); r.bytesOut = (r.bytesOut || 0) + data.length; STREAM_BYTES += data.length; } catch (e) {}
  });
}

/* a room code: four letters, leaving out ones easy to mix up (I, L, O); about 280,000 codes */
var CODE_LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ";
function genCode() {
  var code;
  do { code = ""; for (var i = 0; i < 4; i++) code += CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]; } while (rooms[code]);
  return code;
}
var PERFORMER_GRACE = 60000;   /* how long a room waits for its performer to reconnect */
function genId() { return Math.random().toString(36).substring(2, 10); }

function str(v, max) { return (typeof v === "string" ? v : "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max); }
function color(v) { return (typeof v === "string" && /^#[0-9a-fA-F]{3,8}$/.test(v)) ? v : "#D354A0"; }
function unit(v) { v = +v; return isFinite(v) ? Math.max(0, Math.min(1, +v.toFixed(3))) : null; }

/* ── the Applause-o-meter (the performer rewards track): when a song ends with someone performing it, everyone gets 6 s to
   applaud. Each person's taps fill their share (36 taps = full, 60 at most counted); the meter is the average of the real people
   in the room (not the performers). Bots clap too, by how much the performer played: they lift it to Loud at most (0.59).
   The performer's own page turns the final level into XP. "Performing" = on stage, playing in at least half the song's
   10-second windows (3 at least), the song 45 s or longer. ── */
var CLAPAT = [0, 0.2, 0.4, 0.6, 0.8, 0.95];
function clapLv(f) { var k = 0; for (var i = 0; i < CLAPAT.length; i++) if (f >= CLAPAT[i]) k = i; return k; }
function stageAct(r, id, now) { if (!r.songAt) return; var a = r.sAct || (r.sAct = {}), o = a[id] || (a[id] = { n: 0, w: {} }); o.n++; o.w[Math.floor((now - r.songAt) / 10000)] = 1; }
function applauseOpen(code) { var r = rooms[code]; if (!r || r.clap || !r.songAt) return; var now = Date.now(), len = now - r.songAt; if (len < 45000) return;
  var nw = Math.max(1, Math.floor(len / 10000)), perf = [], act = 0;
  Object.keys(r.sAct || {}).forEach(function(id) { var o = r.sAct[id]; if (r.viewers.has(id) && Object.keys(o.w).length >= Math.max(3, Math.ceil(nw / 2))) { perf.push(id); act = Math.max(act, Math.min(1, o.n / 150)); } });
  if (!perf.length) return;
  r.clap = { t0: now, end: now + 6000, taps: {}, perf: perf, act: act, timer: null };
  broadcast(code, { type: "applause", ph: "open", ms: 6000, perf: perf, fill: 0 });
  var tm = setInterval(function() { if (!rooms[code] || !rooms[code].clap) { clearInterval(tm); return; } applauseTick(code); }, 300); r.clap.timer = tm; }
function clapFill(r) { var c = r.clap, sum = 0, n = 0, bots = 0;
  r.viewers.forEach(function(v, id) { if (!v.ws || c.perf.indexOf(id) >= 0) return; if (v.ws.bot) { bots++; return; } n++; sum += Math.min(1, (c.taps[id] || 0) / 36); });
  var real = n ? sum / n : 0, bf = bots ? Math.min(0.59, 0.18 + 0.41 * c.act) * Math.min(1, (Date.now() - c.t0) / 4500) : 0; return Math.max(real, bf); }
function applauseTick(code) { var r = rooms[code], c = r && r.clap; if (!c) return; var f = clapFill(r);
  if (Date.now() >= c.end) { clearInterval(c.timer); r.clap = null; broadcast(code, { type: "applause", ph: "done", fill: +f.toFixed(3), lv: clapLv(f), perf: c.perf }); return; }
  broadcast(code, { type: "applause", ph: "live", fill: +f.toFixed(3), lv: clapLv(f) }); }
function send(ws, msg) { try { ws.send(JSON.stringify(msg)); } catch (e) {} }

/* real-time snapshots (positions, the Push state, the soccer ball) are replaced by the next one a moment later, so a
   connection that's backed up (a phone on a bad signal) skips them instead of queueing seconds of stale ones: it catches
   up to the present as soon as the line clears, and the server never piles up memory for it */
var LOSSY_BUFFER = 96 * 1024, LOSSY = { pos: 1, push: 1, ctf: 1 };
var NET = { out: 0, msgs: 0, skipped: 0 };
function sendTo(ws, data, lossy) { if (!ws) return; if (ws.bot) { try { ws.send(data); } catch (e) {} return; } if (ws.readyState !== 1) return;
  if (lossy && ws.bufferedAmount > LOSSY_BUFFER) { NET.skipped++; return; }
  try { ws.send(data); NET.msgs++; NET.out += data.length; } catch (e) {} }
/* ── Beat Battle: fair, real-time hits ──
   Speed check: each device reports its own position (that's what makes moving feel instant), so a modified game could
   teleport. A move faster than the hero can go (with room for knockbacks, dashes and lag bursts) is cut short on the
   server: hits, the amp and pick-ups use the capped spot. Dashes, charges and supers open a short window for big moves,
   and so does coming back after being knocked out. */
function pushGuard(ws, pc, x, y, now) { var st = pc.st, id = ws.viewerId, q = st.pos[id]; if (ws.bot || !q) return [x, y];
  var dt = Math.min(1, Math.max(0.03, (now - q[2]) / 1000)); if (now - q[2] > 1500 || (ws.moveFree || 0) > now) return [x, y];   /* back after a gap, or just dashed */
  var kb = st.kbq && st.kbq[id], kbOn = kb && now - kb[2] < 900, sp = Math.max(PUSH.speed(st, id, now) || 0, (PUSH.clsOf(st, id) || {}).speed || 4);
  var max = (sp * 1.6 + (kbOn ? 8 : 0)) * dt + 0.6, dx = x - q[0], dy = y - q[1], d = Math.hypot(dx, dy);
  if (d <= max) return [x, y];
  ws.cheatN = (ws.cheatN || 0) + 1; NET.capped = (NET.capped || 0) + 1;
  var cx = q[0] + dx / d * max, cy = q[1] + dy / d * max; return pc.I.solid(cx, cy) ? [q[0], q[1]] : [cx, cy]; }
/* Lag compensation: the server remembers the last second of everyone's positions. An instant hit (a swing, a cone,
   a beam, a stun) is checked against where the targets were on the attacker's screen, about half their ping plus the
   game's smoothing ago (capped at 200 ms), so on a slow connection what you saw is what you hit. Projectiles fly on
   the server and need no rewind. */
var LAG_SMOOTH_MS = 60, LAG_MAX_MS = 200;
function pushHist(pc, id, x, y, now) { var h = (pc.hist = pc.hist || {})[id] || (pc.hist[id] = []); h.push([now, x, y]); while (h.length > 2 && now - h[0][0] > 1200) h.shift(); }
function pushAt(pc, id, t) { var h = pc.hist && pc.hist[id]; if (!h || !h.length) return null; if (t >= h[h.length - 1][0]) return null;
  for (var i = h.length - 1; i > 0; i--) { if (h[i - 1][0] <= t) { var a = h[i - 1], b = h[i], u = (t - a[0]) / Math.max(1, b[0] - a[0]); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; } } return [h[0][1], h[0][2]]; }
function pushRewound(ws, pc, fn) { var rw = Math.min(LAG_MAX_MS, Math.round((ws.rtt || 0) / 2) + LAG_SMOOTH_MS), st = pc.st, now = Date.now(), saved = {}, back = {};
  if (ws.bot || !ws.rtt) return fn();
  for (var id in st.pos) { if (id === ws.viewerId) continue; var p = pushAt(pc, id, now - rw); if (p && !pc.I.solid(p[0], p[1])) { saved[id] = st.pos[id]; back[id] = p; st.pos[id] = [p[0], p[1], st.pos[id][2]]; } }
  try { return fn(); } finally { for (var k in saved) { var cur = st.pos[k]; if (!cur) continue; st.pos[k] = [saved[k][0] + (cur[0] - back[k][0]), saved[k][1] + (cur[1] - back[k][1]), saved[k][2]]; } } }   /* put everyone back, keeping any push or pull the hit gave them */

/* positions arrive from every player up to 20 times a second. Relaying each one to every other player one by one means
   thousands of tiny messages a second (each compressed on its own), most of the server's work. Instead the latest
   position of each player is gathered and sent to the room as one "batch" every 33 ms (30 a second, about 16 ms added
   on average, smoothed away by the clients). The performer and TV screens still get each one straight away. */
var POS_FLUSH_MS = 33, SOC_TICK_MS = 33;
function queuePos(code, pm, from) { var r = rooms[code]; if (!r) return;
  var data = JSON.stringify(pm);
  if (r.performer && r.performer !== from) sendTo(r.performer, data, true);
  if (r.screens) r.screens.forEach(function(sw) { if (sw !== from) sendTo(sw, data, true); });
  (r.posQ = r.posQ || {})[pm.id] = pm;
  if (!r.posT) r.posT = setTimeout(function() { flushPos(code); }, POS_FLUSH_MS); }
function flushPos(code) { var r = rooms[code]; if (!r) return; r.posT = null; var q = r.posQ, list = []; r.posQ = {};
  for (var k in q) list.push(q[k]); if (!list.length) return;
  var data = JSON.stringify({ type: "batch", m: list });   /* each player skips their own entry */
  r.viewers.forEach(function(v) { if (!v.ws) return; if (v.ws.bot) return;   /* the bots don't read other players' positions */ sendTo(v.ws, data, true); }); }
function broadcast(room, msg, exclude) {
  var r = rooms[room]; if (!r) return;
  var data = JSON.stringify(msg), lossy = !!LOSSY[msg.type] && !(msg.ev && msg.ev.length);   /* a snapshot carrying events (hits, KOs) always goes */
  if (r.performer && r.performer !== exclude) sendTo(r.performer, data, lossy);
  if (r.screens) r.screens.forEach(function(sw) { if (sw !== exclude) sendTo(sw, data, lossy); });   /* TV screens see everything */
  r.viewers.forEach(function(v) {
    if (v.ws !== exclude) sendTo(v.ws, data, lossy);
  });
}

/* ── Dance rounds ──
   The performer starts a round for a song. Everyone gets the same step chart, then a countdown, then
   the song. Step and target rounds: each dancer's page reports its score and the highest wins.
   Free dance rounds: when the song ends everyone votes for a dancer (the performer's vote counts
   double). Placings earn show points (10, 7, 5, 3, then 1 for taking part) that add up all show. */
var VOTE_MS = +process.env.VOTE_MS || 20000;
function tvCount(r) { var n = 0; if (r.screens) r.screens.forEach(function(sw) { if (!sw.watch) n++; }); return n; }   /* real TVs (not the performer's own game view) */
function intIn(v, lo, hi, def) { v = Math.floor(+v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : def; }
var SECTION_NAMES = ["intro", "verse", "chorus", "solo", "bridge", "breakdown", "finale", "outro"];
function cleanChart(c) {
  if (!c || !Array.isArray(c.steps) || !Array.isArray(c.beats) || c.steps.length > 8000 || c.beats.length > 6000) return null;
  var steps = [], beats = [], arrows = 0, i;
  for (i = 0; i < c.steps.length; i++) {
    var st = c.steps[i]; if (!Array.isArray(st)) return null;
    var ms = intIn(st[0], 0, 3600000, -1), mask = intIn(st[1], 1, 15, 0);
    if (ms < 0 || !mask) return null;
    var hold = st.length > 2 ? intIn(st[2], 0, 10000, 0) : 0;   // a hold arrow: held for this many ms
    steps.push(hold ? [ms, mask, hold] : [ms, mask]); arrows += (mask & 1) + (mask >> 1 & 1) + (mask >> 2 & 1) + (mask >> 3 & 1);
  }
  for (i = 0; i < c.beats.length; i++) { var b = intIn(c.beats[i], 0, 3600000, -1); if (b < 0) return null; beats.push(b); }
  var bpm = +c.bpm; if (!isFinite(bpm) || bpm < 30 || bpm > 300) return null;
  var peaks = [];
  if (Array.isArray(c.peaks)) for (i = 0; i < c.peaks.length && peaks.length < 100; i++) {
    var pk = c.peaks[i]; if (!Array.isArray(pk)) continue;
    var p0 = intIn(pk[0], 0, 3600000, -1), p1 = intIn(pk[1], 0, 3600000, -1);
    if (p0 >= 0 && p1 > p0) peaks.push([p0, p1]);
  }
  /* the song's map: key changes [ms, root 0-11, minor 0/1] and parts [ms, name] */
  var keys = [], sections = [];
  if (Array.isArray(c.keys)) for (i = 0; i < c.keys.length && keys.length < 60; i++) {
    var ky = c.keys[i]; if (!Array.isArray(ky)) continue;
    var kt = intIn(ky[0], 0, 3600000, -1), kr = intIn(ky[1], 0, 11, -1); if (kt >= 0 && kr >= 0) keys.push([kt, kr, ky[2] ? 1 : 0]);
  }
  if (Array.isArray(c.sections)) for (i = 0; i < c.sections.length && sections.length < 120; i++) {
    var sc = c.sections[i]; if (!Array.isArray(sc)) continue;
    var stt = intIn(sc[0], 0, 3600000, -1); if (stt >= 0 && SECTION_NAMES.indexOf(sc[1]) >= 0) sections.push([stt, sc[1]]);
  }
  return { bpm: bpm, dur: intIn(c.dur, 0, 3600000, 0), gameMs: intIn(c.gameMs, 0, 3600000, 0), beats: beats, steps: steps, arrows: arrows, peaks: peaks, drop: intIn(c.drop, 0, 3600000, 0), keys: keys, sections: sections, hand: c.hand ? 1 : 0 };   /* hand: the steps were written in the note editor */
}
/* Spotlight plan for free dance rounds: everyone dances in a ring; one at a time the dancer due north walks down to the
   middle for a 15 s turn, walks back, and the ring dances round (left) until the next dancer is due north.
   dancers: [{id,name,color}] in ring order; chart: {dur} or null; lockPos: song position now (ms).
   Each turn is TURN_MS in the middle, then TRANS_MS of walking back + ring turning + the next one walking in
   (1.5 s back, 1.5 s turn, 1.5 s in). The first dancer has FIRST_NOTICE ms to plan. If the song can't fit everyone,
   only as many as fit get a turn. Returns [{id,name,color,a,b}] (a..b = the 15 s in the middle). */
var TURN_MS = 15000, TRANS_MS = 4500, FIRST_NOTICE = 15000;
function spotPlan(dancers, chart, lockPos) {
  if (!dancers || !dancers.length) return [];
  var N = dancers.length, firstA = lockPos + FIRST_NOTICE, end = chart && chart.dur > 0 ? chart.dur - 5000 : Infinity;
  var fit = end === Infinity ? N * 2 : Math.floor((end - firstA + TRANS_MS) / (TURN_MS + TRANS_MS)), n = Math.min(N * 2, fit), out = [];   /* everyone dances twice if the song is long enough */
  for (var i = 0; i < n; i++) { var a = firstA + i * (TURN_MS + TRANS_MS); out.push({ id: dancers[i % N].id, name: dancers[i % N].name, color: dancers[i % N].color, pass: Math.floor(i / N), a: Math.round(a), b: Math.round(a + TURN_MS) }); }
  return out;
}
/* ---------- battle rounds: a knockout of quick 1 v 1s during the song (see battle.js) ----------
   Everyone free dances; a little way into the song, whoever is dancing is entered and seeded at random.
   One match at a time: the two take centre stage and play the round's game (free dance: the room votes
   during the match, the performer's vote counts double); everyone else keeps dancing and watches. */
var BATTLE = require("./battle.js");
/* a Ski designer course: same checks as ART.SKI.clean on the pages */
var SKI_KINDS = { gate: 1, tree: 1, rock: 1, ramp: 1, mogul: 1 };
function cleanSki(c) {
  if (!c || typeof c !== "object" || !Array.isArray(c.objs)) return null;
  var len = Math.max(1000, Math.min(20000, Math.round(+c.len || 3000))), out = [];
  for (var i = 0; i < c.objs.length && out.length < 800; i++) {
    var o = c.objs[i]; if (!Array.isArray(o) || !SKI_KINDS[o[0]]) continue; var x = +o[1], y = +o[2], sz = +o[3] || 1; if (!isFinite(x) || !isFinite(y)) continue;
    out.push([o[0], Math.round(Math.max(-700, Math.min(700, x))), Math.round(Math.max(60, Math.min(len - 1, y))), Math.round(Math.max(0.7, Math.min(1.5, sz)) * 100) / 100]);
  }
  out.sort(function(p, q) { return p[2] - q[2]; });
  return { name: str(c.name, 40) || "My mountain", len: len, objs: out };
}
/* the Mars Rally track maths (shared with the pages): checks a track the performer built before passing it on */
var KARTGEO = { clean: function() { return null; } }; try { KARTGEO = require("../kart.js").geo; } catch (e) {}
/* capture the flag: the rules live in art.js (shared with every screen); the server is the referee */
var CTF = null, PUSH = null;
try {
  var vmx = require("vm"), actx = { window: {}, document: { createElement: function() { return { getContext: function() { return null; } }; } }, localStorage: { getItem: function() { return null; }, setItem: function() {} }, Math: Math, Date: Date, Int32Array: Int32Array };
  vmx.createContext(actx); vmx.runInContext(fs.readFileSync(path.join(__dirname, "..", "art.js"), "utf8"), actx);
  CTF = (actx.window.ART || actx.ART).CTF; PUSH = (actx.window.ART || actx.ART).PUSH || null;
} catch (e) { console.log("capture the flag rules not loaded:", e.message); }
/* Beat Battle: the referee's state for everyone (the map goes in the round message only) */
function pushPublic(c, withMap) { var o = PUSH.pub(c.st, Date.now()); if (withMap) o.map = c.map; return o; }
function pushScores(code, c) { var r = rooms[code]; if (!r) return; for (var id in c.st.score) { var v = r.viewers.get(id); if (v) { v.roundScore = Math.round(c.st.score[id]); v.danced = true; } } }
function pushSend(code, c, ev) { c.sentAt = Date.now(); var m = pushPublic(c, false); m.type = "push"; m.ev = ev || []; broadcast(code, m); }
/* the referee's clock: boulders, respawns, the cart; the song ending with the cart short of the end is a win for the defenders */
function pushTick(code) { var r = rooms[code], rd = r && r.round, c = rd && rd.push; if (!c) return; c.st.soloFast = !!r.soloSpeed; var now = Date.now(), dt = Math.min(0.25, (now - (c.t || now)) / 1000); c.t = now;
  if ((rd.phase === "countdown" || rd.phase === "play") && PUSH.fill && now - (c.fillAt || 0) > 500) { c.fillAt = now; var bset = {}; r.viewers.forEach(function(v) { if (v.ws && v.ws.bot) bset[v.ws.viewerId] = 1; }); PUSH.fill(c.st, now, function(id) { return !!bset[id]; }, c.I); }   /* bots take the classes the team is missing */
  var gms = rd.gms || (rd.match && rd.match.ms), over = rd.phase === "play" && rd.match && now - rd.playAt >= gms, ev = [];
  if (rd.phase === "play" && rd.match && !c.fin && r.vibe && PUSH.setPart && now - rd.playAt >= gms - 30000) { c.fin = 1; ev = ev.concat(PUSH.setPart(c.st, c.I, "finale", now) || []); }   /* the finale's fireworks: the clock's last 30 s, whatever song is on */   /* time's up: overtime keeps it running while the team behind is on the amp */
  if (rd.phase === "play" && !over) ev = ev.concat(PUSH.tick(c.st, c.I, now, dt) || []);
  else if (over || rd.phase === "tally" || rd.phase === "results") { ev = PUSH.timeUp(c.st, c.I, now, dt); if (!over && !ev.length && c.st.win >= 0) { clearInterval(c.timer); c.timer = null; return; } }
  else return;
  if (rd.phase === "play" && rd.match && c.st.win >= 0) { pushSend(code, c, ev); pushScores(code, c); matchGameOver(code); return; }   /* a match game ends the moment the amp gets home (or time's up) */
  if (ev.length || now - (c.sentAt || 0) > 70) pushSend(code, c, ev);   /* ~14 updates a second (was ~7): smoother amp, health and shots */ if (now - (c.scAt || 0) > 1000 || ev.length) { c.scAt = now; pushScores(code, c); } }
/* ── BEAT BATTLE match: best of 3, run by the server ──
   The host starts it from the lobby (everyone hanging out in the jam room). Teams are made even once (people split first,
   then bots) and kept for the whole match. Each game: a countdown, then play until the amp reaches a team's end or time's up
   (whoever has it on the other side wins, dead centre is a draw and doesn't count). First to 2 wins; then back to the lobby.
   Someone joining mid-match takes over a bot: its team, class, health and spot. */
var MATCH_GAME_MS = 240000, MATCH_GAP_MS = 9000;
function matchPublic(m) { return { g: m.g, wins: m.wins, best: 3, over: m.over ? 1 : 0, winner: m.winner === undefined ? -1 : m.winner, ms: m.ms }; }
function matchTeams(r) { var hum = [], bot = [], t = {}; r.viewers.forEach(function(v, id) { if ((v.ws && v.ws.watch) || id === r.perfHostId) return; (v.ws && v.ws.bot ? bot : hum).push(id); });
  if (hum.length && hum.length <= Math.floor((hum.length + bot.length) / 2)) { var side = Math.random() < 0.5 ? 0 : 1, ph = {}; hum.forEach(function(id) { ph[id] = side; }); return teamsFrom(hum, bot, ph); }   /* the party all fits on one team: together, bots on the other side */
  [hum, bot].forEach(function(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } });
  var n = [0, 0]; hum.concat(bot).forEach(function(id) { var k = n[0] <= n[1] ? 0 : 1; if (n[0] === n[1]) k = Math.random() < 0.5 ? 0 : 1; t[id] = k; n[k]++; });   /* people split first, then bots fill in evenly */
  return t; }
/* ── The party: everyone who joined the host's room plays on the same team (bots make up the rest of both teams). If there
   are more people than one team has room for, a team pick screen comes up first (15 s; anyone who doesn't pick is put on
   the smaller side). ── */
function partySplit(r) { var hum = [], bot = []; r.viewers.forEach(function(v, id) { if ((v.ws && v.ws.watch) || id === r.perfHostId) return; (v.ws && v.ws.bot ? bot : hum).push(id); });
  return { hum: hum, bot: bot, cap: Math.floor((hum.length + bot.length) / 2) }; }
function teamsFrom(hum, bot, humT) { var t = {}, n = [0, 0]; hum.forEach(function(id) { var k = humT[id] === 1 ? 1 : 0; t[id] = k; n[k]++; });
  bot = bot.slice(); for (var i = bot.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = bot[i]; bot[i] = bot[j]; bot[j] = x; }
  bot.forEach(function(id) { var k = n[0] <= n[1] ? 0 : 1; t[id] = k; n[k]++; }); return t; }
function teamPickPublic(r) { var tp = r.teamPick, names = {}; tp.hum.forEach(function(id) { var v = r.viewers.get(id); names[id] = v ? (v.name || "Player") : "Player"; });
  return { type: "team-pick", cap: tp.cap, picks: tp.picks, names: names, left: Math.max(0, tp.until - Date.now()), mode: tp.mode }; }
function teamPickStart(code, mode, then) { var r = rooms[code], P = partySplit(r); if (r.teamPick && r.teamPick.timer) clearTimeout(r.teamPick.timer);
  r.teamPick = { mode: mode, hum: P.hum, cap: Math.max(P.cap, Math.ceil(P.hum.length / 2)), picks: {}, until: Date.now() + 15000, then: then };
  r.teamPick.timer = setTimeout(function() { teamPickDone(code); }, 15000); broadcast(code, teamPickPublic(r)); }
function teamPickDone(code) { var r = rooms[code], tp = r && r.teamPick; if (!tp) return; clearTimeout(tp.timer); r.teamPick = null;
  var n = [0, 0], humT = {}; tp.hum.forEach(function(id) { if (tp.picks[id] === 0 || tp.picks[id] === 1) { humT[id] = tp.picks[id]; n[tp.picks[id]]++; } });
  tp.hum.forEach(function(id) { if (humT[id] === undefined) { var k = n[0] <= n[1] ? 0 : 1; humT[id] = k; n[k]++; } });   /* didn't pick: the smaller side */
  broadcast(code, { type: "team-pick", done: 1 }); tp.then(humT); }
function matchStart(code, o) { var r = rooms[code]; if (!r || !PUSH) return; roundStop(r); if (r.round && r.round.push && r.round.push.timer) clearInterval(r.round.push.timer);
  var PS = partySplit(r); if (PS.hum.length >= 2 && PS.hum.length > PS.cap && !(o && o.humT)) { teamPickStart(code, "push", function(humT) { matchStart(code, Object.assign({}, o, { humT: humT })); }); return; }   /* more people than one team holds: pick teams first */
  var mtm = o && o.humT ? teamsFrom(PS.hum, PS.bot, o.humT) : matchTeams(r);
  r.match = { g: 0, wins: [0, 0], ms: intIn(o && o.ms, 60000, 600000, MATCH_GAME_MS), teams: mtm, unholy: !!(o && o.unholy) };
  r.match.custom = (o && Array.isArray(o.maps) ? o.maps : []).slice(0, 10).map(function(x) { return PUSH.clean ? PUSH.clean(x) : null; }).filter(Boolean);   /* maps made in the map editor: in the vote with the built-in ones */
  broadcast(code, { type: "push-match", m: matchPublic(r.match), start: 1 }); setTimeout(function() { matchGame(code); }, 1500); }
/* before each game of a match: the map / mode vote (Brian, Dec 16). Three options (map + Tug of war or Escort), 12 s, most votes wins
   (a tie or no votes: one of the leaders at random). Everyone in the room can vote; it ends early once every player has */
var PVOTE_MS = 12000;
function pvoteOpts(m) { var n = (PUSH.MAPS || [0]).length, maps = []; for (var i = 0; i < n; i++) maps.push(i); ((m && m.custom) || []).forEach(function(c, k) { maps.push("c" + k); });
  for (var k = maps.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = maps[k]; maps[k] = maps[j]; maps[j] = t; }   /* three different maps, each Tug of war or Escort at random */
  var pick = maps.slice(0, 3); while (pick.length < 3) pick.push(maps[pick.length % maps.length]);
  return pick.map(function(mi, q) { var op = { map: mi, mode: Math.random() < 0.5 ? "tug" : "escort" }; if (q > 0 && pick[q - 1] === mi && op.mode === "tug") op.mode = "escort"; if (typeof mi === "string") { var cm = m.custom[+mi.slice(1)]; op.custom = cm; op.name = cm.name; } return op; }); }
function pvoteSend(code, m, done) { var c = [0, 0, 0]; m.vote.v.forEach(function(i) { if (c[i] !== undefined) c[i]++; }); broadcast(code, { type: "pvote", opts: m.vote.opts, c: c, left: Math.max(0, m.vote.until - Date.now()), g: m.g + 1, win: done ? m.vote.win : -1 }); }
function pvoteEnd(code) { var r = rooms[code], m = r && r.match; if (!m || !m.vote || m.vote.win >= 0) return; clearTimeout(m.vote.t); var c = [0, 0, 0]; m.vote.v.forEach(function(i) { if (c[i] !== undefined) c[i]++; }); var hi = Math.max.apply(null, c), lead = []; c.forEach(function(n, i) { if (n === hi) lead.push(i); });
  m.vote.win = lead[Math.floor(Math.random() * lead.length)]; m.pick = m.vote.opts[m.vote.win]; pvoteSend(code, m, true); var vv = m.vote; setTimeout(function() { if (m.vote === vv) { m.vote = null; matchGameGo(code); } }, 2200); }
function matchGame(code) { var r = rooms[code], m = r && r.match; if (!m || m.over) return; if (!PUSH.MAPS) return matchGameGo(code);
  m.vote = { opts: pvoteOpts(m), v: new Map(), until: Date.now() + PVOTE_MS, win: -1 }; m.vote.t = setTimeout(function() { pvoteEnd(code); }, PVOTE_MS); pvoteSend(code, m, false); }
function matchGameGo(code) { var r = rooms[code], m = r && r.match; if (!m || m.over) return; m.pmode = m.pick ? m.pick.mode : "tug";
  m.g++; setImmediate(function() { stageForGame(code); }); roundStop(r); if (r.round && r.round.push && r.round.push.timer) clearInterval(r.round.push.timer);
  r.roundN = (r.roundN || 0) + 1; var cd = PUSH.PICK_MS || 20000, beats = []; for (var b = 0; b < m.ms; b += 500) beats.push(b);   /* no song needed: a 120 bpm beat for the on-the-beat crits */
  var rd = r.round = { n: r.roundN, mode: "push", isBattle: false, tug: { s: [0, 0], done: false }, title: "BEAT BATTLE · Game " + m.g + (m.pmode === "escort" ? " · ESCORT" : ""), phase: "countdown", chart: { bpm: 120, dur: m.ms, gameMs: m.ms, beats: beats, steps: [], arrows: 0, peaks: [], drop: 0, keys: [], sections: [], hand: 0 },
    startAt: Date.now() + cd, ts0: null, playAt: 0, votes: new Map(), dancers: [], tick: null, timer: null, match: m };
  r.viewers.forEach(function(v) { v.roundScore = 0; v.roundBase = 0; v.danced = false; });
  var pmp = m.pick && typeof m.pick.map === "string" && m.pick.custom ? JSON.parse(JSON.stringify(m.pick.custom)) : PUSH.mapFor ? PUSH.mapFor(m.pick ? m.pick.map : (m.g || 1) - 1) : PUSH.defaultMap(), pmi = PUSH.info(pmp), pids = []; r.viewers.forEach(function(v, id) { if (!(v.ws && v.ws.watch) && id !== r.perfHostId) pids.push(id); });   /* the performing host rides the amp: no fighter */
  /* the game's length is the clock, not the music (Brian, Dec 16): the match length on tug-of-war maps, a minute more on an escort map (two halves + sudden death) */
  var gms = PUSH.lenFor ? PUSH.lenFor(m.pmode, m.ms) : m.ms; rd.gms = gms; if (gms > m.ms) { for (var b2 = m.ms; b2 < gms; b2 += 500) rd.chart.beats.push(b2); } rd.chart.dur = rd.chart.gameMs = gms;
  var st = PUSH.newState(pmi, []); st.unholy = !!m.unholy; st.gameMs = gms; st.pmode = m.pmode;   /* an escort map sets its halves from the game length */ pids.forEach(function(id) { if (m.teams[id] === undefined) m.teams[id] = PUSH.teamOf({ teams: m.teams }, id); st.teams[id] = m.teams[id]; });   /* the same teams every game */
  rd.push = { map: pmp, I: pmi, st: st, humans: {} }; pids.forEach(function(id) { var v = r.viewers.get(id); if (!(v.ws && v.ws.bot)) rd.push.humans[id] = 1; PUSH.pick(st, id, (m.cls && m.cls[id]) || "shred"); });
  rd.push.timer = setInterval(function() { pushTick(code); }, 100);
  broadcast(code, { type: "push-match", m: matchPublic(m) }); broadcast(code, roundPublic(r));
  rd.timer = setTimeout(function() { if (r.round !== rd || rd.phase !== "countdown") return; rd.phase = "play"; rd.playAt = Date.now(); broadcast(code, roundPublic(r)); rd.tick = setInterval(function() { roundStandings(code); }, 3000); }, cd); }
function matchGameOver(code) { var r = rooms[code], rd = r && r.round, m = r && r.match; if (!rd || !m || rd.phase !== "play") return;
  var w = rd.push.st.win; if (w === 0 || w === 1) m.wins[w]++; m.cls = rd.push.st.cls;   /* keep everyone's class for the next game */
  if (m.wins[0] >= 2 || m.wins[1] >= 2 || m.g >= 5) { m.over = true; m.winner = m.wins[0] > m.wins[1] ? 0 : m.wins[1] > m.wins[0] ? 1 : 2; }
  roundStop(r); rd.phase = "tally"; broadcast(code, { type: "round", phase: "tally", n: rd.n }); broadcast(code, { type: "push-match", m: matchPublic(m), game: w });
  rd.timer = setTimeout(function() { roundFinish(code); }, 1500);
  setTimeout(function() { var rr = rooms[code]; if (!rr || rr.match !== m) return; if (m.over) { rr.match = null; if (rr.round === rd && rd.phase === "result") { rd.phase = "off"; broadcast(code, { type: "round", phase: "off", n: rd.n }); } broadcast(code, { type: "push-match", m: matchPublic(m), done: 1 }); } else matchGame(code); }, m.over ? MATCH_GAP_MS + 4000 : MATCH_GAP_MS); }
function matchStop(code) { var r = rooms[code]; if (!r || !r.match) return; var m = r.match; r.match = null; m.over = true; m.winner = -1; roundStop(r); if (r.round) { if (r.round.push && r.round.push.timer) clearInterval(r.round.push.timer); r.round.phase = "off"; broadcast(code, { type: "round", phase: "off", n: r.round.n }); } broadcast(code, { type: "push-match", m: matchPublic(m), done: 1, stopped: 1 }); }
/* someone joined mid-game and a bot makes room for them: they take over a bot on the team that needs a person */
function pushHandoff(code, bots) { var r = rooms[code], rd = r && r.round, c = rd && rd.push; if (!c || (rd.phase !== "play" && rd.phase !== "countdown") || !bots.length) return null;
  var st = c.st, h = null; r.viewers.forEach(function(v, id) { if (!(v.ws && (v.ws.bot || v.ws.watch)) && !c.humans[id]) h = id; }); if (!h) return null;
  var hn = [0, 0]; for (var k in c.humans) if (st.teams[k] === 0 || st.teams[k] === 1) hn[st.teams[k]]++;
  var want = hn[0] <= hn[1] ? 0 : 1, b = bots.filter(function(x) { return st.teams[x.viewerId] === want; })[0] || bots[bots.length - 1], bid = b.viewerId, now = Date.now();
  c.humans[h] = 1; st.teams[h] = st.teams[bid] !== undefined ? st.teams[bid] : want; st.cls[h] = st.cls[bid] || "bass"; st.hp[h] = st.hp[bid] !== undefined ? st.hp[bid] : PUSH.maxHp(st, h); st.sup[h] = st.sup[bid] || 0; st.score[h] = st.score[bid] || 0;
  var q = st.pos[bid]; if (q) { st.pos[h] = [q[0], q[1], now]; (st.slid = st.slid || {})[h] = [q[0], q[1], now]; } if (st.dead && st.dead[bid] > now) st.dead[h] = st.dead[bid];
  ["teams", "cls", "hp", "sup", "pos", "dead", "score"].forEach(function(f) { if (st[f]) delete st[f][bid]; }); if (r.match) { r.match.teams[h] = st.teams[h]; delete r.match.teams[bid]; }
  var bv = r.viewers.get(bid), hv = r.viewers.get(h), ev = [{ k: "takeover", id: h, from: bid, name: bv ? bv.name : "", cls: st.cls[h], t: st.teams[h] }]; if (q) ev.push({ k: "warp", id: h, x: +q[0].toFixed(2), y: +q[1].toFixed(2) });
  setImmediate(function() { pushSend(code, c, ev); }); return b; }
function ctfPublic(c) { if (!c) return null; var nw = Date.now(), st = c.st, o = { map: c.map, teams: st.teams, flags: st.flags, caps: st.caps, rf: c.I.refills.map(function(q, i) { return CTF.refillLeft(st, i, nw); }) };
  if (st.kart) {   /* Kart Flag: ms left on timers (clocks differ), oil spots, who holds what */
    var left = function(m) { var r = {}; for (var k in m) { var l = (m[k] || 0) - nw; if (l > 0) r[k] = l; } return r; }, cd = {}; for (var id in st.cd) { var l2 = CTF.cdLeft(st, id, nw); if (l2 > 0) cd[id] = l2; }
    o.kart = 1; o.box = c.I.boxes.map(function(q, i) { return CTF.boxLeft(st, i, nw); }); o.oil = st.oil.map(function(q) { return [+q.x.toFixed(2), +q.y.toFixed(2), q.team]; }); o.held = st.held; o.sh = left(st.shield); o.spin = left(st.spin); o.mega = st.mega; o.cd = cd; }
  return o; }   /* rf: ms until each sprint refill is back (clocks differ, so not the time it was taken) */
function battlePublic(rd) {
  var b = rd.battle; if (!b) return null;
  return { entrants: b.entrants, slots: b.slots.map(function(s) { return { r: s.r, label: s.label, a: s.a, b: s.b, w: s.w, start: s.start, end: s.end, sa: s.sa || 0, sb: s.sb || 0 }; }) };
}
function battleLock(code) {
  var r = rooms[code], rd = r && r.round; if (!rd || rd.phase !== "play" || rd.battle) return;
  var list = [];
  r.viewers.forEach(function(v, id) { if (v.danced || v.dance >= 4) list.push({ id: id, name: v.name, color: v.color }); });
  for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; }
  var plan = BATTLE.plan(list, rd.chart, Date.now() - rd.playAt);
  if (!plan) { broadcast(code, { type: "battle", n: rd.n, none: true, dancers: list.length }); return; }
  plan.slots.forEach(function(s) { s.sa = 0; s.sb = 0; s.votes = new Map(); });
  rd.battle = plan; rd.battleTimers = [];
  broadcast(code, { type: "battle", n: rd.n, b: battlePublic(rd) });
  if (r.performer) send(r.performer, { type: "battle", n: rd.n, b: battlePublic(rd) });
  /* decide each match a moment after it ends (late scores still arriving) */
  plan.slots.forEach(function(s, k) {
    rd.battleTimers.push(setTimeout(function() { battleDecide(code, k); }, Math.max(0, s.end + 1200 - (Date.now() - rd.playAt))));
  });
}
function battleDecide(code, k) {
  var r = rooms[code], rd = r && r.round, b = rd && rd.battle; if (!b) return;
  var s = b.slots[k]; if (!s || s.w >= 0) return;
  BATTLE.advance(b);
  if (s.a < 0 && s.b < 0) return;
  /* someone left: the other goes through */
  var gone = function(e) { return e < 0 || !r.viewers.has(b.entrants[e].id); };
  if (gone(s.a) || gone(s.b)) s.w = gone(s.a) ? 1 : 0;
  else if (rd.mode === "free") {
    var va = 0, vb = 0; s.votes.forEach(function(v) { if (v.side === 0) va += v.w; else vb += v.w; });
    s.sa = va; s.sb = vb; s.w = vb > va ? 1 : 0;              /* a tie goes to the higher seed */
  } else s.w = s.sb > s.sa ? 1 : 0;
  BATTLE.advance(b);
  var msg = { type: "battle", n: rd.n, b: battlePublic(rd), done: k };
  broadcast(code, msg); if (r.performer) send(r.performer, msg);
  if (k === b.slots.length - 1 && rd.phase === "play") setTimeout(function() { var rr = rooms[code]; if (rr && rr.round === rd && rd.phase === "play") { rd.phase = "tally"; broadcast(code, { type: "round", phase: "tally", n: rd.n }); rd.timer = setTimeout(function() { roundFinish(code); }, 1500); } }, 2500);
}
/* which match is on now (server time), for scores and votes; a little grace at the end */
function battleNow(rd) { var b = rd.battle; if (!b) return -1; var p = Date.now() - rd.playAt; for (var i = 0; i < b.slots.length; i++) if (p >= b.slots[i].start - 2000 && p < b.slots[i].end + 1200) return i; return -1; }

function roundPublic(r) {
  var rd = r.round; if (!rd || rd.phase === "result" || rd.phase === "off") return null;
  var o = { type: "round", phase: rd.phase, n: rd.n, mode: rd.mode, title: rd.title, chart: rd.chart, battle: !!rd.isBattle }; if (rd.ice) o.ice = 1; if (rd.link) o.link = rd.link; if (rd.track) o.track = rd.track; if (rd.ski) o.ski = rd.ski; if (rd.ctf) { o.ctf = ctfPublic(rd.ctf); if (rd.ctf.kart) o.kflag = 1; if (rd.ctf.soc) o.ksoc = (rd.ctf.socv | 0) + 1; } if (rd.push) o.push = pushPublic(rd.push, true); if (rd.match) o.match = matchPublic(rd.match);
  if (rd.phase === "countdown") o.ms = Math.max(0, rd.startAt - Date.now());
  if (rd.phase === "play") { o.ts0 = rd.ts0; o.pos = rd.paused ? rd.pausePos : Date.now() - rd.playAt; if (rd.paused) o.paused = 1; if (rd.spot) { o.spot = rd.spot; o.ring = rd.ring; } if (rd.mode === "mosh") o.tug = rd.tug.s; if (rd.battle) o.b = battlePublic(rd); }
  if (rd.phase === "vote") { o.ms = Math.max(0, rd.voteEnd - Date.now()); o.dancers = rd.dancers; }
  return o;
}
function totalsList(r) {
  var out = []; for (var k in r.totals) out.push(r.totals[k]);
  out.sort(function(a, b) { return b.pts - a.pts || b.wins - a.wins; });
  return out.slice(0, 10);
}
function roundStop(r) { var rd = r.round; if (!rd) return; clearInterval(rd.tick); clearTimeout(rd.timer); clearTimeout(rd.spotTimer); clearTimeout(rd.tugTimer); clearTimeout(rd.tugSend); rd.tick = rd.timer = rd.spotTimer = null; (rd.battleTimers || []).forEach(clearTimeout); rd.battleTimers = []; if (rd.push && rd.push.timer) { clearInterval(rd.push.timer); rd.push.timer = null; } if (rd.ctf && rd.ctf.timer) { clearInterval(rd.ctf.timer); rd.ctf.timer = null; } if (r.ctfBot) BOTS.ctfEnd(r.ctfBot.room); if (r.subBots && r.subBots.length) { var sbc = r.subBots[0].room; setImmediate(function() { BOTS.subEnd(sbc); }); } }   /* stand-ins for people who left a Beat Battle match go with it */   /* the bot that evened up a CTF game leaves with it */
/* free dance: partway through the song, take who's dancing, shuffle them, and plan their spotlight turns */
function spotLock(code) {
  var r = rooms[code], rd = r && r.round; if (!rd || rd.phase !== "play" || rd.spot) return;
  var list = [];
  r.viewers.forEach(function(v, id) { if (v.danced || v.dance === 4) list.push({ id: id, name: v.name, color: v.color }); });
  for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; }
  var turns = spotPlan(list, rd.chart, Date.now() - rd.playAt);
  if (!turns.length) return;
  rd.spot = turns; rd.ring = list.map(function(d) { return d.id; });
  broadcast(code, { type: "spotlight", n: rd.n, turns: turns, ring: rd.ring });
}
function roundStandings(code) {
  var r = rooms[code]; if (!r || !r.round) return;
  var list = [];
  r.viewers.forEach(function(v, id) { if (v.roundScore > 0) list.push({ id: id, name: v.name, color: v.color, score: v.roundScore }); });
  list.sort(function(a, b) { return b.score - a.score; });
  broadcast(code, { type: "round-scores", n: r.round.n, top: list.slice(0, 5), players: list.length, all: list.slice(0, 60).map(function(x) { return [x.id, x.score]; }) });   /* all: everyone's place, for the little board in each game */
  /* the performer sees everyone's points over their heads */
  if (r.performer) send(r.performer, { type: "round-all", n: r.round.n, s: list.slice(0, 60).map(function(x) { return [x.id, x.score]; }) });
}
/* every round hands out exactly 1000 show points:
   - 40% is shared equally by everyone who took part, so nobody is ever left with nothing and a slow start isn't the end of you;
   - 60% goes by score, but softened (square root), so a big win is worth only a bit more than a solid second and steady
     rounds add up faster than the odd blowout. Largest remainders get the leftover points so it adds up to exactly 1000. */
var SHARE_FLOOR = 0.4, FIRST_BONUS = 50;   /* first place gets 50 more on top of the round's 1000 */
function share1000(list) {
  var n = list.length; if (!n) return;
  var w = list.map(function(x) { return Math.sqrt(Math.max(0, +x.score || 0)); }), tw = 0; w.forEach(function(v) { tw += v; });
  var raw = list.map(function(x, i) { return 1000 * (tw > 0 ? SHARE_FLOOR / n + (1 - SHARE_FLOOR) * w[i] / tw : 1 / n); });
  var given = 0; list.forEach(function(x, i) { x.pts = Math.floor(raw[i]); given += x.pts; });
  list.map(function(x, i) { return i; }).sort(function(a, b) { return (raw[b] - Math.floor(raw[b])) - (raw[a] - Math.floor(raw[a])); })
    .slice(0, 1000 - given).forEach(function(i) { list[i].pts++; });
}
/* Beat Battle overtime: the results wait until the amp game is decided (2 min at most) */
function finishSettled(code) { var r = rooms[code], rd = r && r.round, c = rd && rd.push; if (!rd) return;
  if (c && c.st && c.st.win < 0 && c.timer) { rd.otAt = rd.otAt || Date.now(); if (Date.now() - rd.otAt < 125000) { rd.timer = setTimeout(function() { finishSettled(code); }, 400); return; } }
  roundFinish(code); }
function roundFinish(code) {
  var r = rooms[code]; if (!r || !r.round) return;
  var rd = r.round; roundStop(r);
  if (rd.phase === "result" || rd.phase === "off") return;
  var list = [];
  if (rd.isBattle) {
    /* battle: placed by how far each got in the bracket; the score shown is matches won */
    if (rd.battle) BATTLE.ranks(rd.battle).forEach(function(x) { var e = rd.battle.entrants[x.e]; list.push({ id: e.id, name: e.name, color: e.color, score: x.wins, bplace: x.place }); });
    share1000(list);
    list.forEach(function(x) { x.place = x.bplace; if (x.place === 0) x.pts += FIRST_BONUS; var key = x.name.toLowerCase(), t = r.totals[key] || (r.totals[key] = { name: x.name, color: x.color, pts: 0, wins: 0 }); t.pts += x.pts; t.color = x.color; if (x.place === 0) t.wins++; });
    rd.phase = "result";
    broadcast(code, { type: "round", phase: "result", n: rd.n, mode: rd.mode, battle: true, title: rd.title, players: list.length,
      ranking: list.slice(0, 40).map(function(x) { return { id: x.id, name: x.name, color: x.color, score: x.score, pts: x.pts, place: x.place + 1 }; }),
      totals: totalsList(r) });
    return;
  }
  if (rd.mode === "free") {
    var tally = {};
    rd.votes.forEach(function(v) { tally[v.id] = (tally[v.id] || 0) + v.w; });
    rd.dancers.forEach(function(d) { list.push({ id: d.id, name: d.name, color: d.color, score: tally[d.id] || 0 }); });
  } else {
    r.viewers.forEach(function(v, id) { if (v.roundScore > 0) list.push({ id: id, name: v.name, color: v.color, score: v.roundScore }); });
  }
  list.sort(function(a, b) { return b.score - a.score; });
  share1000(list);
  /* equal scores share a placing */
  for (var i = 0; i < list.length; i++) {
    var place = (i > 0 && list[i].score === list[i - 1].score) ? list[i - 1].place : i;
    list[i].place = place;
    if (place === 0 && list[i].score > 0) list[i].pts += FIRST_BONUS;   /* first place: +50 on top of the 1000 */
    var key = list[i].name.toLowerCase(), t = r.totals[key] || (r.totals[key] = { name: list[i].name, color: list[i].color, pts: 0, wins: 0 });
    t.pts += list[i].pts; t.color = list[i].color;
    if (place === 0 && list[i].score > 0) t.wins++;
  }
  rd.phase = "result";
  broadcast(code, { type: "round", phase: "result", n: rd.n, mode: rd.mode, title: rd.title, players: list.length,
    ranking: list.slice(0, 40).map(function(x) { return { id: x.id, name: x.name, color: x.color, score: x.score, pts: x.pts, place: x.place + 1 }; }),
    totals: totalsList(r) });
}
function roundMessage(ws, msg) {
  var code = ws.room, r = rooms[code], rd = r.round;
  if (msg.type === "round-start") {
    if (msg.mode === "ctf" && !msg._humT && r) { var CPS = partySplit(r); if (CPS.hum.length >= 2 && CPS.hum.length > CPS.cap) { teamPickStart(code, "ctf", function(humT) { msg._humT = humT; if (rooms[code]) roundMessage(ws, msg); }); return; } }   /* team games: more people than one team holds, pick teams first */
    if (r) { var sgc = ws.room; setImmediate(function() { stageForGame(sgc); }); }   /* the game takes the stage (the performing host stays up) */
    var mode = msg.mode === "aim" || msg.mode === "free" || msg.mode === "keys" || msg.mode === "keys4" || msg.mode === "mosh" || msg.mode === "skate" || msg.mode === "keepy" || msg.mode === "kart" || msg.mode === "walk" || msg.mode === "pipe" || msg.mode === "ski" || msg.mode === "fish" || msg.mode === "boats" || msg.mode === "swim" || msg.mode === "surf" || msg.mode === "run" || msg.mode === "ball" || msg.mode === "dragon" || msg.mode === "pond" || msg.mode === "dungeon" || msg.mode === "sweep" || (msg.mode === "ctf" && CTF) || (msg.mode === "push" && PUSH) ? msg.mode : "step";
    roundStop(r);
    r.roundN = (r.roundN || 0) + 1;
    var ms = intIn(msg.countdown, 3000, 60000, 10000);
    rd = r.round = { track: mode === "kart" ? KARTGEO.clean(msg.track) : null, ski: mode === "ski" ? cleanSki(msg.ski) : null, n: r.roundN, mode: mode, ice: mode === "skate" && !!msg.ice, isBattle: !!msg.battle && mode !== "mosh" && mode !== "skate" && mode !== "keepy" && mode !== "kart" && mode !== "walk" && mode !== "pipe" && mode !== "ski" && mode !== "fish" && mode !== "boats" && mode !== "swim" && mode !== "run", tug: { s: [0, 0], done: false }, title: str(msg.title, 80) || "Round " + r.roundN, phase: "countdown", chart: cleanChart(msg.chart),
      startAt: Date.now() + ms, ts0: null, playAt: 0, votes: new Map(), dancers: [], tick: null, timer: null };
    /* a linked second part (ice -> ski, fishing -> boats) carries on from the first: scores kept, and everyone's told where it came from (for the transition) */
    r.viewers.forEach(function(v) { if (msg.keep) v.roundBase = v.roundScore || 0; else { v.roundScore = 0; v.roundBase = 0; v.danced = false; } });
    var LINKS = ["skate", "ice", "fish", "ski", "boats"]; if (msg.link && LINKS.indexOf(msg.link) >= 0) rd.link = msg.link;
    if (mode === "push") { r.pushMapN = (r.pushMapN || 0) + 1; var pmp = PUSH.mapFor ? PUSH.mapFor(msg.pmap && PUSH.MAPKEYS.indexOf(msg.pmap) >= 0 ? msg.pmap : r.pushMapN - 1) : PUSH.defaultMap(), pmi = PUSH.info(pmp), pids = []; r.viewers.forEach(function(v, id) { if (!(v.ws && v.ws.watch) && id !== r.perfHostId) pids.push(id); });   /* the performing host rides the amp: no fighter */
      rd.push = { map: pmp, I: pmi, st: PUSH.newState(pmi, pids) }; rd.push.st.unholy = !!msg.unholy; rd.push.st.gameMs = (rd.chart && (rd.chart.gameMs || rd.chart.dur)) || 0;   /* the host turned the Unholy heroes on */
      pids.forEach(function(id) { PUSH.pick(rd.push.st, id, "shred"); }); rd.isBattle = false; rd.push.timer = setInterval(function() { pushTick(code); }, 100); }
    if (mode === "ctf") { BOTS.ctfEven(code); var kf = !!msg.kflag, cm = CTF.clean(msg.ctf) || (kf ? CTF.kartDefault() : CTF.defaultMap()); if (kf) cm = CTF.kartMap(cm); var ks = !!msg.ksoc && !!CTF.socMap, socv = 0; if (ks) { kf = true; var nv = (CTF.SOCV || [0]).length; r.socN = ((r.socN | 0) + 1); socv = msg.socv >= 0 && msg.socv < nv ? (msg.socv | 0) : (r.socN - 1) % nv; cm = CTF.socMap(socv); }   /* the pitches take turns room by room (a host can ask for one) */ var ci = CTF.info(cm); rd.ctf = { map: cm, I: ci, kart: kf, soc: ks, socv: socv, st: CTF.newState(ci, Array.from(r.viewers.keys()).filter(function(id) { var v = r.viewers.get(id); return !(v && v.ws && v.ws.watch); }), kf) }; rd.isBattle = false;
      (function() { var CP2 = partySplit(r), ht = msg._humT; if (!ht && CP2.hum.length && CP2.hum.length <= CP2.cap) { var sd = Math.random() < 0.5 ? 0 : 1; ht = {}; CP2.hum.forEach(function(id) { ht[id] = sd; }); } if (ht) { var tt = teamsFrom(CP2.hum, CP2.bot, ht); for (var tid in tt) rd.ctf.st.teams[tid] = tt[tid]; } })();   /* the party together (or the teams they picked) */
      if (ks) { CTF.socInit(rd.ctf.st, ci, Date.now() + (rd.cdMs || 0)); var sc0 = rd.ctf; sc0.last = Date.now(); sc0.timer = setInterval(function() { var rr = rooms[code], rr2 = rr && rr.round; if (!rr2 || rr2.ctf !== sc0) { clearInterval(sc0.timer); return; } if (rr2.phase !== "play") { sc0.last = Date.now(); return; }
        var nw = Date.now(), ev = CTF.socTick(sc0.st, sc0.I, nw, (nw - sc0.last) / 1000); sc0.last = nw; for (var gsid in sc0.st.score) { var gsv = rr.viewers.get(gsid); if (gsv) { gsv.roundScore = sc0.st.score[gsid]; gsv.danced = true; } }
        broadcast(code, { type: "ctf", soc: CTF.socPub(sc0.st, nw), caps: sc0.st.caps, ev: ev }); }, SOC_TICK_MS); }   /* Kart soccer: the referee runs the ball 30 times a second (crisper aerials and bounces) */ }
    broadcast(code, roundPublic(r));
    return;
  }
  if (!rd) return;
  if (msg.type === "round-play") {
    if (rd.phase !== "countdown" && rd.phase !== "play") return;
    var ts0 = +msg.ts0; rd.ts0 = isFinite(ts0) && msg.ts0 !== null ? ts0 : null;
    rd.playAt = Date.now() - intIn(msg.pos, 0, 3600000, 0);
    /* paused: everyone's game holds at this point in the song until the next round-play */
    rd.paused = !!msg.paused; rd.pausePos = rd.paused ? intIn(msg.pos, 0, 3600000, 0) : 0;
    var first = rd.phase !== "play"; rd.phase = "play";
    broadcast(code, roundPublic(r));
    if (first && rd.isBattle) {
      /* enter whoever is dancing 12% of the way in (at least 12 s), then run the bracket */
      var bdur = rd.chart && rd.chart.dur > 0 ? rd.chart.dur : 0, block = bdur ? Math.max(12000, bdur * 0.12) : 15000;
      rd.spotTimer = setTimeout(function() { battleLock(code); }, Math.max(0, block - (Date.now() - rd.playAt)));
      return;
    }
    if (first && rd.mode !== "free") rd.tick = setInterval(function() { roundStandings(code); }, 3000);
    if (first && rd.mode === "mosh" && rd.chart && rd.chart.drop) {
      /* the wall of death's tug of war: when it's over, everyone gets the final count */
      rd.tugTimer = setTimeout(function() { var rr = rooms[code]; if (!rr || rr.round !== rd) return; rd.tug.done = true; var m = { type: "tug", n: rd.n, s: rd.tug.s, done: true }; broadcast(code, m); },
        Math.max(0, rd.chart.drop + TUG_AT + TUG_MS + 400 - (Date.now() - rd.playAt)));
    }
    if (first && rd.mode === "free") {
      /* lock in the ring a few seconds into the round, so everyone's turn fits */
      var dur = rd.chart && rd.chart.dur > 0 ? rd.chart.dur : 0, lockAt = 22000;   /* about 30 s of free dance before the circle forms: the ring is locked at 22 s, the first dancer is told then and the first turn is 15 s later (the circle forms 7 s before it) */
      rd.spotTimer = setTimeout(function() { spotLock(code); }, Math.max(0, lockAt - (Date.now() - rd.playAt)));
    }
    return;
  }
  if (msg.type === "round-end") {
    if (rd.phase === "result" || rd.phase === "off" || rd.phase === "vote" || rd.phase === "tally") return;
    roundStop(r);
    if (msg.cancel || rd.phase === "countdown") { rd.phase = "off"; broadcast(code, { type: "round", phase: "off", n: rd.n }); return; }
    if (rd.isBattle) {
      /* the song ended: decide the match that was on, then the results */
      var bk = battleNow(rd); if (bk >= 0) battleDecide(code, bk);
      rd.phase = "tally"; broadcast(code, { type: "round", phase: "tally", n: rd.n });
      rd.timer = setTimeout(function() { roundFinish(code); }, 1500);
      return;
    }
    if (rd.mode === "free") {
      rd.dancers = [];
      r.viewers.forEach(function(v, id) { if (v.danced) rd.dancers.push({ id: id, name: v.name, color: v.color }); });
      if (rd.dancers.length < 2) { roundFinish(code); return; }          /* nobody to choose between */
      rd.phase = "vote"; rd.voteEnd = Date.now() + VOTE_MS;
      broadcast(code, roundPublic(r));
      rd.timer = setTimeout(function() { roundFinish(code); }, VOTE_MS);
    } else {
      rd.phase = "tally";                                                 /* a moment for final scores to arrive */
      broadcast(code, { type: "round", phase: "tally", n: rd.n });
      rd.timer = setTimeout(function() { finishSettled(code); }, 1500);
    }
    return;
  }
  if (msg.type === "round-vote") castVote(ws, "performer", msg.id, 2);
  if (msg.type === "round-bvote") battleVote(ws, "performer", msg.side, 2);
}
/* ── The crowd picks the next game ──
   The performer opens a vote between a few games (gvote-open); everyone taps one (gvote-pick); when time is up the
   game with the most votes wins (ties drawn at random, nobody voting = a random pick). Bots vote too. */
var GV_MODES = ["step", "aim", "keys", "keys4", "mosh", "skate", "ice", "keepy", "kart", "walk", "pipe", "ski", "ctf", "kflag", "ksoc", "fish", "pond", "dungeon", "sweep", "boats", "swim", "surf", "run", "ball", "dragon", "push"];
function gvotePublic(g) {
  var c = g.opts.map(function() { return 0; });
  g.picks.forEach(function(m) { var i = g.opts.indexOf(m); if (i >= 0) c[i]++; });
  return { type: "gvote", id: g.id, opts: g.opts, counts: c, left: Math.max(0, g.end - Date.now()), done: g.done, win: g.win, spin: g.spin ? 1 : 0 };
}
function gvoteTell(code, g) { var r = rooms[code]; if (!r) return; var p = gvotePublic(g); broadcast(code, p); if (r.performer) send(r.performer, p); }
function gvoteStop(r) { if (r.gvote) { clearTimeout(r.gvote.timer); r.gvote = null; } }
function gvoteOpen(code, msg) {
  var r = rooms[code]; if (!r) return;
  gvoteStop(r);
  var gvOk = function(m) { if (m === "rand") return true; if (typeof m !== "string") return false; var p = m.split("+"); return p.length <= 2 && p.every(function(x) { return GV_MODES.indexOf(x) >= 0; }) && (p.length < 2 || p[0] !== p[1]); };   /* one game, or a pair "mosh+ice" for a long song */
  var opts = (Array.isArray(msg.opts) ? msg.opts : []).filter(function(m, i, a) { return gvOk(m) && a.indexOf(m) === i; }).slice(0, 7);
  if (opts.length < 2) return;
  var ms = intIn(msg.ms, 5000, 60000, 15000);
  var g = r.gvote = { id: (r.gvoteN = (r.gvoteN || 0) + 1), opts: opts, picks: new Map(), end: Date.now() + ms, done: false, win: null };
  g.timer = setTimeout(function() { gvoteClose(code, g); }, ms);
  r.viewers.forEach(function(v, id) {
    if (v.ws && v.ws.bot) setTimeout(function() { if (r.gvote === g && !g.done) gvotePick(code, id, opts[Math.floor(Math.random() * opts.length)]); }, 1500 + Math.random() * Math.max(500, ms - 3500));
  });
  gvoteTell(code, g);
}
function gvotePick(code, id, m) {
  var r = rooms[code], g = r && r.gvote; if (!g || g.done || g.opts.indexOf(m) < 0) return;
  g.picks.set(id, m); gvoteTell(code, g);
}
function gvoteClose(code, g) {
  var r = rooms[code]; if (!r || r.gvote !== g || g.done) return;
  clearTimeout(g.timer); g.done = true;
  var c = gvotePublic(g).counts, best = -1, top = [];
  c.forEach(function(n, i) { if (n > best) { best = n; top = [i]; } else if (n === best) top.push(i); });
  var games = g.opts.filter(function(m) { return m !== "rand"; });
  var tied = top.map(function(i) { return g.opts[i]; }).filter(function(m) { return m !== "rand"; });
  if (best <= 0 || top.length > 1 || g.opts[top[0]] === "rand") {   /* nobody voted, a tie, or Random won: the wheel spins */
    g.spin = true;
    var from = best > 0 && tied.length > 1 && g.opts[top[0]] !== "rand" && top.every(function(i) { return g.opts[i] !== "rand"; }) ? tied : games;
    g.win = from[Math.floor(Math.random() * from.length)];
  } else g.win = g.opts[top[0]];
  gvoteTell(code, g);
  setTimeout(function() { if (r.gvote === g) r.gvote = null; }, 8000);
}
/* ── The crowd picks the next song ──
   Like the game vote, but between up to 4 songs from the performer's own library (titles only; the files stay on the
   performer's computer). The winner is picked for the performer, who presses Start. */
function svotePublic(g) {
  var c = g.opts.map(function() { return 0; });
  g.picks.forEach(function(k) { if (c[k] !== undefined) c[k]++; });
  return { type: "svote", id: g.id, opts: g.opts, counts: c, left: Math.max(0, g.end - Date.now()), done: g.done, win: g.win };
}
function svoteTell(code, g) { var r = rooms[code]; if (!r) return; var p = svotePublic(g); broadcast(code, p); if (r.performer) send(r.performer, p); }
function svoteStop(r) { if (r.svote) { clearTimeout(r.svote.timer); r.svote = null; } }
function svoteOpen(code, msg) {
  var r = rooms[code]; if (!r) return;
  svoteStop(r);
  var opts = (Array.isArray(msg.opts) ? msg.opts : []).map(function(t) { return String(t || "").replace(/[\u0000-\u001f]/g, "").slice(0, 80).trim(); }).filter(function(t, i, a) { return t && a.indexOf(t) === i; }).slice(0, 4);
  if (opts.length < 2) return;
  var ms = intIn(msg.ms, 5000, 60000, 20000);
  var g = r.svote = { id: (r.svoteN = (r.svoteN || 0) + 1), opts: opts, picks: new Map(), end: Date.now() + ms, done: false, win: -1 };
  g.timer = setTimeout(function() { svoteClose(code, g); }, ms);
  r.viewers.forEach(function(v, id) {
    if (v.ws && v.ws.bot) setTimeout(function() { if (r.svote === g && !g.done) svotePick(code, id, Math.floor(Math.random() * opts.length)); }, 1500 + Math.random() * Math.max(500, ms - 3500));
  });
  svoteTell(code, g);
}
function svotePick(code, id, k) {
  var r = rooms[code], g = r && r.svote; k = +k; if (!g || g.done || !(k >= 0 && k < g.opts.length)) return;
  g.picks.set(id, k | 0); svoteTell(code, g);
}
function svoteClose(code, g) {
  var r = rooms[code]; if (!r || r.svote !== g || g.done) return;
  clearTimeout(g.timer); g.done = true;
  var c = svotePublic(g).counts, best = -1, top = [];
  c.forEach(function(n, i) { if (n > best) { best = n; top = [i]; } else if (n === best) top.push(i); });
  g.win = top[Math.floor(Math.random() * top.length)];
  svoteTell(code, g);
  setTimeout(function() { if (r.svote === g) r.svote = null; }, 8000);
}
/* free dance battles: a vote for one side of the match that's on (not by the two dancing) */
function battleVote(ws, voter, side, weight) {
  var r = rooms[ws.room], rd = r && r.round; if (!rd || !rd.battle || rd.mode !== "free" || rd.phase !== "play") return;
  var k = battleNow(rd); if (k < 0 || (side !== 0 && side !== 1)) return;
  var s = rd.battle.slots[k], e = rd.battle.entrants;
  if ((s.a >= 0 && e[s.a].id === voter) || (s.b >= 0 && e[s.b].id === voter)) return;
  s.votes.set(voter, { side: side, w: weight });
  var va = 0, vb = 0; s.votes.forEach(function(v) { if (v.side === 0) va += v.w; else vb += v.w; });
  s.sa = va; s.sb = vb;
  var m = { type: "bscore", n: rd.n, m: k, sa: va, sb: vb }; broadcast(ws.room, m); if (r.performer) send(r.performer, m);
}
function castVote(ws, voter, target, weight) {
  var r = rooms[ws.room], rd = r && r.round;
  if (!rd || rd.phase !== "vote" || typeof target !== "string" || target === voter) return;
  if (!rd.dancers.some(function(d) { return d.id === target; })) return;
  rd.votes.set(voter, { id: target, w: weight });
  if (r.performer) send(r.performer, { type: "round-votes", n: rd.n, cast: rd.votes.size, of: r.viewers.size + 1 });
  if (rd.votes.size >= r.viewers.size + 1) roundFinish(ws.room);        /* everyone has voted: no need to wait */
}

/* the show's effects, checked: anything unknown is dropped */
var FX_LIGHTS = ["auto", "party", "edm", "strobe", "spot", "warm", "cool", "off"], FX_WEATHER = ["none", "rain", "storm", "snow"];
var FX_CROWD = ["sparkle", "fire", "lasers", "float", "lighters", "phones", "wave", "surf", "call"], FX_FLOOR = ["club", "neon", "wood", "glass", "mirror", "lava"];
var REACTS = ["jump", "hearts", "bigheart", "clap", "whistle", "spin", "twirl", "turn180", "turn90", "spinmove", "exclaim", "confused", "happy", "excited", "wow", "omg", "surprised"];
/* the mosh pit's tug of war starts this long after the drop and lasts this long (the same in venue.html) */
var TUG_AT = 0, TUG_MS = 10000;
/* voice between songs: how many people can talk at once in a room (everyone connects to everyone, so keep it small) */
var VOICE_MAX = +process.env.VOICE_MAX || 8;   /* talkers (mic on) at once; anyone can listen */   /* the walls meet right on the drop (the charge starts 0.8 s before it) */
/* the build, shown at the bottom of both pages so you can tell which version is running (bump it with each release) */
var VERSION = "1.82.855";
/* where this server runs: Render sets RENDER=true; anything else is self-hosted (UK_HOST can name it) */
var HOSTED = process.env.RENDER ? "render" : "self";
var HOST_NAME = String(process.env.UK_HOST || "").slice(0, 40);
function showFx(f) {
  if (!f || typeof f !== "object") return null;
  function lvl(v) { v = +v; return isFinite(v) ? Math.max(0, Math.min(1, Math.round(v * 100) / 100)) : 0; }
  return { lights: FX_LIGHTS.indexOf(f.lights) >= 0 ? f.lights : "auto", fog: lvl(f.fog), fogCol: ["pink", "cyan", "purple", "green", "red", "rainbow"].indexOf(f.fogCol) >= 0 ? f.fogCol : "white", lasers: f.lasers ? 1 : 0, dark: lvl(f.dark),
    weather: FX_WEATHER.indexOf(f.weather) >= 0 ? f.weather : "none", wx: f.wx === undefined ? 0.6 : lvl(f.wx), sunset: f.sunset ? 1 : 0, fire: f.fire ? 1 : 0, neon: f.neon ? 1 : 0, fireworks: f.fireworks ? 1 : 0,
    burst: Math.max(0, Math.floor(+f.burst || 0)) % 1e13,
    /* lights following the performer's playing; the Jumbotron (auto: down while a video plays); things that lower in */
    follow: f.follow ? 1 : 0, jumbo: f.jumbo === "down" || f.jumbo === "up" ? f.jumbo : "auto", disco: f.disco ? 1 : 0, banner: f.banner ? 1 : 0,
    bannerText: String(f.bannerText || "UNHOLY KEYS").toUpperCase().replace(/[^A-Z0-9 !?'.#*-]/g, "").slice(0, 20) || "UNHOLY KEYS",
    /* one-shot moments: the time each was last set off (a balloon drop, a confetti blast, a crowd surprise) */
    balloonT: Math.max(0, Math.floor(+f.balloonT || 0)) % 1e13, confettiT: Math.max(0, Math.floor(+f.confettiT || 0)) % 1e13,
    crowd: FX_CROWD.indexOf(f.crowd) >= 0 ? f.crowd : "", crowdT: Math.max(0, Math.floor(+f.crowdT || 0)) % 1e13,
    /* scenes: the venue floating in space (everyone drifts), the stage filling with water (everyone swims) */
    space: f.space ? 1 : 0, water: f.water ? 1 : 0,
    floor: FX_FLOOR.indexOf(f.floor) >= 0 ? f.floor : "club", stage: f.stage === "gold" ? "gold" : "normal" };
}
/* a character's look: 8 letters/digits (see art.js), or nothing */
function look(s) { return typeof s === "string" && /^[0-9a-z]{8,12}(~([shtb][0-9a-f]{6}){1,4})?$/.test(s) ? s : ""; }

function viewerList(room) {
  var r = rooms[room]; if (!r) return [];
  var out = [];
  r.viewers.forEach(function(v, id) { var o = { id: id, name: v.name, x: v.x, y: v.y, color: v.color, look: v.look || "", dance: v.dance || 0 };
    if (v.ws && v.ws.bot) o.bot = 1;   /* a bot (Key Quest plays its turns for it) */
    if (v.kit) o.kit = v.kit;   /* kart looks + jam room gear, so someone joining sees them straight away */
    if (v.pose && v.dance >= 4) { o.pose = v.pose; o.combo = v.combo || 0; if (v.fd) o.fd = v.fd; }
    out.push(o); });
  return out;
}

/* Allow a short burst, then at most `perSec` messages a second. */
/* JUMP ON STAGE: up to 3 viewers can play an instrument on stage between songs. Their notes go to the whole room.
   Starting a song (or a game) sends everyone back to the floor, and nobody can jump up while a song is on. */
var STAGE_MAX = 3;
function stageList(r) { return Object.keys(r.stage || {}).map(function(k) { return { id: k, inst: r.stage[k].inst || "", lv: r.stage[k].lv || 0 }; }); }   /* lv: their performer level (the room XP boost) */
/* someone is performing in this room: the host (Performer ON) or a guest who claimed it, still in the room */
function livePerf(r) { return !!(r.perfHostId && r.viewers.has(r.perfHostId)); }
function gameOn(r) { var rd = r.round, ph = rd && rd.phase; return !!((ph && ph !== "off" && ph !== "result") || (r.match && !r.match.over)); }   /* a game is being played (jam = no game) */
function stageSend(code, why) { var r = rooms[code]; if (!r) return; broadcast(code, { type: "stage", list: stageList(r), song: gameOn(r) ? 1 : 0, game: gameOn(r) ? 1 : 0, ph: r.perfHostId || "", why: why || "" }); }
/* a game starting: the stage is the performer's. Performer ON from a phone: the host goes up and plays (out of the game);
   anyone else on stage goes back to the floor to play. Jam (no game): the stage is open to everyone, songs or not */
function stageForGame(code) { var r = rooms[code]; if (!r) return; var ph = r.perfHostId, keep = ph && r.viewers.has(ph); var had = Object.keys(r.stage || {}).filter(function(k) { return k !== ph; }).length;
  var st = {}; if (keep) st[ph] = (r.stage && r.stage[ph]) || { inst: "" }; r.stage = st; if (had || keep) stageSend(code, had ? "game" : ""); }
function stageClear(code, why) { var r = rooms[code]; if (!r) return; var had = r.stage && Object.keys(r.stage).length; r.stage = {}; if (had || why) stageSend(code, why); }
function allow(ws, key, burst, perSec) {
  var now = Date.now(), b = ws._rate || (ws._rate = {}), s = b[key] || (b[key] = { n: burst, t: now });
  s.n = Math.min(burst, s.n + (now - s.t) / 1000 * perSec); s.t = now;
  if (s.n < 1) return false;
  s.n -= 1; return true;
}

/* one message from a connection (also used by the room-filling bots, whose "connections" live in this process) */
function onMessage(ws, raw, isBinary) {
  /* the performer's stream packets are big; so is the performer's round start (a long song's step chart, a custom kart track),
     so the performer may send text up to 240 KB. Everyone else is capped at 16 KB, and anything larger drops the sender. */
  if (isBinary && ws.role === "performer") { relayStream(ws, raw); return; }
  var songPiece = ws.role === "viewer" && raw.length <= 240 * 1024 && String(raw.slice(0, 40)).indexOf('"song-req-chunk"') >= 0;   /* a piece of a song file a player is sending the host (rate-limited below) */
  if (raw.length > (ws.role === "performer" || songPiece ? 240 * 1024 : 16 * 1024)) { console.log("Dropped an oversized message (" + raw.length + " bytes) from a " + (ws.role || "new connection")); try { ws.terminate(); } catch (e) {} return; }
  if (isBinary) return;
  var msg;
  try { msg = JSON.parse(raw); } catch(e) { return; }
  if (!msg || typeof msg !== "object" || typeof msg.type !== "string") return;
  /* clock sync (TV mode): everyone measures the gap between their clock and the server's, so phones and the TV agree on "now" */
  if (msg.type === "ping") { if (!allow(ws, "ping", 4, 2)) return; var rt = +msg.rtt; if (isFinite(rt) && rt > 0) ws.rtt = Math.min(1000, Math.round(ws.rtt ? ws.rtt * 0.7 + rt * 0.3 : rt)); send(ws, { type: "pong", t: +msg.t || 0 }); return; }   /* the network readout, and each player's ping for fair hits */
  if (msg.type === "time") { if (!allow(ws, "time", 20, 6)) return; send(ws, { type: "time", c: +msg.c || 0, s: Date.now() }); return; }

  /* ── Performer creates room ── */
  if (msg.type === "create-room") {
    if (ws.role) return;                       // one role per connection
    var code = genCode();                      // never a client-chosen code: that let anyone take over a live room
    rooms[code] = { key: genId() + genId(), performer: ws, viewers: new Map(), state: {}, video: null, round: null, roundN: 0, totals: {}, performerName: str(msg.name, 24) || "Performer", performerLook: look(msg.look) };
    if (msg.kq) rooms[code].kq = { pub: !!msg.pub, open: true };
    if (msg.noPerf) rooms[code].noPerf = true;
    var psz = Math.floor(+msg.size || 0); if (psz >= 2 && psz <= 16) rooms[code].size = psz;   /* Jam session party size (optional): people past it get "room full" (bots don't count) */   /* "Performer off": the host just plays; no performer character on the stage or the floor */   /* a Key Quest room: 8 players at most; public ones show in "Find a game" */
    ws.room = code;
    ws.role = "performer";
    send(ws, { type: "room-created", room: code, key: rooms[code].key, version: VERSION, host: HOSTED, hostName: HOST_NAME });
    console.log("Room created:", code);
    return;
  }

  /* ── Audience joins room ── */
  /* ── Performer coming back after a dropped connection: same room, same audience, if they have the room's key ── */
  /* ── Rooms on your WiFi: rooms whose host is on the same network (same public address) as you. On a server running on
     the host's own machine everyone is on the same network, so every room shows. ── */
  if (msg.type === "nearby") {
    if (!allow(ws, "near", 6, 0.5)) return;
    var near = [];
    Object.keys(rooms).forEach(function(code) { var rm = rooms[code]; if (!rm.performer) return;
      if (HOSTED === "self" || (ws.ip && rm.performer.ip && rm.performer.ip === ws.ip)) {
        var n = 0; rm.viewers.forEach(function(v) { if (!v.ws.bot) n++; });
        near.push({ room: code, name: rm.performerName || "Host", n: n });
      } });
    send(ws, { type: "nearby", rooms: near.slice(0, 8) });
    return;
  }
  /* ── Rooms that need a performer, for "Perform in a room" on the join screen: live rooms with players in them and nobody
     performing (the host isn't, and no guest has claimed it). The host can switch the listing off (perf-listed). ── */
  if (msg.type === "perf-list") {
    if (!allow(ws, "pfl", 10, 1)) return;
    var pl = [];
    Object.keys(rooms).forEach(function(code) { var rm = rooms[code]; if (!rm.performer || rm.perfUnlisted || rm.kq || livePerf(rm)) return;
      var n = 0, b = 0; rm.viewers.forEach(function(v) { if (v.ws.bot) b++; else n++; }); if (n + b < 1) return;
      var rd = rm.round, mode = rd && rd.phase && rd.phase !== "off" ? (rd.mode || "") : ""; pl.push({ room: code, name: rm.performerName || "Host", n: n, bots: b, game: mode, song: rm.songOn ? 1 : 0 }); });
    pl.sort(function(a, c) { return (c.n + c.bots) - (a.n + a.bots); });
    send(ws, { type: "perf-list", rooms: pl.slice(0, 30) });
    return;
  }
  /* ── Key Quest rooms waiting for players, for "Find a game" (public ones only) ── */
  if (msg.type === "kq-list") {
    if (!allow(ws, "kql", 10, 1)) return;
    var open = [];
    Object.keys(rooms).forEach(function(code) { var rm = rooms[code]; if (!rm.performer || !rm.kq || !rm.kq.pub || !rm.kq.open) return;
      var n = kqHumans(rm); if (n < KQ_MAX) open.push({ room: code, name: rm.performerName || "Host", n: n, max: KQ_MAX }); });
    send(ws, { type: "kq-list", rooms: open.slice(0, 30) });
    return;
  }
  if (msg.type === "song-req-res") {
    if (ws.role !== "performer" || !ws.room || !rooms[ws.room]) return;
    var tv = rooms[ws.room].viewers.get(str(msg.to, 20));
    if (tv) send(tv.ws, { type: "song-req-res", rid: str(msg.rid, 20), ok: !!msg.ok, title: str(msg.title, 120), why: str(msg.why, 120) });
    return;
  }
  if (msg.type === "end-room") { if (ws.role === "performer") ws.ending = true; return; }
  if (msg.type === "resume-room") {
    if (ws.role) return;
    var rc = str(msg.room, 12).toUpperCase(), rr = rooms[rc];
    if (!rr && process.uptime() < 240 && /^[A-Z]{4}$/.test(rc) && str(msg.key, 40).length >= 12) {   /* the server just restarted (an update): the host's room comes back under the same code, so everyone's links still work */
      rr = rooms[rc] = { key: str(msg.key, 40), performer: null, viewers: new Map(), state: {}, video: null, round: null, roundN: 0, totals: {}, performerName: "Performer", performerLook: null }; console.log("Room restored after restart:", rc); }
    if (!rr || !rr.key || str(msg.key, 40) !== rr.key) { send(ws, { type: "resume-failed" }); return; }
    if (rr.performer && rr.performer !== ws) { var old = rr.performer; old.role = null; old.room = null; try { old.terminate(); } catch (e) {} }   /* a stale socket that hadn't noticed it was dead */
    if (rr.goneT) { clearTimeout(rr.goneT); rr.goneT = null; }
    rr.performer = ws; ws.room = rc; ws.role = "performer";
    if (msg.name) rr.performerName = str(msg.name, 24) || rr.performerName; if (msg.look) rr.performerLook = look(msg.look); if (msg.noPerf !== undefined) rr.noPerf = !!msg.noPerf; broadcast(rc, { type: "noperf", v: rr.noPerf ? 1 : 0 });   /* back from a restart (or a reconnect): the performer's name, look and "no performer" come back too, not a stand-in called Performer */
    send(ws, { type: "room-resumed", room: rc, key: rr.key, version: VERSION, host: HOSTED, hostName: HOST_NAME });
    rr.viewers.forEach(function(v, vid) { send(ws, { type: "viewer-join", id: vid, name: v.name, x: v.x, y: v.y, color: v.color, look: v.look, kit: v.kit || undefined }); });
    send(ws, { type: "viewer-count", count: rr.viewers.size });
    broadcast(rc, { type: "performer-back" });
    console.log("Performer back in room", rc);
    return;
  }

  if (msg.type === "join-room") {
    if (ws.role) return;
    var roomCode = str(msg.room, 12).toUpperCase();
    var r = rooms[roomCode];
    if (!r) { send(ws, { type: "error", msg: "Room not found" }); return; }
    /* a TV screen: sees the whole show, isn't a player (no character, not counted, sends nothing) */
    if (msg.screen) {
      ws.room = roomCode; ws.role = "screen"; ws.watch = !!msg.watch; (r.screens || (r.screens = new Set())).add(ws);   /* watch: the performer's own game view, not a TV */
      send(ws, { type: "room-state", version: VERSION, host: HOSTED, hostName: HOST_NAME, noPerf: r.noPerf ? 1 : 0, yourId: "tv", screen: 1, viewers: viewerList(roomCode), performerState: r.state, video: liveVideo(r), stream: r.stream || null,
        performer: { name: r.performerName || "Performer", look: r.performerLook || "" }, round: roundPublic(r), totals: totalsList(r), fx: r.fx || null, perfPos: r.perfPos || null,
        stage: { list: stageList(r), song: r.songOn ? 1 : 0 }, band: r.band && r.band.m && r.band.m.length ? r.band : null, av: r.av || 0 });
      if (r.performer) send(r.performer, { type: "tv-count", count: tvCount(r) });
      console.log("A TV screen joined room", roomCode);
      return;
    }
    if (r.viewers.size >= MAX_VIEWERS) { send(ws, { type: "error", msg: "Room is full" }); return; }
    if (r.size && !ws.bot) { var hn = 0; r.viewers.forEach(function(v) { if (!(v.ws && v.ws.bot)) hn++; }); if (hn >= r.size) { send(ws, { type: "error", msg: "That party is full (" + r.size + " players)" }); return; } }
    if (r.kq && !ws.bot && !(msg.hostKey && str(msg.hostKey, 40) === r.key)) {
      if (!r.kq.open) { send(ws, { type: "error", msg: "That Key Quest has already started" }); return; }
      if (kqHumans(r) >= KQ_MAX) { send(ws, { type: "error", msg: "That Key Quest is full (" + KQ_MAX + " players)" }); return; }
    }
    var id = genId();
    ws.room = roomCode;
    ws.role = "viewer";
    ws.viewerId = id;
    ws.viewerName = str(msg.name, 24) || "Anonymous";
    ws.viewerColor = color(msg.color);
    ws.viewerLook = look(msg.look);
    /* the performer playing the game themselves (from their own page): their bot steps aside, they're them */
    if (msg.hostKey && r.key && str(msg.hostKey, 40) === r.key && !ws.bot) {
      if (r.pPlayer && r.pPlayer !== ws) { try { r.pPlayer.terminate(); } catch (e) {} }
      r.pPlayer = ws; ws.hostPlayer = true; ws.viewerName = r.performerName || "Performer"; if (r.performerLook) ws.viewerLook = look(r.performerLook);
      if (r.pbot) { var pbx = r.pbot.x, pby = r.pbot.y; BOTS.perfBot(roomCode, false); ws.takeXY = [pbx, pby]; }
    }
    var startX = +(0.25 + Math.random() * 0.5).toFixed(3);   // 0.25–0.75 normalized
    var startY = +(0.35 + Math.random() * 0.30).toFixed(3); // 0.35–0.65 normalized
    if (ws.takeXY) { startX = ws.takeXY[0]; startY = ws.takeXY[1]; }   /* right where your bot was */
    r.viewers.set(id, { ws: ws, name: ws.viewerName, x: startX, y: startY, color: ws.viewerColor, look: ws.viewerLook });
    if (ws.hostPlayer && r.performer) send(r.performer, { type: "pbot-info", on: false, playing: true });

    // Send room state to new viewer
    send(ws, {
      type: "room-state", version: VERSION, host: HOSTED, hostName: HOST_NAME, noPerf: r.noPerf ? 1 : 0, solo: r.solo ? 1 : 0, soloRise: r.soloRise ? 1 : 0, soloFire: r.soloFire ? 1 : 0, soloNeon: r.soloNeon ? 1 : 0, soloSpeed: r.soloSpeed ? 1 : 0,
      yourId: id,
      viewers: viewerList(roomCode),
      performerState: r.state,
      video: liveVideo(r),
      stream: r.stream || null,
      performer: { name: r.performerName || "Performer", look: r.performerLook || "" },
      round: roundPublic(r),
      gvote: r.gvote && !r.gvote.done ? gvotePublic(r.gvote) : null,
      svote: r.svote && !r.svote.done ? svotePublic(r.svote) : null,
      voiceOpen: r.voice && Object.keys(r.voice).some(function(k) { return r.voice[k].mic; }) ? 1 : 0,   /* someone's talking: join in, listening */
      voiceSongs: r.voiceSongs ? 1 : 0,   /* the host lets voice stay on during songs */
      pl: r.pl || null,   /* party: the playlist being built and the show's progress */
      totals: totalsList(r),
      fx: r.fx || null,
      perfPos: r.perfPos || null,
      vibe: r.vibe ? 1 : 0,
      stage: { list: stageList(r), song: r.songOn ? 1 : 0 },
      band: r.band && r.band.m && r.band.m.length ? r.band : null,
      av: r.av || 0,
      tvp: r.tvp && Date.now() - r.tvp.at < 8000 ? { p: r.tvp.p, s: r.tvp.s, on: r.tvp.on } : null,
      kq: r.kq ? { pub: r.kq.pub ? 1 : 0, open: r.kq.open ? 1 : 0, state: r.kqLast || null } : null   /* Key Quest: the board as it stands */
    });

    // Notify everyone else
    broadcast(roomCode, { type: "viewer-join", id: id, name: ws.viewerName, x: startX, y: startY, color: ws.viewerColor, look: ws.viewerLook, bot: ws.bot ? 1 : undefined }, ws);

    // Tell performer viewer count
    if (r.performer) send(r.performer, { type: "viewer-count", count: r.viewers.size });
    if (!ws.bot) console.log(ws.viewerName, "joined room", roomCode, "(" + r.viewers.size + " viewers)");
    if (r.botFill && !ws.bot) setImmediate(function() { BOTS.rebalance(roomCode); });   /* a real person: a bot makes room */
    return;
  }
  if (ws.role === "screen") return;   /* a TV screen only watches */

  /* ── Song requests: a player sends the host a YouTube link, or a song file in pieces (each under the message limit); the
     host approves or drops it, and the answer goes back to that player only ── */
  if (msg.type === "song-req" || msg.type === "song-req-chunk") {
    if (ws.role !== "viewer" || !ws.room || !rooms[ws.room]) return;
    var rq = rooms[ws.room];
    if (msg.type === "song-req") {
      if (!allow(ws, "sreq", 4, 0.1)) { send(ws, { type: "song-req-res", ok: false, why: "Slow down: one song at a time" }); return; }
      var out = { type: "song-req", from: ws.viewerId, name: ws.viewerName, rid: str(msg.rid, 20) };
      if (msg.yt) { var yid = str(msg.yt, 11); if (!/^[A-Za-z0-9_-]{11}$/.test(yid)) return; out.yt = yid; out.title = str(msg.title, 120); }
      else if (msg.track) { var trk = str(msg.track, 120); if (!/^[^\/\\]+\.(mp3|m4a|wav|ogg|flac|aac|opus)$/i.test(trk)) return; out.track = trk; }   /* one of the game's own songs, by file name */
      else { out.file = str(msg.file, 120); out.size = Math.min(16 * 1024 * 1024, Math.max(0, +msg.size || 0)); out.n = Math.min(120, Math.max(1, +msg.n || 1)); out.mime = str(msg.mime, 40); }
      var deliver = function() { if (rq.performer) send(rq.performer, out); else send(ws, { type: "song-req-res", rid: out.rid, ok: false, why: "The host isn't here right now" }); };
      if (out.yt && (!out.title || /^youtube video$/i.test(out.title))) ytTitle(out.yt, function(t) { if (t) out.title = t; deliver(); });   /* the video's real name */
      else deliver();
      return;
    }
    if (!allow(ws, "sreqc", 130, 30)) return;   /* the pieces of a file: a song's worth in a few seconds, no more */
    if (rq.performer && typeof msg.d === "string" && msg.d.length < 240 * 1024) send(rq.performer, { type: "song-req-chunk", from: ws.viewerId, rid: str(msg.rid, 20), i: +msg.i | 0, d: msg.d });
    return;
  }

  /* ── Performer broadcasts ── */
  /* ── Voice between songs (performer and audience): the server only introduces people and passes their WebRTC
     setup messages along; the audio itself goes straight between players. At most VOICE_MAX talkers per room. ── */
  /* ── LAN links: players on the same WiFi also send each other positions directly (WebRTC). The server only introduces
     them (who's in the room) and passes the setup messages along; it stays in charge of the game either way. ── */
  if (ws.room && rooms[ws.room] && (msg.type === "p2p-hi" || msg.type === "p2p-sig")) {
    var lr = rooms[ws.room]; lr.p2p = lr.p2p || new Map();
    lr.p2p.forEach(function(w, k) { if (!w || w.readyState !== 1 || w.room !== ws.room) lr.p2p.delete(k); });
    if (msg.type === "p2p-hi") {
      if (!ws.viewerId || ws.bot || !allow(ws, "p2phi", 4, 0.2)) return;
      var lme = ws.viewerId, lpeers = []; lr.p2p.forEach(function(w, k) { if (k !== lme) lpeers.push(k); });
      lr.p2p.set(lme, ws);
      try { ws.send(JSON.stringify({ type: "p2p-peers", me: lme, peers: lpeers.slice(0, 12) })); } catch (e) {}
      return;
    }
    var lfrom = ws.viewerId, lto = lr.p2p.get(String(msg.to || ""));
    if (!lfrom || lr.p2p.get(lfrom) !== ws || !lto || !allow(ws, "p2psig", 160, 60)) return;
    var ld = msg.d && typeof msg.d === "object" ? msg.d : null; if (!ld || JSON.stringify(ld).length > 8000) return;
    try { lto.send(JSON.stringify({ type: "p2p-sig", from: lfrom, d: ld })); } catch (e) {}
    return;
  }
  if (ws.room && rooms[ws.room] && typeof msg.type === "string" && msg.type.indexOf("voice-") === 0) {
    var vr = rooms[ws.room], vid = ws.role === "performer" ? "performer" : ws.viewerId;
    if (!vid && msg.type !== "voice-songs") return;
    vr.voice = vr.voice || {};   /* id -> { mic: 0/1 }: everyone in voice; only those with the mic on count towards VOICE_MAX */
    var vSend = function(id, o) { var t = id === "performer" ? vr.performer : (vr.viewers.get(id) || {}).ws; if (t) try { t.send(JSON.stringify(o)); } catch(e) {} };
    var vPeers = function() { return Object.keys(vr.voice).filter(function(k) { return k !== vid; }).map(function(k) { return { id: k, mic: vr.voice[k].mic ? 1 : 0 }; }); };
    var vTalkers = function() { return Object.keys(vr.voice).filter(function(k) { return vr.voice[k].mic; }); };
    if (msg.type === "voice-join") {   /* in, listening */
      if (!allow(ws, "vjoin", 6, 0.3)) return;
      if (!vr.voice[vid]) vr.voice[vid] = { mic: 0 };
      vSend(vid, { type: "voice-peers", peers: vPeers() });
      broadcast(ws.room, { type: "voice-on", id: vid, mic: vr.voice[vid].mic }, ws);
      return;
    }
    if (msg.type === "voice-songs") { if (ws.role === "performer") { vr.voiceSongs = msg.on ? 1 : 0; broadcast(ws.room, { type: "voice-songs", on: vr.voiceSongs }); } return; }   /* the host lets voice stay on during songs */
    if (msg.type === "voice-leave") { if (vr.voice[vid]) { delete vr.voice[vid]; broadcast(ws.room, { type: "voice-off", id: vid }, ws); } return; }
    if (!vr.voice[vid]) return;
    if (msg.type === "voice-mic") {   /* mic on (a talker slot, if one is free) or off */
      if (!allow(ws, "vmic", 8, 1)) return;
      if (msg.on) {
        var tk = vTalkers().filter(function(k) { return k !== vid; });
        if (tk.length >= VOICE_MAX) { vSend(vid, { type: "voice-full", max: VOICE_MAX }); return; }
        var first = !tk.length && !vr.voice[vid].mic;
        vr.voice[vid].mic = 1;
        vSend(vid, { type: "voice-peers", peers: vPeers() });   /* so the new talker can call everyone it isn't connected to */
        broadcast(ws.room, { type: "voice-mic", id: vid, on: 1 }, ws);
        if (first) broadcast(ws.room, { type: "voice-open" });   /* the first talker: everyone in the room joins in, listening */
      } else if (vr.voice[vid].mic) { vr.voice[vid].mic = 0; broadcast(ws.room, { type: "voice-mic", id: vid, on: 0 }, ws); }
      return;
    }
    if (msg.type === "voice-talk") { if (!vr.voice[vid].mic || !allow(ws, "vtalk", 12, 4)) return; broadcast(ws.room, { type: "voice-talk", id: vid, on: msg.on ? 1 : 0 }, ws); return; }
    if (msg.type === "voice-sig") {
      var to = String(msg.to || ""); if (!vr.voice[to] || !allow(ws, "vsig", 80, 30)) return;
      vSend(to, { type: "voice-sig", from: vid, d: msg.d });
      return;
    }
    return;
  }
  if (ws.room && rooms[ws.room] && msg.type === "team-pick") {
    var tpr = rooms[ws.room], tpp = tpr && tpr.teamPick, tpt = msg.t === 1 ? 1 : msg.t === 0 ? 0 : -1; if (!tpp || tpt < 0 || tpp.hum.indexOf(ws.viewerId) < 0 || !allow(ws, "tpick", 10, 3)) return;
      var tpc = 0; for (var tk in tpp.picks) if (tpp.picks[tk] === tpt && tk !== ws.viewerId) tpc++; if (tpc >= tpp.cap) return;   /* that side is full */
      tpp.picks[ws.viewerId] = tpt; broadcast(ws.room, teamPickPublic(tpr)); if (tpp.hum.every(function(id) { return tpp.picks[id] === 0 || tpp.picks[id] === 1; })) { clearTimeout(tpp.timer); tpp.timer = setTimeout(function() { teamPickDone(ws.room); }, 1200); } return; }
  if (ws.role === "performer" && ws.room && rooms[ws.room]) {
    if (msg.type === "round-start" || msg.type === "round-play" || msg.type === "round-end" || msg.type === "round-vote" || msg.type === "round-bvote") { roundMessage(ws, msg); return; }
    /* fill the room with bots up to this many people (0 = no bots) */
    if (msg.type === "bots") { BOTS.setFill(ws.room, msg.fill); return; }
    /* song effects on the map (Beat Battle, Soccer Kart): off unless the host turns them on when starting the game */
    if (msg.type === "vibe") { rooms[ws.room].vibe = msg.on ? 1 : 0; broadcast(ws.room, { type: "vibe", on: rooms[ws.room].vibe }); var vrd = rooms[ws.room].round; if (!rooms[ws.room].vibe && vrd && vrd.push && PUSH && PUSH.setPart) PUSH.setPart(vrd.push.st, vrd.push.I, "", Date.now()); return; }
    if (msg.type === "push-match") { if (msg.op === "start") matchStart(ws.room, msg); else if (msg.op === "stop") matchStop(ws.room); return; }   /* BEAT BATTLE: best of 3 */
    if (msg.type === "kq-open") { var kr = rooms[ws.room]; if (kr.kq) kr.kq.open = !!msg.open; return; }   /* Key Quest: the game started (closed to new players) or back to the lobby */
    if (msg.type === "perf-host") {   /* the phone host's own page (engine) naming the host's player: Performer ON, they perform during games */
      var phr = rooms[ws.room]; if (!phr || phr.performer !== ws) return;
      if (!msg.on && phr.perfGuest && phr.perfGuest === phr.perfHostId && phr.viewers.has(phr.perfGuest)) { var hv = str(msg.vid, 40); if (hv && phr.viewers.has(hv)) phr.hostVid = hv; return; }   /* a guest is performing: the host with Performer off leaves them be */
      if (msg.on) phr.perfGuest = null;   /* the host takes the stage back */
      var old = phr.perfHostId && phr.viewers.get(phr.perfHostId);
      if (old && old.ws) old.ws.watch = false;
      var vid = str(msg.vid, 40), pv = vid && phr.viewers.get(vid); if (pv) phr.hostVid = vid; phr.perfHostId = msg.on && pv ? vid : null;   /* hostVid: the host's own player, Performer on or off */
      if (pv && pv.ws) pv.ws.watch = !!phr.perfHostId;   /* sits out of the games (teams, matches): they're the music */
      if (phr.perfHostId && gameOn(phr)) stageForGame(ws.room); else stageSend(ws.room, ""); return;
    }
    if (msg.type === "perf-listed") { var plr = rooms[ws.room]; if (plr && plr.performer === ws) plr.perfUnlisted = !msg.on; return; }   /* the host: list the room for performers, or not */
    if (msg.type === "pbot") { var pr = rooms[ws.room]; if (pr) { pr.pbotOn = !!msg.on; BOTS.perfBot(ws.room, pr.pbotOn && !pr.pPlayer); } return; }
    if (msg.type === "gvote-open") { gvoteOpen(ws.room, msg); return; }
    if (msg.type === "svote-open") { svoteOpen(ws.room, msg); return; }
    if (msg.type === "svote-close") { var sr = rooms[ws.room]; if (sr.svote) svoteClose(ws.room, sr.svote); return; }
    if (msg.type === "svote-cancel") { var sr2 = rooms[ws.room]; if (sr2.svote && !sr2.svote.done) { svoteStop(sr2); broadcast(ws.room, { type: "svote", cancel: 1 }); } return; }
    if (msg.type === "gvote-close") { var gr = rooms[ws.room]; if (gr.gvote) gvoteClose(ws.room, gr.gvote); return; }
    if (msg.type === "gvote-cancel") { var gr2 = rooms[ws.room]; if (gr2.gvote && !gr2.gvote.done) { gvoteStop(gr2); broadcast(ws.room, { type: "gvote", cancel: 1 }); } return; }
    /* Ball Run: the host's page rolls the ball (steered by the arrows); everyone sees it where the host says it is */
    if (msg.type === "ball") {
      if (!allow(ws, "ball", 40, 24)) return;
      if (rooms[ws.room].round) rooms[ws.room].round.ballHostAt = Date.now();   /* the host is steering: the server's own ball steps aside */
      var bu = +msg.u, bv = +msg.v, bvu = +msg.vu, bvv = +msg.vv;
      if (![bu, bv, bvu, bvv].every(isFinite)) return;
      var cl = function(x, m) { return Math.round(Math.max(-m, Math.min(m, x)) * 1000) / 1000; };
      broadcast(ws.room, { type: "ball", u: cl(bu, 1.2), v: cl(bv, 1.2), vu: cl(bvu, 3), vv: cl(bvv, 3), k: intIn(msg.k, 0, 9, 0), s: Date.now() }, ws);
      return;
    }
    /* Dragon riders: the performer's arrows send out imps and skulls, then (in the boss fight) flaming notes from the organ's pipes */
    if (msg.type === "drg") {
      if (!allow(ws, "drg", 12, 8)) return;
      broadcast(ws.room, { type: "drg", k: intIn(msg.k, 0, 3, 0), s: Date.now() }, ws);
      return;
    }
    if (!PERFORMER_TYPES[msg.type]) return;
    /* TV MODE: the laptop on the TV is the clock the phones play to. tvpos = the song position being heard right now, at server time s */
    if (msg.type === "tvpos") { if (!allow(ws, "tvpos", 10, 4)) return; var tp = +msg.p, ts = +msg.s; if (!isFinite(tp) || !isFinite(ts)) return;
      var tvr = rooms[ws.room]; tvr.tvp = { p: Math.round(tp), s: Math.round(ts), at: Date.now(), on: msg.on ? 1 : 0 }; broadcast(ws.room, { type: "tvpos", p: tvr.tvp.p, s: tvr.tvp.s, on: tvr.tvp.on }, ws); return; }
    if (msg.type === "av") { var avr = rooms[ws.room], am = Math.round(+msg.ms); if (!isFinite(am)) return; avr.av = Math.max(-300, Math.min(800, am)); broadcast(ws.room, { type: "av", ms: avr.av }, ws); return; }   /* how late the TV's sound is */
    if (msg.type === "cal") { if (!allow(ws, "cal", 6, 1)) return; broadcast(ws.room, { type: "cal", on: msg.on ? 1 : 0 }, ws); return; }   /* the sync check: phones show a tap button */
    if (msg.type === "band") {   /* the auto band: who's in it and the pace, or one hit / beat as the song plays */
      if (!allow(ws, "band", 40, 20)) return;
      var BM = ["drums", "bass", "electric", "acoustic", "keys"], bo = { type: "band" };
      if (Array.isArray(msg.m)) { bo.m = msg.m.filter(function(k) { return BM.indexOf(k) >= 0; }).slice(0, 4); rooms[ws.room].band = { m: bo.m, p: "mid" }; }
      if (msg.p === "slow" || msg.p === "mid" || msg.p === "fast") { bo.p = msg.p; if (rooms[ws.room].band) rooms[ws.room].band.p = msg.p; }
      if (["k", "s", "h", "b"].indexOf(msg.e) >= 0) { bo.e = msg.e; bo.i = (msg.i | 0) % 100000; bo.ms = Math.max(150, Math.min(2000, msg.ms | 0)); }
      broadcast(ws.room, bo, ws); return;
    }
    if (msg.type === "song-on") { var so = rooms[ws.room]; if (msg.on) { so.songAt = Date.now(); so.sAct = {}; } else { if (so.songOn || so.songAt) applauseOpen(ws.room); so.songAt = 0; } so.songOn = !!msg.on; stageSend(ws.room, ""); return; }   /* a song that ends with someone performing it: the Applause-o-meter */   /* songs no longer clear the stage: in jam anyone can play along */   /* a song starts: everyone off the stage */
    if (msg.type === "state") rooms[ws.room].state = msg;
    if (msg.type === "video") { if (msg.action === "stop") rooms[ws.room].video = null; else { rooms[ws.room].video = msg; rooms[ws.room].videoAt = Date.now(); } }
    if (msg.type === "stream") rooms[ws.room].stream = msg.active ? msg : null;
    if (msg.type === "pl-state") {
      /* party: the playlist everyone's building (title + who added it) and the show's progress, kept for latecomers and the TV */
      if (!allow(ws, "pl", 10, 3)) return;
      var items = Array.isArray(msg.items) ? msg.items.slice(0, 40).map(function(it) { return { t: str(it && it.t, 80), by: str(it && it.by, 24) }; }) : [];
      var sh = msg.show && typeof msg.show === "object" ? { on: msg.show.on ? 1 : 0, n: intIn(msg.show.n, 0, 99, 0), i: intIn(msg.show.i, 0, 99, 0), now: str(msg.show.now, 80) } : null;
      var tv = msg.tv === 0 ? 0 : 1;   /* 0: just phones, no TV */
      rooms[ws.room].pl = { items: items, show: sh, party: msg.party ? 1 : 0, tv: tv };
      broadcast(ws.room, { type: "pl-state", items: items, show: sh, party: msg.party ? 1 : 0, tv: tv }, ws);
      return;
    }
    if (msg.type === "show-fx") {
      // the show's effects (lights, fog, lasers, darkness, weather, sunset, fire, fireworks): kept for latecomers
      var fx = showFx(msg.fx); if (!fx) return;
      rooms[ws.room].fx = fx;
      broadcast(ws.room, { type: "show-fx", fx: fx }, ws);
      return;
    }
    /* hanging out between songs: the performer walks the floor (on = off the stage, x/y where on the floor) */
    if (msg.type === "perf-pos") {
      var hx = unit(msg.x), hy = unit(msg.y);
      if (hx === null || hy === null || !allow(ws, "ppos", 20, 15)) return;
      rooms[ws.room].perfPos = { on: msg.on ? 1 : 0, x: hx, y: hy };
      broadcast(ws.room, { type: "perf-pos", on: msg.on ? 1 : 0, x: hx, y: hy }, ws);
      return;
    }
    /* the performer talking: everyone sees it in the chat and over the performer's head */
    if (msg.type === "solo") { var so2 = rooms[ws.room]; so2.solo = !!msg.on; so2.soloRise = so2.solo && !!msg.rise; so2.soloFire = so2.solo && !!msg.fire; so2.soloNeon = so2.solo && !!msg.neon; so2.soloSpeed = so2.solo && !!msg.speed; broadcast(ws.room, { type: "solo", on: so2.solo ? 1 : 0, rise: so2.soloRise ? 1 : 0, fire: so2.soloFire ? 1 : 0, neon: so2.soloNeon ? 1 : 0, speed: so2.soloSpeed ? 1 : 0 }, ws); return; }   /* GUITAR SOLO on/off */
    if (msg.type === "pluck") { var pr2 = rooms[ws.room], nw2 = Date.now(); if (pr2.pluckT && nw2 - pr2.pluckT < 35) return; pr2.pluckT = nw2;   /* each string picked: up to ~28 a second */
      var pm = Math.round(+msg.m), pvv = +msg.v; broadcast(ws.room, { type: "pluck", m: isFinite(pm) ? Math.max(0, Math.min(127, pm)) : 60, v: isFinite(pvv) ? Math.max(0, Math.min(1, Math.round(pvv * 100) / 100)) : 0.5 }, ws); return; }
    if (msg.type === "song-part") {
      /* which part of the song is playing (verse, chorus, solo, finale...), or "" when it ends: for the audience's banner */
      var part = msg.k === "" ? "" : SECTION_NAMES.indexOf(msg.k) >= 0 ? msg.k : /^\uD83D\uDCFA Ad break/.test(String(msg.k || "")) ? str(msg.k, 60) : null;   /* or the ad-break notice */
      if (part === null || !allow(ws, "part", 4, 1)) return;
      rooms[ws.room].part = part;
      broadcast(ws.room, { type: "song-part", k: part }, ws);
      var prd = rooms[ws.room].round; if (prd && prd.push && !prd.push.fin && prd.phase === "play" && rooms[ws.room].vibe && PUSH && PUSH.setPart) { var pev = PUSH.setPart(prd.push.st, prd.push.I, SECTION_NAMES.indexOf(part) >= 0 ? part : "", Date.now()); if (pev.length) pushSend(ws.room, prd.push, pev); }   /* Beat Battle: the song's part drives the map (chorus, the drop, finale fireworks) */
      return;
    }
    if (msg.type === "perf-chat") {
      var ptext = str(msg.text, 300);
      if (!ptext || !allow(ws, "chat", 12, 3)) return;
      broadcast(ws.room, { type: "chat", id: "performer", viewerId: "performer", perf: 1, name: rooms[ws.room].performerName || "Performer", color: "#F5C518", text: ptext }, ws);
      return;
    }
    if (msg.type === "perf-name") {
      rooms[ws.room].performerName = str(msg.name, 24) || "Performer";
      if (look(msg.look)) rooms[ws.room].performerLook = look(msg.look);
      broadcast(ws.room, { type: "perf-name", name: rooms[ws.room].performerName, look: rooms[ws.room].performerLook || "" }, ws);
      return;
    }
    broadcast(ws.room, msg, ws);
    return;
  }

  /* ── Viewer messages: chat, position, dancing, dance poses, round scores and votes only ── */
  if (ws.role === "viewer" && ws.room && rooms[ws.room]) {
    if (msg.type === "cal-tap") { var cr = rooms[ws.room]; if (!allow(ws, "caltap", 30, 6)) return; var cs = +msg.s; if (cr.performer && isFinite(cs)) send(cr.performer, { type: "cal-tap", id: ws.viewerId, s: Math.round(cs) }); return; }
    if (msg.type === "stage-fx") {   /* the host, up on stage, running the room's effects from the instrument (Stage FX) */
      var fr2 = rooms[ws.room]; if (!fr2 || !ws.viewerId || (fr2.hostVid !== ws.viewerId && fr2.perfHostId !== ws.viewerId) || !(fr2.stage && fr2.stage[ws.viewerId])) return;
      var sfx = showFx(msg.fx); if (!sfx) return; fr2.fx = sfx; broadcast(ws.room, { type: "show-fx", fx: sfx }); return;
    }
    if (msg.type === "stage-jt") {   /* a stage player sets the Jumbotron's look (background, effects): everyone in the room sees it */
      var sr7 = rooms[ws.room]; if (!sr7 || !ws.viewerId || !(sr7.stage && sr7.stage[ws.viewerId])) return;
      var B7 = { wash: 1, stars: 1, dark: 1, off: 1 }, F7 = { all: 1, rings: 1, eq: 1, none: 1 };
      broadcast(ws.room, { type: "stage-jt", id: ws.viewerId, bg: B7[msg.bg] ? msg.bg : "wash", fx: F7[msg.fx] ? msg.fx : "all" }, ws); return;
    }
    if (msg.type === "stage-snd") {   /* a stage player's sound preset (reverb, chorus, distortion amounts): the room plays their notes through it */
      var sr6 = rooms[ws.room]; if (!sr6 || !ws.viewerId || !(sr6.stage && sr6.stage[ws.viewerId]) || !msg.fx || typeof msg.fx !== "object") return;
      var fx6 = {}, num = function(v, lo, hi) { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0; };
      ["rw", "rd", "cw", "cf", "ct", "cd", "dw", "dd"].forEach(function(k) { fx6[k] = num(msg.fx[k], 0, k === "rd" ? 12 : k === "cf" ? 10 : k === "ct" ? 20 : 1); });
      sr6.stage[ws.viewerId].fx = fx6; broadcast(ws.room, { type: "stage-snd", id: ws.viewerId, fx: fx6 }, ws); return;
    }
    if (msg.type === "stage-join") {
      var sr3 = rooms[ws.room]; if (!sr3.stage) sr3.stage = {};
      if (!allow(ws, "stage", 4, 0.5)) return;
      var isPH = sr3.perfHostId && sr3.perfHostId === ws.viewerId;   /* the performing host: always allowed, never counts toward the 3 */
      if (!isPH && gameOn(sr3)) { send(ws, { type: "stage-no", why: "game" }); return; }
      if (!isPH && !sr3.stage[ws.viewerId] && Object.keys(sr3.stage).filter(function(k) { return k !== sr3.perfHostId; }).length >= STAGE_MAX) { send(ws, { type: "stage-no", why: "full" }); return; }
      sr3.stage[ws.viewerId] = { inst: str(msg.inst, 40) || "", lv: Math.max(0, Math.min(30, msg.lv | 0)) }; stageSend(ws.room, ""); return;
    }
    /* a player who came to perform (picked from "Perform in a room"): if nobody is performing, they're the performer: on the
       stage through the games, out of the teams, the same as a host with Performer ON */
    if (msg.type === "perf-claim") { var pc = rooms[ws.room]; if (!pc || ws.bot) return;
      if (livePerf(pc) && pc.perfHostId !== ws.viewerId) { send(ws, { type: "perf-no", why: "taken" }); return; }
      pc.perfHostId = ws.viewerId; pc.perfGuest = ws.viewerId; ws.watch = true; pc.stage = pc.stage || {}; pc.stage[ws.viewerId] = pc.stage[ws.viewerId] || { inst: "", lv: Math.max(0, Math.min(30, msg.lv | 0)) };
      send(ws, { type: "perf-ok" }); broadcast(ws.room, { type: "chat", id: "performer", viewerId: "performer", perf: 1, name: "Stage", color: "#F5C518", text: "\uD83C\uDFA4 " + ws.viewerName + " is performing" });
      if (gameOn(pc)) stageForGame(ws.room); else stageSend(ws.room, ""); return; }
    if (msg.type === "perf-drop") { var pd = rooms[ws.room]; if (pd && pd.perfGuest === ws.viewerId) { pd.perfGuest = null; if (pd.perfHostId === ws.viewerId) pd.perfHostId = null; ws.watch = false; if (pd.stage) delete pd.stage[ws.viewerId]; stageSend(ws.room, ""); } return; }
    if (msg.type === "stage-leave") { var sr4 = rooms[ws.room]; if (sr4.stage && sr4.stage[ws.viewerId]) { delete sr4.stage[ws.viewerId]; stageSend(ws.room, ""); } return; }
    if (msg.type === "gnote") {   /* a note from someone on stage, for everyone (the performer too) */
      var sr5 = rooms[ws.room]; if (!sr5.stage || !sr5.stage[ws.viewerId] || !allow(ws, "gnote", 80, 50)) return;
      var gm = +msg.midi, gi = str(msg.inst, 40) || "";
      if (msg.on && !(gm >= 0 && gm <= 127)) return;
      if (gi) sr5.stage[ws.viewerId].inst = gi;
      if (msg.on) stageAct(sr5, ws.viewerId, Date.now());
      if (msg.poly && !(gm >= 0 && gm <= 127)) return;
      broadcast(ws.room, { type: "gnote", id: ws.viewerId, on: msg.on ? 1 : 0, midi: msg.on || msg.poly ? gm : 0, inst: gi, mode: str(msg.mode, 10) || "sustain", poly: msg.poly ? 1 : undefined }, ws);   /* poly: chords, each key on and off by its note */
      return;
    }
    if (msg.type === "clap") { var cr = rooms[ws.room], cc = cr && cr.clap; if (!cc || !ws.viewerId || cc.perf.indexOf(ws.viewerId) >= 0) return; cc.taps[ws.viewerId] = Math.min(60, (cc.taps[ws.viewerId] || 0) + Math.max(0, Math.min(4, msg.n | 0))); return; }   /* applause taps, a few at a time */
    if (msg.type === "chat") {
      var text = str(msg.text, 300);
      if (!text || !allow(ws, "chat", 12, 3)) return;
      broadcast(ws.room, { type: "chat", id: ws.viewerId, viewerId: ws.viewerId, name: ws.viewerName, color: ws.viewerColor, text: text, bot: ws.bot ? 1 : undefined }, ws);
      return;
    }
    if (msg.type === "item") {
      /* a quick-slot item used on the jam floor (the trampoline): everyone in the room sees it where it was put down */
      if (["trampoline", "couch", "couch-off"].indexOf(msg.k) < 0 || !allow(ws, "item", 3, 0.2)) return;
      var ix = +msg.x, iy = +msg.y; if (!isFinite(ix) || !isFinite(iy)) return;
      broadcast(ws.room, { type: "item", id: ws.viewerId, k: msg.k, x: Math.max(0, Math.min(1, Math.round(ix * 1000) / 1000)), y: Math.max(0, Math.min(1, Math.round(iy * 1000) / 1000)) }, ws);
      return;
    }
    if (msg.type === "react") {
      /* a quick reaction everyone sees on this dancer: jump, hearts, a big heart, applause, a whistle */
      if (REACTS.indexOf(msg.k) < 0) return;
      if (!allow(ws, "react", 8, 3) || (msg.k === "bigheart" && !allow(ws, "bigheart", 1, 0.25))) return;
      var rh = typeof msg.h === "number" && isFinite(msg.h) ? Math.max(0, Math.min(1, Math.round(msg.h * 100) / 100)) : undefined;   /* a flick jump's height */
      broadcast(ws.room, rh !== undefined ? { type: "react", id: ws.viewerId, k: msg.k, h: rh } : { type: "react", id: ws.viewerId, k: msg.k }, ws);
      return;
    }
    if (msg.type === "swimc") {
      /* coin dive: someone grabbed a coin; the first to claim it gets it, and everyone else's copy disappears */
      var srd2 = rooms[ws.room].round;
      if (!srd2 || srd2.mode !== "swim" || srd2.phase !== "play" || !allow(ws, "swimc", 12, 8)) return;
      var ci = intIn(msg.i, 0, 20000, -1); if (ci < 0) return;
      if (!srd2.swimTaken) srd2.swimTaken = {};
      if (srd2.swimTaken[ci]) return;
      srd2.swimTaken[ci] = ws.viewerId;
      broadcast(ws.room, { type: "swimc", id: ws.viewerId, i: ci }, ws);
      return;
    }
    if (msg.type === "surfc" || msg.type === "surfset") {
      /* crowd surf: a key grabbed (the first to claim it gets it; everyone else's copy disappears), or someone made a set of three
         (the room's first set gets a bonus, so everyone is told who was first) */
      var cs = rooms[ws.room].round;
      if (!cs || cs.mode !== "surf" || cs.phase !== "play" || !allow(ws, msg.type, 12, 8)) return;
      if (msg.type === "surfset") { var first = !cs.surfFirst; if (first) cs.surfFirst = ws.viewerId; broadcast(ws.room, { type: "surfset", id: ws.viewerId, first: first ? 1 : 0 }); return; }
      var ki = intIn(msg.i, 0, 100000, -1); if (ki < 0) return;
      if (!cs.surfTaken) cs.surfTaken = {};
      if (cs.surfTaken[ki]) return;
      cs.surfTaken[ki] = ws.viewerId;
      broadcast(ws.room, { type: "surfc", id: ws.viewerId, i: ki }, ws);
      return;
    }
    if (msg.type === "count-skip") {
      /* Skip timer in a room: when every real player has pressed it (bots don't count), the host starts the game now */
      var cr = rooms[ws.room], crd = cr.round;
      if (!crd || crd.phase !== "countdown" || !allow(ws, "count-skip", 3, 1)) return;
      (crd.skips = crd.skips || {})[ws.viewerId] = 1;
      var need = 0, have = 0; cr.viewers.forEach(function(v, id) { if (v.ws && v.ws.bot) return; need++; if (crd.skips[id]) have++; });
      broadcast(ws.room, { type: "count-skips", have: have, need: need });
      if (have >= need && crd.push && crd.timer) {   /* Beat Battle: the server runs this countdown itself (not the host's engine), so it starts the game here: the skip used to go to the host and nothing happened */
        clearTimeout(crd.timer); crd.timer = null; crd.phase = "play"; crd.playAt = Date.now(); broadcast(ws.room, roundPublic(cr)); if (!crd.tick) crd.tick = setInterval(function() { roundStandings(ws.room); }, 3000); return; }
      if (have >= need && cr.performer) { try { cr.performer.send(JSON.stringify({ type: "count-skip" })); } catch (e) {} }
      return;
    }
    if (msg.type === "drgHit") {
      /* Dragon riders: fireballs that hit the boss organ come off one shared health bar */
      var drd = rooms[ws.room].round;
      if (!drd || drd.mode !== "dragon" || drd.phase !== "play" || !allow(ws, "drgHit", 8, 5)) return;
      if (!drd.boss) { var bmx = 100 + 150 * Math.max(1, rooms[ws.room].viewers.size); drd.boss = { hp: bmx, max: bmx }; }
      if (drd.boss.hp <= 0) return;
      drd.boss.hp = Math.max(0, drd.boss.hp - intIn(msg.d, 0, 20, 0));
      broadcast(ws.room, { type: "drgHp", hp: drd.boss.hp, max: drd.boss.max, id: ws.viewerId });
      if (drd.boss.hp <= 0) {
        dragonEnd(ws.room, "riders");
        /* beaten early: an ENCORE after a few seconds, with half as much health again, until the song ends */
        var eroom = ws.room;
        if (!drd.boss.encT) drd.boss.encT = setTimeout(function() { var er = rooms[eroom], erd = er && er.round; if (erd !== drd || erd.phase !== "play") return;
          drd.boss.n = (drd.boss.n || 0) + 1; drd.boss.max = Math.round(drd.boss.max * 1.5); drd.boss.hp = drd.boss.max; drd.boss.encT = null;
          broadcast(eroom, { type: "drgEncore", n: drd.boss.n, max: drd.boss.max }); }, 4500);
      }
      return;
    }
    if (msg.type === "drgDown") {
      /* a dragon fell: when every rider in this round has fallen, the demon (the performer) wins */
      var ddr = rooms[ws.room].round;
      if (!ddr || ddr.mode !== "dragon" || ddr.phase !== "play" || ddr.dEnd || !allow(ws, "drgDown", 3, 1)) return;
      (ddr.dDown = ddr.dDown || {})[ws.viewerId] = 1; (ddr.dIn = ddr.dIn || {})[ws.viewerId] = 1;
      var vr = rooms[ws.room].viewers, ins = Object.keys(ddr.dIn).filter(function(id) { return vr.has(id); });
      if (ins.length && ins.every(function(id) { return ddr.dDown[id]; })) dragonEnd(ws.room, "demon");
      return;
    }
    if (msg.type === "kick") {
      /* keepy uppy: someone hit the balloon, ball or feather; pass its new flight on to everyone (numbers clamped) */
      var krd = rooms[ws.room].round;
      if (!krd || krd.mode !== "keepy" || krd.phase !== "play" || !allow(ws, "kick", 6, 4)) return;
      var ko = intIn(msg.o, 0, 3, -1), kt = intIn(msg.t, 0, 3600000, -1), kx = unit(msg.x), ky = unit(msg.y);
      var kn = function(v, lo, hi) { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, +v.toFixed(4))) : null; };
      var kz = kn(msg.z, 0, 200), kvx = kn(msg.vx, -2, 2), kvy = kn(msg.vy, -2, 2), kvz = kn(msg.vz, 0, 200);
      if (ko < 0 || kt < 0 || kx === null || ky === null || kz === null || kvx === null || kvy === null || kvz === null) return;
      broadcast(ws.room, { type: "kick", id: ws.viewerId, o: ko, t: kt, x: kx, y: ky, z: kz, vx: kvx, vy: kvy, vz: kvz }, ws);
      return;
    }
    /* Key Quest: the host player (the host's own phone) runs the board and sends it to everyone; players send their moves
       (roll, which way, buy or not) to the host. The server just passes them along (and keeps the last board for latecomers) */
    if (msg.type === "kq") {
      var qr = rooms[ws.room]; if (!qr.kq || !ws.hostPlayer || !allow(ws, "kq", 40, 12)) return;
      var st = msg.s; if (!st || typeof st !== "object") return;
      var js = JSON.stringify(st); if (js.length > 24000) return;
      qr.kqLast = st; broadcast(ws.room, { type: "kq", s: st }, ws);
      return;
    }
    if (msg.type === "kq-act") {
      var ar = rooms[ws.room]; if (!ar.kq || !ar.pPlayer || !allow(ws, "kqa", 20, 4)) return;
      send(ar.pPlayer, { type: "kq-act", from: ws.viewerId, a: str(msg.a, 12), v: intIn(msg.v, -1, 99, 0), t: intIn(msg.t, 0, 99999, 0) });
      return;
    }
    if (msg.type === "pos") {
      var x = unit(msg.x), y = unit(msg.y);
      if (x === null || y === null || !allow(ws, "pos", 20, 15)) return;
      var v = rooms[ws.room].viewers.get(ws.viewerId);
      if (v) { v.x = x; v.y = y; }
      var pm2 = { type: "pos", id: ws.viewerId, name: ws.viewerName, x: x, y: y };
      var prd = rooms[ws.room].round; if (prd && prd.mode === "dragon" && prd.phase === "play") (prd.dIn = prd.dIn || {})[ws.viewerId] = 1;   /* riding in this dragon round */
      if (msg.z !== undefined) pm2.z = unit(msg.z) || 0;                       /* half pipe: how high in the air (0..1) */
      if (msg.r !== undefined) pm2.r = intIn(msg.r, -1440, 1440, 0);           /* and how far they've spun (degrees) */
      queuePos(ws.room, pm2, ws);
      var prd2 = rooms[ws.room].round; if (prd2 && prd2.push && prd2.phase === "play") { var pc2 = prd2.push, pnow = Date.now(), pxy = pushGuard(ws, pc2, x * pc2.I.w, y * pc2.I.h, pnow); PUSH.step(pc2.st, pc2.I, ws.viewerId, pxy[0], pxy[1], pnow); pushHist(pc2, ws.viewerId, pxy[0], pxy[1], pnow); }
      /* capture the flag: the referee checks pick-ups, captures and tags from where everyone is */
      var crd = rooms[ws.room].round;
      if (crd && crd.ctf && crd.phase === "play") {
        var cc = crd.ctf, ev = CTF.step(cc.st, cc.I, ws.viewerId, x * cc.I.w, y * cc.I.h, Date.now());
        if (cc.soc && cc.st.soc) { var svx = +msg.vx, svy = +msg.vy; cc.st.soc.vel[ws.viewerId] = [isFinite(svx) ? Math.max(-30, Math.min(30, svx)) : 0, isFinite(svy) ? Math.max(-30, Math.min(30, svy)) : 0]; var skz = +msg.kz; if (isFinite(skz)) (cc.st.soc.kz = cc.st.soc.kz || {})[ws.viewerId] = [Math.max(0, Math.min(6, skz)), Date.now()]; return; }   /* kart soccer: the ball tick sends the news */
        for (var sid in cc.st.score) { var sv2 = rooms[ws.room].viewers.get(sid); if (sv2) { sv2.roundScore = cc.st.score[sid]; sv2.danced = true; } }
        if (ev.length || cc.kart || cc.st.flags.some(function(f) { return f.at; })) {
          var now2 = Date.now();
          if (ev.length || now2 - (cc.sentAt || 0) > 200) { cc.sentAt = now2; var cm2 = ctfPublic(cc); delete cm2.map; cm2.type = "ctf"; cm2.ev = ev; broadcast(ws.room, cm2); }
        }
      }
      return;
    }
    if (msg.type === "dance") {
      // 0 = stopped, 1-3 = canned dances, 4 = free dance, 5 = step game
      var style = Math.max(0, Math.min(5, Math.floor(+msg.style || 0)));
      if (!allow(ws, "dance", 6, 2)) return;
      var dv = rooms[ws.room].viewers.get(ws.viewerId);
      if (dv) { dv.dance = style; if (style < 4) dv.pose = null; }
      broadcast(ws.room, { type: "dance", id: ws.viewerId, style: style }, ws);
      return;
    }
    if (msg.type === "pose") {
      // limb angles for the dance games: [left arm, right arm, left leg, right leg] in hundredths of a radian,
      // plus the step-game combo. Everything is clamped; nothing else in the message is passed on.
      if (!Array.isArray(msg.a) || msg.a.length !== 4 || !allow(ws, "pose", 14, 12)) return;
      var a = [];
      for (var pi = 0; pi < 4; pi++) {
        var n = Math.round(+msg.a[pi]);
        if (!isFinite(n)) return;
        a.push(Math.max(-320, Math.min(320, n)));
      }
      var combo = Math.max(0, Math.min(9999, Math.floor(+msg.c || 0)));
      // free dance: which dance (0-8), which of its moves (0-7), and the two control dots (4 numbers, -100..100)
      var fd = null;
      if (msg.fd && typeof msg.fd === "object") {
        var fs = Math.floor(+msg.fd.s), fm = Math.floor(+msg.fd.m), fc = [];
        if (fs >= 0 && fs <= 30 && fm >= 0 && fm <= 7 && Array.isArray(msg.fd.c) && msg.fd.c.length === 4) {
          for (var fi = 0; fi < 4; fi++) { var fv = Math.round(+msg.fd.c[fi]); if (!isFinite(fv)) { fc = null; break; } fc.push(Math.max(-100, Math.min(100, fv))); }
          if (fc) {
            fd = { s: fs, m: fm, c: fc };
            var fb = Math.floor(+msg.fd.b); if (fb >= 1 && fb <= 3) fd.b = fb;
            if (Array.isArray(msg.fd.sp) && msg.fd.sp.length === 2) {   // spinning: [angle x100, speed x10], so everyone sees the spin
              var sa = Math.round(+msg.fd.sp[0]), sv = Math.round(+msg.fd.sp[1]);
              if (isFinite(sa) && isFinite(sv)) fd.sp = [Math.max(-6284, Math.min(6284, sa)), Math.max(-140, Math.min(140, sv))];
            }   // facing: 1 = turned round, 2 = a quarter turn right, 3 = a quarter turn left
            if (Array.isArray(msg.fd.h) && msg.fd.h.length === 2) {
              var hh = msg.fd.h.map(function (v) { return v === null || v === undefined || !isFinite(+v) ? null : Math.max(-400, Math.min(400, Math.round(+v))); });
              if (hh[0] !== null || hh[1] !== null) fd.h = hh;
            }
          }
        }
      }
      var pv = rooms[ws.room].viewers.get(ws.viewerId);
      if (pv) { pv.pose = a; pv.combo = combo; pv.fd = fd; var prd = rooms[ws.room].round; if (prd && prd.phase === "play") pv.danced = true; }
      var pm = { type: "pose", id: ws.viewerId, a: a, c: combo }; if (fd) pm.fd = fd;
      /* on the roller rink: height in the air (0-60), a wipe-out, the trick (0-4) */
      if (msg.sk && typeof msg.sk === "object") pm.sk = { h: intIn(msg.sk.h, 0, 60, 0), f: intIn(msg.sk.f === true ? 1 : msg.sk.f, 0, 7, 0), t: intIn(msg.sk.t, 0, 19, 0), c: intIn(msg.sk.c, 0, 4, 0), hp: intIn(msg.sk.hp, 0, 5, 0), a: intIn(msg.sk.a, -9, 9, 0), d: intIn(msg.sk.d, 0, 11, 7), cx: intIn(msg.sk.cx, 0, 1000, 0), cy: intIn(msg.sk.cy, 0, 1000, 0), cf: intIn(msg.sk.cf, 0, 7, 0) };   /* the supermarket: where a parked cart is; f: a flag, or which way you face (the dungeon); hp: hearts (the dungeon); t up to 19: the dungeon classes' moves; c: the dungeon class (0 sword, 1 lance, 2 hammer, 3 bow, 4 mage) */
      broadcast(ws.room, pm, ws);
      return;
    }
    if (msg.type === "mc") {   /* camera dance: a player's live body pose from their phone camera (mocap-core.js pack: 18 numbers), passed on to everyone; null when they stop */
      var mr = rooms[ws.room], mv = mr && ws.viewerId && mr.viewers.get(ws.viewerId); if (!mv || !allow(ws, "mc", 20, 16)) return;
      var mp = Array.isArray(msg.p) && (msg.p.length === 18 || msg.p.length === 19) ? msg.p.map(function(x) { x = +x; return isFinite(x) ? Math.max(-40, Math.min(40, Math.round(x * 100) / 100)) : 0; }) : null;
      broadcast(ws.room, { type: "mc", id: ws.viewerId, p: mp }, ws); return; }
    if (msg.type === "kit") {   /* the garage: a player's kart looks (paint, rims, trail ids), passed on to everyone */
      var kr = rooms[ws.room], kv = kr && ws.viewerId && kr.viewers.get(ws.viewerId); if (!kv || !allow(ws, "kit", 6, 1)) return; var ks = function(x) { return typeof x === "string" && /^[a-z]{1,10}$/.test(x) ? x : ""; }, kk = msg.kit && typeof msg.kit === "object" ? { p: ks(msg.kit.p), r: ks(msg.kit.r), t: ks(msg.kit.t), g: ks(msg.kit.g) } : null;   /* g: jam room gear (gear.js) */
      kv.kit = kk && (kk.p || kk.r || kk.t || kk.g) ? kk : null; broadcast(ws.room, { type: "kit", id: ws.viewerId, kit: kv.kit }, ws); return; }
    if (msg.type === "pvote") { var vr = rooms[ws.room], vm = vr && vr.match; if (!vm || !vm.vote || vm.vote.win >= 0 || !ws.viewerId || !allow(ws, "pvote", 6, 2)) return; var vi = msg.i | 0; if (vi < 0 || vi > 2) return; vm.vote.v.set(ws.viewerId, vi); pvoteSend(ws.room, vm, false);
      var hum = 0; vr.viewers.forEach(function(v) { if (!(v.ws && (v.ws.bot || v.ws.watch))) hum++; }); if (vm.vote.v.size >= hum) pvoteEnd(ws.room); return; }
    if (msg.type === "lane") {   /* a top-three dancer's hit (lane, judgment, combo): only TVs and the performer draw it */
      var lr = rooms[ws.room], lrd = lr && lr.round; if (!lrd || (lrd.mode !== "step" && lrd.mode !== "keys4") || lrd.phase !== "play" || !ws.viewerId || !allow(ws, "lane", 24, 16)) return;
      var lm = JSON.stringify({ type: "lane", id: ws.viewerId, l: intIn(msg.l, 0, 3, 0), j: intIn(msg.j, 0, 5, 3), c: intIn(msg.c, 0, 99999, 0) });
      if (lr.performer) sendTo(lr.performer, lm, true); if (lr.screens) lr.screens.forEach(function(sw) { sendTo(sw, lm, true); }); return;
    }
    if (msg.type === "score") {
      // a dancer's own running score for the current step or target round
      var srd = rooms[ws.room].round, sv = rooms[ws.room].viewers.get(ws.viewerId);
      if (!srd || !sv || srd.mode === "free" || srd.mode === "ctf" || srd.mode === "push" || (srd.phase !== "play" && srd.phase !== "tally") || (!msg.fin && !allow(ws, "score", 6, 2))) return;
      var arrows = srd.chart ? srd.chart.arrows : 20000;
      sv.roundScore = intIn(msg.s, 0, srd.mode === "mosh" || srd.mode === "skate" || srd.mode === "keepy" || srd.mode === "kart" || srd.mode === "pipe" || srd.mode === "ski" || srd.mode === "fish" || srd.mode === "boats" || srd.mode === "swim" || srd.mode === "surf" || srd.mode === "run" || srd.mode === "ball" || srd.mode === "dragon" || srd.mode === "pond" || srd.mode === "dungeon" || srd.mode === "sweep" ? 400000 : Math.round(arrows * 100 * (1 + arrows / 100)), 0) + (srd.link ? sv.roundBase || 0 : 0);   // no higher than a perfect run; a 2-parter's second half adds onto the first
      /* dance walk race: the server keeps the finish order so every screen agrees on the places;
         over the line = 1000 + 3000 / place, still racing = distance (up to 1000). When everyone's in, the round ends. */
      if (srd.mode === "walk") {
        if (msg.fin && !sv.walkFin) { sv.walkFin = true; (srd.wfin || (srd.wfin = [])).push(ws.viewerId || ""); sv.roundScore = 1000 + Math.round(3000 / srd.wfin.length); }
        else if (sv.walkFin) sv.roundScore = Math.max(sv.roundScore, 1000);
        else sv.roundScore = Math.min(1000, sv.roundScore);
        var racers = 0, done = 0, wcode = ws.room; rooms[wcode].viewers.forEach(function(v) { if (v.dance === 4) { racers++; if (v.walkFin) done++; } });
        if (racers && done >= racers && !srd.walkEnd) srd.walkEnd = setTimeout(function() { if (rooms[wcode] && rooms[wcode].round === srd) roundFinish(wcode); }, 3500);
      }
      if (srd.battle && msg.m !== undefined) {
        /* a battle match score: only from the two in the match that's on */
        var bk = battleNow(srd), bs = srd.battle.slots[msg.m | 0], be = srd.battle.entrants;
        if (bk === (msg.m | 0) && bs && bs.w < 0) {
          if (bs.a >= 0 && be[bs.a].id === ws.viewerId) bs.sa = sv.roundScore;
          else if (bs.b >= 0 && be[bs.b].id === ws.viewerId) bs.sb = sv.roundScore;
          else return;
          var bm = { type: "bscore", n: srd.n, m: bk, sa: bs.sa, sb: bs.sb }; broadcast(ws.room, bm); if (rooms[ws.room].performer) send(rooms[ws.room].performer, bm);
        }
      }
      return;
    }
    if (msg.type === "tug") {
      /* the mosh pit's wall of death: taps for one side of the tug of war, counted only while it's on */
      var trd = rooms[ws.room].round; if (!trd || trd.mode !== "mosh" || trd.phase !== "play" || !trd.chart || !trd.chart.drop || trd.tug.done) return;
      var tp = Date.now() - trd.playAt, t0 = trd.chart.drop + TUG_AT;
      if (tp < t0 - 400 || tp > t0 + TUG_MS + 400 || !allow(ws, "tug", 12, 7)) return;
      var side = msg.side === 1 ? 1 : 0, tn = intIn(msg.k, 0, 6, 0); if (!tn) return;
      trd.tug.s[side] += tn;
      if (!trd.tugSend) trd.tugSend = setTimeout(function() { trd.tugSend = null; var m = { type: "tug", n: trd.n, s: trd.tug.s }; broadcast(ws.room, m); }, 200);
      return;
    }
    if (msg.type === "vote") { castVote(ws, ws.viewerId, msg.id, 1); return; }
    if (msg.type === "gvote-pick") { if (allow(ws, "gv", 10, 2)) gvotePick(ws.room, ws.viewerId, msg.m); return; }
    if (msg.type === "svote-pick") { if (allow(ws, "sv", 10, 2)) svotePick(ws.room, ws.viewerId, msg.k); return; }
    if (msg.type === "push-bot") {   /* Beat Battle: pick the hero for a bot on your team */
      var rdB = rooms[ws.room] && rooms[ws.room].round, pcB = rdB && rdB.push; if (!pcB || !PUSH.botPick || (rdB.phase !== "countdown" && rdB.phase !== "play")) return;
      var bsB = {}; rooms[ws.room].viewers.forEach(function(v) { if (v.ws && v.ws.bot) bsB[v.ws.viewerId] = 1; });
      pushSend(ws.room, pcB, PUSH.botPick(pcB.st, pcB.I, ws.viewerId, String(msg.id || ""), String(msg.c || ""), function(id) { return !!bsB[id]; }, Date.now(), rdB.phase === "countdown")); return; }
    if (msg.type === "push-act" || msg.type === "push-pick") {   /* Beat Battle: a move (maul, wall, boulder, super), or picking your class */
      var prd3 = rooms[ws.room] && rooms[ws.room].round, pc3 = prd3 && prd3.push; if (!pc3 || !allow(ws, "pushact", 14, 8)) return;
      if (msg.type === "push-pick") { var inRoom3 = prd3.phase === "play" && prd3.playAt && Date.now() - prd3.playAt < (PUSH.GATE_BEAT || 20) * 500 + 1500;   /* the gates are still shut: everyone is in their start room, swap freely (it used to need the pad, so a pick made before the gates opened was dropped and the screen and server disagreed on your hero: stuck as Shredder, attacks for the wrong hero did nothing) */
        if (prd3.phase === "play" && !inRoom3 && PUSH.canSwap && !PUSH.canSwap(pc3.I, pc3.st, ws.viewerId, Date.now())) { pushSend(ws.room, pc3, [{ k: "pickno", id: ws.viewerId, why: "pad" }]); return; }   /* refused: tell the player, so their screen goes back to the hero they really are */
        if (prd3.phase === "countdown" || prd3.phase === "play") { var r3 = rooms[ws.room], bset3 = {}; if (r3) r3.viewers.forEach(function(v) { if (v.ws && v.ws.bot) bset3[v.ws.viewerId] = 1; });
          var pev = PUSH.tryPick ? PUSH.tryPick(pc3.st, ws.viewerId, String(msg.c || "shred"), function(id) { return !!bset3[id]; }, Date.now()) : (PUSH.pick(pc3.st, ws.viewerId, String(msg.c || "shred")), []); if (PUSH.setLoad && msg.load && typeof msg.load === "object" && pc3.st.cls[ws.viewerId] === String(msg.c)) PUSH.setLoad(pc3.st, ws.viewerId, msg.load); pushSend(ws.room, pc3, pev); } return; }   /* the hero's rewards loadout (skin, alt weapon, ...) comes with the pick */   /* the team rules: tank cap, keep a tank and a healer */
      if (prd3.phase !== "play") return; var po = msg.o && typeof msg.o === "object" ? msg.o : {}, pa = String(msg.a || "");
      if (["atk", "g1", "ga", "g0", "rock", "sup", "heal", "tempo", "slide", "cab", "sp1", "sp2", "sh1", "sha", "sh0", "jump", "b1", "ba", "b0", "alt"].indexOf(pa) < 0) return;   /* alt: the alternate skill (rewards tier 6) */
      var pq3 = pc3.st.pos[ws.viewerId], px3 = +po.x, py3 = +po.y; if (pq3 && isFinite(px3) && isFinite(py3) && Math.hypot(px3 - pq3[0], py3 - pq3[1]) < 1.5 && !pc3.I.solid(px3, py3)) pc3.st.pos[ws.viewerId] = [px3, py3, Date.now()];   /* shots leave from where you are on your screen, not where your last position update had you */
      if (["slide", "cab", "sup", "alt", "sp1", "sp2", "jump"].indexOf(pa) >= 0) ws.moveFree = Date.now() + 900;   /* dashes, charges, leaps: big moves allowed for a moment */
      var pev = pushRewound(ws, pc3, function() { return PUSH.act(pc3.st, pc3.I, ws.viewerId, pa, Date.now(), { a: +po.a || 0, n: intIn(po.n, 0, 400, 1), crit: !!po.crit, heal: !!po.heal, to: typeof po.to === "string" ? po.to.slice(0, 40) : undefined, leg: !!po.leg, mx: isFinite(+po.mx) ? +po.mx : 0, my: isFinite(+po.my) ? +po.my : 0 });   /* mx/my: the weapon tip (shots leave from it) · leg: the cable trap's second drop runs from the first end */ });   /* n: combo hit, charge, or how far away (tenths of a tile) a zone lands */
      if (pev.length) { pushSend(ws.room, pc3, pev); pushScores(ws.room, pc3); }
      return;
    }
    if (msg.type === "ctf-act") {   /* Kart Flag: the pulse, or using your item */
      var ard = rooms[ws.room] && rooms[ws.room].round, ac = ard && ard.ctf;
      if (ac && ac.soc && ard.phase === "play") { if (!allow(ws, "socact", 8, 4)) return; var sev = CTF.socAct(ac.st, ws.viewerId, String(msg.a || ""), { a: +msg.ang || 0, k: String(msg.k || "").slice(0, 3), sd: msg.sd > 0 ? 1 : msg.sd < 0 ? -1 : 0 }, Date.now()); if (sev.length) broadcast(ws.room, { type: "ctf", soc: CTF.socPub(ac.st, Date.now()), caps: ac.st.caps, ev: sev }); return; }   /* Kart soccer: hop / flip */
      if (!ac || !ac.kart || ard.phase !== "play" || !allow(ws, "ctfact", 4, 2)) return;
      var aev = msg.a === "pulse" ? CTF.pulse(ac.st, ac.I, ws.viewerId, Date.now()) : msg.a === "use" ? CTF.use(ac.st, ac.I, ws.viewerId, Date.now()) : [];
      if (aev.length) { for (var asid in ac.st.score) { var asv = rooms[ws.room].viewers.get(asid); if (asv) { asv.roundScore = ac.st.score[asid]; asv.danced = true; } } var am = ctfPublic(ac); delete am.map; am.type = "ctf"; am.ev = aev; broadcast(ws.room, am); }
      return;
    }
    if (msg.type === "bvote") { if (allow(ws, "bvote", 6, 2)) battleVote(ws, ws.viewerId, msg.side, 1); return; }
    return; // anything else from a viewer is dropped (it used to be relayed to the whole room as-is)
  }
}
function onClose(ws) {
  if (!ws.room) return;
  if (ws.role === "screen") { var sr = rooms[ws.room]; if (sr && sr.screens) { sr.screens.delete(ws); if (sr.performer) send(sr.performer, { type: "tv-count", count: tvCount(sr) }); } return; }
  /* leaving drops you out of voice */
  var vr0 = rooms[ws.room], vid0 = ws.role === "performer" ? "performer" : ws.viewerId;
  if (vr0 && vr0.voice && vid0 && vr0.voice[vid0]) { delete vr0.voice[vid0]; broadcast(ws.room, { type: "voice-off", id: vid0 }, ws); }
  if (ws.role === "performer" && rooms[ws.room] && rooms[ws.room].performer === ws) {
    /* a blip: keep the room (audience, round, scores) for a minute so the performer's page can reconnect */
    var code = ws.room, r0 = rooms[code];
    r0.performer = null;
    if (ws.ending) { r0.goneT && clearTimeout(r0.goneT); broadcast(code, { type: "performer-left" }); roundStop(r0); BOTS.stopRoom(code); delete rooms[code]; return; }   /* they pressed Stop */
    broadcast(code, { type: "performer-away" });
    console.log("Performer dropped, holding room", code, "for", PERFORMER_GRACE / 1000, "s");
    if (r0.goneT) clearTimeout(r0.goneT);
    r0.goneT = setTimeout(function() {
      var r1 = rooms[code]; if (!r1 || r1.performer) return;
      broadcast(code, { type: "performer-left" });
      console.log("Performer did not come back, closing room", code);
      roundStop(r1);
      BOTS.stopRoom(code);
      delete rooms[code];
    }, PERFORMER_GRACE);
  }
  if (ws.role === "viewer" && rooms[ws.room]) {
    var sub = null, rS = rooms[ws.room], rdS = rS.round, cS = rdS && rdS.push;   /* leaving a Beat Battle match: note where they were, for a stand-in */
    if (!ws.bot && !ws.watch && cS && (cS.humans ? cS.humans[ws.viewerId] : cS.st.teams[ws.viewerId] !== undefined) && (rdS.phase === "play" || rdS.phase === "countdown") && !rS.botFill) {
      var vS = rS.viewers.get(ws.viewerId) || {}, stS = cS.st, idS = ws.viewerId, o = {};
      ["teams", "cls", "hp", "sup", "score", "kos", "load", "dead"].forEach(function(f) { if (stS[f] && stS[f][idS] !== undefined) o[f] = stS[f][idS]; });
      if (stS.pos && stS.pos[idS]) o.pos = stS.pos[idS].slice(0, 2);
      if (o.teams !== undefined) sub = { name: vS.name, look: vS.look, color: vS.color, st: o, from: idS };
      if (cS.humans) delete cS.humans[idS]; ["teams", "cls", "hp", "sup", "pos", "dead", "score", "kos", "load"].forEach(function(f) { if (stS[f]) delete stS[f][idS]; }); if (rS.match && rS.match.teams) delete rS.match.teams[idS];
    }
    rooms[ws.room].viewers.delete(ws.viewerId);
    if (rooms[ws.room].perfGuest === ws.viewerId) { rooms[ws.room].perfGuest = null; if (rooms[ws.room].perfHostId === ws.viewerId) rooms[ws.room].perfHostId = null; }   /* the guest performer left */
    broadcast(ws.room, { type: "viewer-leave", id: ws.viewerId });
    if (rooms[ws.room].stage && rooms[ws.room].stage[ws.viewerId]) { delete rooms[ws.room].stage[ws.viewerId]; stageSend(ws.room, ""); }
    var r = rooms[ws.room];
    if (r && r.performer) send(r.performer, { type: "viewer-count", count: r.viewers.size });
    if (r && r.botFill && !ws.bot) { var lc = ws.room; setImmediate(function() { BOTS.rebalance(lc); }); }
    if (sub) { var lcS = ws.room; setImmediate(function() { var b = BOTS.pushSub(lcS, sub), rr = rooms[lcS], cc = rr && rr.round && rr.round.push; if (b && cc) pushSend(lcS, cc, [{ k: "takeover", id: b.viewerId, from: sub.from, name: sub.name || "", cls: cc.st.cls[b.viewerId], t: cc.st.teams[b.viewerId], bot: 1 }].concat(sub.st.pos ? [{ k: "warp", id: b.viewerId, x: +sub.st.pos[0].toFixed(2), y: +sub.st.pos[1].toFixed(2) }] : [])); }); }   /* no fill bots in this room: a stand-in still takes their place in the match */
    if (r && r.pPlayer === ws) { r.pPlayer = null; var lc2 = ws.room; if (r.pbotOn) setImmediate(function() { BOTS.perfBot(lc2, true); }); else if (r.performer) send(r.performer, { type: "pbot-info", on: false, playing: false }); }   /* stopped playing: the bot takes over again */   /* someone left: a bot can take their place */
  }
}

/* bots that keep the room at the size the performer chose (see bots.js) */
var BOTS = require("./bots.js")({ rooms: rooms, onMessage: onMessage, onClose: onClose, send: send, pickDrop: function(code, bots) { return pushHandoff(code, bots); } });

wss.on("connection", function(ws, req) {
  ws.isAlive = true;
  /* where they're connecting from: phones on the host's WiFi share its public address, which is how "rooms on your WiFi" works */
  try { var xf = req && req.headers && req.headers["x-forwarded-for"]; ws.ip = String(xf ? xf.split(",")[0] : (req && req.socket && req.socket.remoteAddress) || "").trim().replace(/^::ffff:/, ""); } catch (e) { ws.ip = ""; }
  ws.on("pong", function() { ws.isAlive = true; });
  ws.on("error", function() {});

  ws.on("message", function(raw, isBinary) { onMessage(ws, raw, isBinary); });

  ws.on("close", function() { onClose(ws); });
});

// Heartbeat — drop dead connections
var hb = setInterval(function() {
  wss.clients.forEach(function(ws) {
    if (!ws.isAlive) return ws.terminate();
    ws.isAlive = false;
    ws.ping();
  });
}, 30000);

wss.on("close", function() { clearInterval(hb); });

/* an update (Render sends SIGTERM once the new server is up): tell every room first, so games show "server updating,
   reconnecting" instead of just freezing; the host's room comes back under the same code and everyone rejoins it */
var SHUTTING = false;
function goingDown(sig) { if (SHUTTING) return; SHUTTING = true; console.log(sig + ": telling everyone, then closing");
  for (var rc in rooms) broadcast(rc, { type: "server-restart" });
  setTimeout(function() { wss.clients.forEach(function(w) { try { w.close(1012, "restart"); } catch (e) {} }); setTimeout(function() { process.exit(0); }, 500); }, 2500); }
process.on("SIGTERM", function() { goingDown("SIGTERM"); });

server.listen(PORT, function() {
  console.log("Unholy Keys relay server running on port " + PORT);
  if (fs.existsSync(path.join(WEB_ROOT, "index.html"))) {
    console.log("  Performer page:  http://localhost:" + PORT + "/");
    console.log("  Audience page:   http://localhost:" + PORT + "/venue.html");
  }
  console.log("  Health check:    http://localhost:" + PORT + "/health");
});

/* Tell each performer how much stream data their show has sent, so they can watch their bandwidth. */
/* Dragon riders: the result, once (the riders bring the organ down, or every dragon falls) */
function dragonEnd(code, w) { var r = rooms[code], rd = r && r.round; if (!rd || rd.dEnd) return; rd.dEnd = w; broadcast(code, { type: "drgEnd", win: w }); }
/* Ball Run with nobody steering (no host page, a bot performer, the host away): the server rolls the ball itself,
   after whoever's nearest, and tells everyone where it is, the same way the host's page would */
var SBALL = { R: 0.2, step: function(b, t, dt) {
  var ax = 0, ay = 0, best = null, bd = 1e9;
  t.forEach(function(p) { var d = Math.hypot(p[0] - b.u, p[1] - b.v); if (d < bd) { bd = d; best = p; } });
  if (best) { var dx = best[0] - b.u, dy = best[1] - b.v, dm = Math.hypot(dx, dy) || 1; ax = dx / dm * 1.0; ay = dy / dm * 1.0; }
  else { ax = Math.cos(Date.now() / 1300) * 0.6; ay = Math.sin(Date.now() / 1700) * 0.6; }   /* nobody on the disk: wander */
  b.vu += ax * dt; b.vv += ay * dt; var dr = Math.exp(-0.9 * dt); b.vu *= dr; b.vv *= dr;
  var sp = Math.hypot(b.vu, b.vv), vmax = 0.8; if (sp > vmax) { b.vu *= vmax / sp; b.vv *= vmax / sp; }
  b.u += b.vu * dt; b.v += b.vv * dt;
  var r = Math.hypot(b.u, b.v), lim = 1 - 0.2 * 0.6; if (r > lim) { var nu = b.u / r, nv = b.v / r; b.u = nu * lim; b.v = nv * lim; var dot = b.vu * nu + b.vv * nv; if (dot > 0) { b.vu -= 1.7 * dot * nu; b.vv -= 1.7 * dot * nv; } }
} };
setInterval(function() {
  var now = Date.now();
  Object.keys(rooms).forEach(function(k) {
    var r = rooms[k], rd = r.round;
    if (!rd || rd.mode !== "ball" || rd.phase !== "play" || rd.paused || !rd.playAt) return;
    if (now - (rd.ballHostAt || 0) < 1500) { rd.sball = null; return; }
    var gm = rd.chart && rd.chart.gameMs > 20000 ? rd.chart.gameMs : 90000, rk = Math.max(0, Math.min(2, Math.floor(3 * (now - rd.playAt) / gm)));
    if (!rd.sball || rd.sball.k !== rk) rd.sball = { u: 0, v: -0.2, vu: 0, vv: 0, k: rk, t0: now, at: now };
    var b = rd.sball, dt = Math.min(0.2, (now - b.at) / 1000); b.at = now;
    if (now - b.t0 > 1200) {
      var t = []; r.viewers.forEach(function(v) { if (typeof v.x !== "number") return; var u = (v.x - 0.5) / 0.4, w = (v.y - 0.62) / 0.22; if (Math.hypot(u, w) < 1.02) t.push([u, w]); });   /* on the disk (the flattened sit off it) */
      SBALL.step(b, t, dt);
    }
    var c = function(x) { return Math.round(x * 1000) / 1000; };
    broadcast(k, { type: "ball", u: c(b.u), v: c(b.v), vu: c(b.vu), vv: c(b.vv), k: rk, s: now, srv: 1 });
  });
}, 90);
setInterval(function() {
  Object.keys(rooms).forEach(function(k) {
    var r = rooms[k];
    if (r.performer && r.bytesOut !== r._lastReported) { r._lastReported = r.bytesOut; send(r.performer, { type: "stream-stats", bytesOut: r.bytesOut || 0, viewers: r.viewers.size }); }
  });
}, 5000);
