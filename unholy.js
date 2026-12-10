/* ============================================================
   UNHOLY KEYS: THE UNHOLY (volcanic creatures with neon lava)
   Placeholder pixel art drawn in code, like art.js. First one: the Cinder tortoise (Beat Battle tank, Dec 2026).
   Cooled black rock cracked into plates, neon lava glowing through the cracks.
   The lava colour is still being decided: uk_lava = "blue" (default) or "purple" (this device only).
   UNHOLY.drawTort(g, X, Y, s, o): X,Y = feet on screen, s = tile size in px, o = {f (0-7 facing), ph (walk phase or null),
     punch (0 none, 1 left, 2 right, 3 both), tuck (in the shell), flare (0..1 extra glow), now}
   ============================================================ */
(function(){
  var W = 36, H = 34, CX = 18, FOOT = 32;
  var ROCK = ["#121019", "#1e1a2a", "#2e2840", "#443c5a"], PALE = ["#4a4258", "#6a6080", "#8a80a2", "#a49cbc"], LIMB = ["#241c22", "#3a2e36", "#54444e", "#6e5c66"], OUT = "#08060e";
  var LAVA = {
    blue:   ["#0a2878", "#146eff", "#3cd2ff", "#c8faff"],
    purple: ["#3c0a6e", "#8c28e6", "#d26eff", "#fad7ff"]
  };
  function lava(){ try { var v = localStorage.getItem("uk_lava"); return LAVA[v] ? v : "blue"; } catch (e) { return "blue"; } }

  /* ---------- tiny rasteriser: shapes into a material map (last one drawn wins) plus glow overlays ---------- */
  var MAT = { rock: 1, pale: 2, limb: 3 };
  function Layers(){ var L = { mat: new Uint8Array(W * H) }; ["lava", "hot", "cut"].forEach(function(k){ L[k] = new Uint8Array(W * H); }); return L; }
  function put(L, k, x, y, v){ if (x < 0 || y < 0 || x >= W || y >= H) return; var i = y * W + x;
    if (MAT[k]){ L.mat[i] = v ? MAT[k] : 0; L.lava[i] = 0; L.hot[i] = 0; L.cut[i] = 0; } else L[k][i] = v; }
  function ell(L, k, cx, cy, rx, ry, v, seam){
    v = v === undefined ? 255 : v;
    for (var y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (var x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++){
      var dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
      if (d > 1) continue;
      put(L, k, x, y, v);
      if (seam && d > (rx < 3.2 ? 0.62 : 0.8)) put(L, "cut", x, y, 255);   /* a dark seam where one part sits in front of another */
    }
  }
  function rect(L, k, x0, y0, x1, y1, v, seam){
    v = v === undefined ? 255 : v;
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++){ put(L, k, x, y, v); if (seam && (x === x0 || x === x1 || y === y0)) put(L, "cut", x, y, 255); }
  }
  /* cracks: the edges of a Voronoi pattern (plates of cooled rock); seeds on a jittered grid so the plates come out even */
  function cracks(mask, cell, seed){
    var r = seed * 9301 + 49297, rnd = function(){ r = (r * 9301 + 49297) % 233280; return r / 233280; }, pts = [];
    for (var gy = -cell; gy < H + cell; gy += cell) for (var gx = -cell; gx < W + cell; gx += cell) pts.push([gx + cell * rnd(), gy + cell * rnd()]);
    var out = new Uint8Array(W * H);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++){
      if (!mask(y * W + x)) continue;
      var a = 1e9, b = 1e9;
      for (var j = 0; j < pts.length; j++){ var dx = x + 0.5 - pts[j][0], dy = y + 0.5 - pts[j][1], d = dx * dx + dy * dy; if (d < a){ b = a; a = d; } else if (d < b) b = d; }
      if (Math.sqrt(b) - Math.sqrt(a) < 0.55) out[y * W + x] = 1;
    }
    return out;
  }

  /* ---------- the tortoise, one view at a time (facing right for the side views; left is mirrored) ---------- */
  function build(v, P){
    var L = Layers(), l1 = P.walk === 1 ? 1 : 0, l2 = P.walk === 3 ? 1 : 0, bob = P.walk % 2 ? 0 : 1;
    if (P.tuck){   /* pulled into the shell: just the shell on the ground, eyes glowing in the dark front opening */
      var sy = 22;
      ell(L, "rock", CX, sy, 13, 9.5);
      if (v === 0 || v === 4){ var ex = v === 4 ? CX + 4 : CX; ell(L, "cut", ex, sy + 4, 5, 2.5); for (var k = -1; k <= 1; k += 2){ put(L, "hot", ex + k * 2, sy + 4, 255); } }
      if (v === 1){ ell(L, "cut", CX + 11, sy + 2, 2.2, 2.5); put(L, "hot", CX + 11, sy + 2, 255); }
      if (v === 2 || v === 5) [[CX, sy - 5], [CX - 5, sy], [CX + 5, sy]].forEach(function(q){ ell(L, "lava", q[0], q[1], 2.2, 1.8, 140); ell(L, "hot", q[0], q[1], 1, 1); });   /* vents on top */
      return L;
    }
    var by = bob;
    if (v === 0){   /* facing you */
      ell(L, "rock", CX, 15 + by, 13, 11);                                   /* shell behind */
      rect(L, "limb", 11, 24 - l1, 15, 31 - l1, 255, true); rect(L, "limb", 21, 24 - l2, 25, 31 - l2, 255, true);   /* legs */
      var pl = P.punch === 1 || P.punch === 3, pr = P.punch === 2 || P.punch === 3;
      if (pl) ell(L, "limb", 9, 23, 4, 4, 255, true); else ell(L, "limb", 5, 19 + by, 3.5, 6, 255, true);
      if (pr) ell(L, "limb", 27, 23, 4, 4, 255, true); else ell(L, "limb", 31, 19 + by, 3.5, 6, 255, true);
      ell(L, "pale", CX, 20 + by, 7.5, 8.5, 255, true);                        /* plastron */
      ell(L, "lava", CX, 20 + by, 3.4, 3.4, 140); ell(L, "hot", CX, 20 + by, 1.8, 1.8);   /* the core */
      ell(L, "limb", CX, 9 + by, 5.5, 4.5, 255, true);                         /* head */
      [15, 16, 20, 21].forEach(function(x){ put(L, "hot", x, 9 + by, 255); });   /* eyes */
      put(L, "cut", 14, 8 + by, 255); put(L, "cut", 15, 8 + by, 255); put(L, "cut", 21, 8 + by, 255); put(L, "cut", 22, 8 + by, 255);   /* angry brow */
      if (pl) [7, 9, 11].forEach(function(x){ put(L, "hot", x, 25, 255); }); if (pr) [25, 27, 29].forEach(function(x){ put(L, "hot", x, 25, 255); });   /* glowing knuckles */
      [11, 13, 15, 21, 23, 25].forEach(function(x, i){ put(L, "hot", x, 31 - (i < 3 ? l1 : l2), 160); });   /* claws */
    }
    else if (v === 4){   /* facing you, turned right */
      ell(L, "limb", 6, 19 + by, 3, 5.5, 255);                                 /* far arm */
      ell(L, "rock", 16, 15 + by, 12.5, 10.5);                                 /* shell */
      rect(L, "limb", 10, 24 - l1, 14, 31 - l1, 255, true); rect(L, "limb", 20, 24 - l2, 24, 31 - l2, 255, true);
      ell(L, "pale", 20, 20 + by, 6.5, 8, 255, true);
      ell(L, "lava", 20, 20 + by, 3, 3, 140); ell(L, "hot", 20, 20 + by, 1.6, 1.6);
      var pp = P.punch > 0;
      if (pp) ell(L, "limb", 31, 21, 4, 3.6, 255, true); else ell(L, "limb", 29, 20 + by, 3.5, 6, 255, true);   /* near arm (the punch reaches out) */
      ell(L, "limb", 24, 9 + by, 5.5, 4.5, 255, true);
      [23, 24, 27, 28].forEach(function(x){ put(L, "hot", x, 9 + by, 255); });
      put(L, "cut", 22, 8 + by, 255); put(L, "cut", 23, 8 + by, 255); put(L, "cut", 28, 8 + by, 255); put(L, "cut", 29, 8 + by, 255);
      if (pp) [33, 34].forEach(function(y){ put(L, "hot", 34, y - 12, 255); });
    }
    else if (v === 1){   /* side on, facing right */
      rect(L, "limb", 9, 24 - l2, 12, 30 - l2, 255); rect(L, "limb", 20, 24 - l1, 23, 30 - l1, 255);   /* far legs */
      ell(L, "limb", 4, 21 + by, 2.2, 1.6);                                   /* tail */
      ell(L, "rock", 16, 16 + by, 12, 9.5);                                   /* shell */
      ell(L, "pale", 22, 21 + by, 4, 6, 255, true);                          /* plastron edge */
      rect(L, "limb", 11, 24 - l1, 15, 31 - l1, 255, true); rect(L, "limb", 22, 24 - l2, 26, 31 - l2, 255, true);   /* near legs */
      rect(L, "limb", 25, 12 + by, 28, 17 + by, 255);                          /* neck */
      ell(L, "limb", 29.5, 13 + by, 4.6, 3.6, 255, true);                      /* head */
      put(L, "hot", 31, 12 + by, 255); put(L, "hot", 32, 12 + by, 255); put(L, "cut", 30, 11 + by, 255); put(L, "cut", 31, 11 + by, 255);
      for (var mx = 30; mx <= 33; mx++) put(L, "lava", mx, 15 + by, 200);      /* the mouth glows */
      if (P.punch > 0){ ell(L, "limb", 30, 20, 3.6, 3, 255, true); put(L, "hot", 33, 19, 255); put(L, "hot", 33, 21, 255); }
      else ell(L, "limb", 22, 19 + by, 3, 5.5, 255, true);                    /* near arm */
    }
    else if (v === 2){   /* facing away */
      ell(L, "limb", CX, 6 + by, 4, 3);                                       /* head, mostly hidden */
      rect(L, "limb", 11, 25 - l1, 15, 31 - l1, 255); rect(L, "limb", 21, 25 - l2, 25, 31 - l2, 255);
      ell(L, "limb", 5, 19 + by, 3.5, 6); ell(L, "limb", 31, 19 + by, 3.5, 6);
      ell(L, "rock", CX, 16 + by, 13, 12, 255, true);                          /* the big shell */
      ell(L, "limb", CX, 29, 2, 1.5);                                         /* tail */
      [[CX, 9], [CX - 6, 14], [CX + 6, 14], [CX, 19]].forEach(function(q){ ell(L, "lava", q[0], q[1] + by, 2.2, 1.8, 140); ell(L, "hot", q[0], q[1] + by, 1, 1); });   /* volcanic vents along the shell */
    }
    else if (v === 5){   /* facing away, turned right */
      ell(L, "limb", 27, 9 + by, 4, 3.4);                                     /* head peeking out */
      put(L, "hot", 29, 8 + by, 255);
      rect(L, "limb", 10, 25 - l1, 14, 31 - l1, 255); rect(L, "limb", 20, 25 - l2, 24, 31 - l2, 255);
      ell(L, "limb", 5, 19 + by, 3, 5.5);
      ell(L, "rock", 16, 16 + by, 12.5, 11, 255, true);
      ell(L, "limb", 29, 19 + by, 3, 5.5, 255, true);
      [[15, 9], [10, 15], [20, 14], [15, 20]].forEach(function(q){ ell(L, "lava", q[0], q[1] + by, 2.1, 1.7, 140); ell(L, "hot", q[0], q[1] + by, 1, 1); });
    }
    return L;
  }

  var VIEW = [[0, 0], [1, 0], [2, 0], [1, 1], [4, 0], [5, 0], [5, 1], [4, 1]];   /* facing → [view, mirrored] */
  var cache = {};
  function sprite(v, P, col, flare){
    var key = v + "|" + P.walk + "|" + P.punch + "|" + (P.tuck ? 1 : 0) + "|" + col + "|" + flare;
    if (cache[key]) return cache[key];
    var L = build(v, P), Lc = LAVA[col], c = document.createElement("canvas"); c.width = W; c.height = H;
    var g = c.getContext("2d"); if (!g) return null;
    var M = L.mat, im = g.createImageData(W, H), d = im.data, un = new Uint8Array(W * H),
      rc = cracks(function(i){ return M[i] === 1; }, P.tuck ? 7 : 6.5, v * 7 + 3), pc = cracks(function(i){ return M[i] === 2; }, 4.5, v * 5 + 11);
    function hex(h){ return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
    var R = ROCK.map(hex), PA = PALE.map(hex), LB = LIMB.map(hex), LV = Lc.map(hex), O = hex(OUT);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++){
      var i = y * W + x, m = M[i], cl = null, same = function(dx, dy){ var xx = x + dx, yy = y + dy; return xx >= 0 && yy >= 0 && xx < W && yy < H && M[yy * W + xx] === m && !L.cut[yy * W + xx]; };
      if (L.lava[i] && !m) cl = L.lava[i] > 200 ? LV[2] : LV[1];
      if (m){
        var pal = m === 1 ? R : m === 2 ? PA : LB, up = same(0, -1), lf = same(-1, 0);
        cl = pal[1]; if (!up || !lf) cl = (!up && !lf) ? pal[3] : pal[2]; else if (!same(0, 1) || !same(1, 0)) cl = pal[0];
        if (m === 1 && rc[i]) cl = flare ? LV[2] : LV[1];
        if (m === 2 && pc[i]) cl = LV[2];
        if (m === 3 && (x * 7 + y * 13) % 17 === 0 && up && lf) cl = LV[1];   /* a few glowing pores in the skin */
        if (L.lava[i] > 100) cl = L.lava[i] > 200 ? LV[2] : LV[1];
      }
      if (L.hot[i]) cl = L.hot[i] > 200 ? LV[3] : LV[2];
      if (L.cut[i] && !L.hot[i]) cl = O;
      if (cl){ d[i * 4] = cl[0]; d[i * 4 + 1] = cl[1]; d[i * 4 + 2] = cl[2]; d[i * 4 + 3] = 255; un[i] = 1; }
    }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++){   /* the dark outline */
      var j = y * W + x; if (un[j]) continue;
      var nb = (x > 0 && un[j - 1]) || (x < W - 1 && un[j + 1]) || (y > 0 && un[j - W]) || (y < H - 1 && un[j + W]);
      if (nb){ d[j * 4] = O[0]; d[j * 4 + 1] = O[1]; d[j * 4 + 2] = O[2]; d[j * 4 + 3] = 255; }
    }
    g.putImageData(im, 0, 0);
    cache[key] = c; return c;
  }

  function pose(o){
    var ph = o.ph, walk = ph == null ? 0 : (Math.floor(ph * 2) % 4 + 4) % 4;
    return { walk: walk, punch: o.punch | 0, tuck: !!o.tuck };
  }
  function drawTort(g, X, Y, s, o){
    var col = o.lava && LAVA[o.lava] ? o.lava : lava(), sc = Math.max(1, Math.round(s / 16)), f = o.f | 0, vm = VIEW[f] || VIEW[0];
    var P = pose(o), flare = o.flare > 0.5 ? 1 : 0, spr = sprite(vm[0], P, col, flare); if (!spr) return;
    var now = o.now || 0, Lc = LAVA[col], cy = Y - (FOOT - 20) * sc;
    /* the core's glow, under the sprite */
    var pulse = 0.5 + 0.5 * Math.sin(now / 260), gr = s * (0.9 + 0.5 * (o.flare || 0));
    g.save(); g.globalCompositeOperation = "lighter";
    var rg = g.createRadialGradient(X, cy, 0, X, cy, gr); rg.addColorStop(0, Lc[2]); rg.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = (o.tuck ? 0.18 : 0.22 + 0.1 * pulse) + 0.35 * (o.flare || 0); g.fillStyle = rg; g.fillRect(X - gr, cy - gr, gr * 2, gr * 2);
    g.restore();
    g.save(); g.imageSmoothingEnabled = false;
    var x0 = Math.round(X - CX * sc), y0 = Math.round(Y - FOOT * sc - (o.lift || 0));
    if (vm[1]){ g.translate(Math.round(X) * 2, 0); g.scale(-1, 1); x0 = Math.round(X - CX * sc); }
    g.drawImage(spr, x0, y0, W * sc, H * sc);
    g.restore();
    /* embers drifting off him (more while he flares) */
    var ne = o.flare ? 6 : 2;
    for (var k = 0; k < ne; k++){
      var t = ((now / (o.flare ? 500 : 1400)) + k / ne) % 1, ex = X + Math.sin(k * 2.7 + now / 700) * s * 0.45, ey = Y - s * (0.7 + t * 1.1);
      g.globalAlpha = (1 - t) * 0.9; g.fillStyle = k % 2 ? Lc[2] : Lc[3]; g.fillRect(Math.round(ex), Math.round(ey), sc, sc);
    }
    g.globalAlpha = 1;
  }

  /* ============================================================
     THE HOODED UNHOLY (Dec 2026): one shared body, 8 ways, "neon + white": the robe is the lava colour, white-hot trim,
     black obsidian hands and gear, an empty black face with two glowing eyes. Gear by hero:
       lanc  Obsidian lancer: horned hood, long jagged lance, horned rock shield (raised = guard)
       ashc  Ashcaller: floppy hood, orb staff
       amend Ashmender: tall pointed hood, keyhole staff
       kiln  Kilncaller: cowl and mantle, swinging censer
     drawHood(g, X, Y, s, o): o = {cls, f, ph, pose ("atk" | "cast" | "guard"), lava, now, flare}
     ============================================================ */
  var HW = 40, HH = 40, HCX = 20, HFOOT = 37;
  var NEON = { blue: ["#083eb0", "#1276ff", "#46c4ff", "#bef4ff"], purple: ["#5412a4", "#942ef0", "#ce74ff", "#f4ceff"] };
  var BLK = ["#0c0912", "#16121e", "#241f32", "#38324a"], WHT = ["#9aa6c8", "#d4dcf2", "#f4f6ff", "#ffffff"], VOIDC = "#05030a";
  var HM = { stone: 1, cloth: 2, white: 3, void: 4 };
  function HL(){ var L = { mat: new Uint8Array(HW * HH) }; ["lava", "hot", "cut"].forEach(function(k){ L[k] = new Uint8Array(HW * HH); }); return L; }
  function hp(L, k, x, y, v){ x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= HW || y >= HH) return; var i = y * HW + x;
    if (HM[k]){ L.mat[i] = v === 0 ? 0 : HM[k]; L.lava[i] = 0; L.hot[i] = 0; L.cut[i] = 0; } else L[k][i] = v === undefined ? 255 : v; }
  function hel(L, k, cx, cy, rx, ry, v){ for (var y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (var x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++){ var dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) hp(L, k, x, y, v); } }
  function hpoly(L, k, pts, v){ var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(function(q){ x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
    for (var y = Math.floor(y0); y <= y1; y++) for (var x = Math.floor(x0); x <= x1; x++){ var px = x + 0.5, py = y + 0.5, ins = false;
      for (var i = 0, j = pts.length - 1; i < pts.length; j = i++){ var a = pts[i], b = pts[j]; if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins; }
      if (ins) hp(L, k, x, y, v); } }
  function hline(L, k, x0, y0, x1, y1, w, v){ var n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1; for (var i = 0; i <= n; i++){ var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (w > 1) hel(L, k, x, y, w / 2, w / 2, v); else hp(L, k, x, y, v); } }
  function harc(L, k, cx, cy, rx, ry, a0, a1, v){ for (var t = a0; t <= a1; t += 0.04) hp(L, k, cx + Math.cos(t) * rx, cy + Math.sin(t) * ry, v); }

  /* one view: v 0 front, 4 front-right, 1 right, 5 back-right, 2 back (left views are mirrored) */
  function buildHood(v, cls, P){
    var L = HL(), l1 = P.walk === 1 ? 1 : 0, l2 = P.walk === 3 ? 1 : 0, by = P.walk % 2 ? 0 : 1, back = v === 2 || v === 5, side = v === 1, diag = v === 4 || v === 5;
    var cx = HCX + (side ? -1 : diag ? 0 : 0), hx = HCX + (side ? 1 : v === 4 ? 1 : 0);
    function gearBack(){ /* gear that sits behind the body in this view */ }
    /* --- gear behind --- */
    if (cls === "lanc" && P.pose !== "guard" && (v === 0 || v === 4 || v === 1)) shieldAt(v === 1 ? cx - 8 : cx - 11, 22 + by, false);
    if (back) gear();
    /* --- boots, robe, sleeves --- */
    hp(L, "stone", 0, 0, 0);
    for (var x = cx - 5; x <= cx - 2; x++) for (var y = 33 - l1; y <= 35 - l1; y++) hp(L, "stone", x, y);
    for (x = cx + 2; x <= cx + 5; x++) for (y = 33 - l2; y <= 35 - l2; y++) hp(L, "stone", x, y);
    hpoly(L, "cloth", [[cx - 6, 20 + by], [cx + 6, 20 + by], [cx + 9, 34], [cx - 9, 34]]);
    if (!side){ hel(L, "cloth", cx - 7, 23 + by, 3, 4.5); hel(L, "cloth", cx + 7, 23 + by, 3, 4.5); }
    else hel(L, "cloth", cx + 1, 23 + by, 3, 4.5);
    if (cls === "kiln") hel(L, "cloth", cx, 20 + by, 10, 4);   /* the mantle */
    for (x = cx - 9; x <= cx + 9; x++) hp(L, "white", x, 34);                   /* white-hot hem */
    for (x = cx - 7; x <= cx + 7; x++){ hp(L, "stone", x, 29 + by); hp(L, "stone", x, 30 + by); }   /* obsidian belt */
    if (!back){ hp(L, "lava", cx + (side ? 4 : 0), 29 + by, 255); hp(L, "lava", cx + (side ? 4 : 0), 30 + by, 255); }
    if (!back && !side){ hline(L, "white", cx - 4, 20 + by, cx, 25 + by, 1); hline(L, "white", cx + 4, 20 + by, cx, 25 + by, 1); }   /* V collar */
    /* --- the hood --- */
    var hy = 11 + by;
    if (cls === "amend") hpoly(L, "cloth", [[hx, -1 + by], [hx + 7, 8 + by], [hx + 8, 18 + by], [hx - 8, 18 + by], [hx - 7, 8 + by]]);
    if (cls === "ashc"){ var tx = side || v === 4 ? -1 : 1; if (!back || true) hpoly(L, "cloth", [[hx + tx * 6, 6 + by], [hx + tx * 11, 14 + by], [hx + tx * 11, 22 + by], [hx + tx * 8, 24 + by], [hx + tx * 7, 16 + by]]); }
    hel(L, "cloth", hx, hy, 8.5, 8.5);
    if (cls === "lanc"){ hpoly(L, "stone", [[hx - 7, hy - 4], [hx - 11, hy - 12], [hx - 9, hy - 13], [hx - 4, hy - 7]]); hpoly(L, "stone", [[hx + 7, hy - 4], [hx + 11, hy - 12], [hx + 9, hy - 13], [hx + 4, hy - 7]]); }
    if (!back){
      var vx = side ? hx + 4 : v === 4 ? hx + 2 : hx, vrx = side ? 2.6 : v === 4 ? 4.6 : 5.4;
      harc(L, "white", hx, hy, 8.2, 8.2, Math.PI * (side ? 1.35 : 1.05), Math.PI * (side ? 2.15 : 1.95));   /* white-hot hood rim */
      hel(L, "void", vx, hy + 1, vrx, 5.8);
      if (side) hp(L, "hot", vx + 1, hy + 1); else { hp(L, "hot", vx - 2, hy + 1); hp(L, "hot", vx - 3, hy + 1); hp(L, "hot", vx + 2, hy + 1); hp(L, "hot", vx + 3, hy + 1); }
    } else harc(L, "white", hx, hy, 8.2, 8.2, Math.PI * 1.1, Math.PI * 1.9);
    /* --- gear in front --- */
    if (!back) gear();
    if (cls === "lanc" && P.pose === "guard" && !back) shieldAt(side ? cx + 7 : v === 4 ? cx + 3 : cx, 22, true);
    return L;

    function hand(x, y){ hel(L, "stone", x, y, 2.2, 2.2); }
    function shieldAt(sx, sy, big){ var w = big ? 9 : 6.5, h = big ? 12 : 9.5;
      hpoly(L, "stone", [[sx - w, sy - h + 2], [sx, sy - h], [sx + w, sy - h + 2], [sx + w - 1, sy + h - 5], [sx, sy + h], [sx - w + 1, sy + h - 5]]);
      hpoly(L, "stone", [[sx - w + 1, sy - h + 3], [sx - w - 2, sy - h - 5], [sx - w + 3, sy - h + 1]]); hpoly(L, "stone", [[sx + w - 1, sy - h + 3], [sx + w + 2, sy - h - 5], [sx + w - 3, sy - h + 1]]);
      hline(L, "lava", sx, sy - h + 2, sx, sy + h - 2, 1, 160); hline(L, "lava", sx - w + 2, sy - 2, sx + w - 2, sy - 2, 1, 160); hline(L, "lava", sx - w + 2, sy + 3, sx - 2, sy + h - 4, 1, 160);
      hel(L, "lava", sx, sy - 2, 2, 2, 255); hp(L, "hot", sx, sy - 2); }
    function gear(){
      var rx = side ? cx + 4 : cx + 9, ry = 25 + by, a = P.pose === "atk" ? 1 : 0, c = P.pose === "cast" ? 1 : 0;
      if (cls === "lanc"){   /* the lance: long and jagged, a neon edge */
        var lx0 = rx - 3, ly0 = ry + 6, lx1 = side ? rx + 14 + a * 4 : rx + 6, ly1 = side ? ry - 4 : ry - 22 - a * 3;
        if (side && a){ lx0 += 3; }
        hline(L, "stone", lx0, ly0, lx1, ly1, 2);
        for (var i = 1; i < 6; i++){ var u = 0.25 + i * 0.12, bx = lx0 + (lx1 - lx0) * u, bby = ly0 + (ly1 - ly0) * u; hpoly(L, "stone", [[bx, bby], [bx + 2.5, bby + 0.5], [bx + 0.5, bby - 2]]); }
        hline(L, "lava", lx0 + (lx1 - lx0) * 0.35, ly0 + (ly1 - ly0) * 0.35 - 1, lx1, ly1 - 1, 1, 255); hp(L, "hot", lx1, ly1);
        hand(rx, ry);
      } else if (cls === "ashc" || cls === "amend"){   /* a staff: an orb, or a burning keyhole */
        var sx2 = rx + (side && a ? 3 : 0), top = 7 - c * 3;
        hline(L, "stone", sx2, ry + 9, sx2, top + 3, 1.6);
        if (cls === "ashc"){ hel(L, "lava", sx2, top, 3.4, 3.4, 255); hel(L, "hot", sx2, top, 1.6, 1.6); hpoly(L, "stone", [[sx2 - 3, top + 2], [sx2, top + 4], [sx2 + 3, top + 2], [sx2 + 2, top + 4], [sx2 - 2, top + 4]]); }
        else { hel(L, "lava", sx2, top, 3, 3, 255); hel(L, "hot", sx2, top, 1.3, 1.3); hpoly(L, "lava", [[sx2 - 1, top + 2], [sx2 + 1, top + 2], [sx2 + 2, top + 6], [sx2 - 2, top + 6]], 200); }
        hand(sx2, ry - c * 4);
      } else if (cls === "kiln"){   /* the censer swings on its chain */
        var sw = Math.sin((P.walk || 0) * 1.6 + (a ? 1.5 : 0)) * 2, cxn = rx + 1 + sw, cyn = ry + 8;
        hand(rx, ry); hline(L, "stone", rx, ry + 1, cxn, cyn - 2, 1);
        hel(L, "lava", cxn, cyn, 2.8, 2.8, 230); hel(L, "hot", cxn, cyn, 1.2, 1.2); for (var k = -2; k <= 2; k++) hp(L, "stone", cxn + k, cyn - 3);
      }
      if (!side) hand(cx - 9, 25 + by);   /* the other hand */
    }
  }
  var hcache = {};
  function hsprite(v, cls, P, col){
    var key = v + "|" + cls + "|" + P.walk + "|" + P.pose + "|" + col; if (hcache[key]) return hcache[key];
    var L = buildHood(v, cls, P), c = document.createElement("canvas"); c.width = HW; c.height = HH; var g = c.getContext("2d"); if (!g) return null;
    var hex = function(h){ return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; };
    var CL = NEON[col].map(hex), ST = BLK.map(hex), WT = WHT.map(hex), LV = LAVA[col].map(hex), VD = hex(VOIDC), O = hex(OUT), M = L.mat;
    var im = g.createImageData(HW, HH), d = im.data, un = new Uint8Array(HW * HH);
    for (var y = 0; y < HH; y++) for (var x = 0; x < HW; x++){
      var i = y * HW + x, m = M[i], cl = null, same = function(dx, dy){ var xx = x + dx, yy = y + dy; return xx >= 0 && yy >= 0 && xx < HW && yy < HH && M[yy * HW + xx] === m; };
      if (L.lava[i] && !m) cl = L.lava[i] > 200 ? LV[2] : LV[1];
      if (m){ var pal = m === 1 ? ST : m === 2 ? CL : m === 3 ? WT : null;
        if (m === 4) cl = VD;
        else { var up = same(0, -1), lf = same(-1, 0); cl = pal[1]; if (!up || !lf) cl = (!up && !lf) ? pal[3] : pal[2]; else if (!same(0, 1) || !same(1, 0)) cl = pal[0];
          if (m === 2 && (x * 5 + (y >> 2)) % 11 === 0 && up && same(0, 1)) cl = pal[0]; }   /* folds in the cloth */
        if (L.lava[i] > 100) cl = L.lava[i] > 200 ? LV[2] : LV[1]; }
      if (L.hot[i]) cl = LV[3];
      if (cl){ d[i * 4] = cl[0]; d[i * 4 + 1] = cl[1]; d[i * 4 + 2] = cl[2]; d[i * 4 + 3] = 255; un[i] = 1; }
    }
    for (y = 0; y < HH; y++) for (x = 0; x < HW; x++){ var j = y * HW + x; if (un[j]) continue;
      if ((x > 0 && un[j - 1]) || (x < HW - 1 && un[j + 1]) || (y > 0 && un[j - HW]) || (y < HH - 1 && un[j + HW])){ d[j * 4] = O[0]; d[j * 4 + 1] = O[1]; d[j * 4 + 2] = O[2]; d[j * 4 + 3] = 255; } }
    g.putImageData(im, 0, 0); hcache[key] = c; return c;
  }
  function drawHood(g, X, Y, s, o){
    var col = o.lava && LAVA[o.lava] ? o.lava : lava(), sc = Math.max(1, Math.round(s / 16)), f = o.f | 0, vm = VIEW[f] || VIEW[0];
    var ph = o.ph, P = { walk: ph == null ? 0 : (Math.floor(ph * 2) % 4 + 4) % 4, pose: o.pose || "" };
    var spr = hsprite(vm[0], o.cls, P, col); if (!spr) return; var now = o.now || 0, Lc = LAVA[col];
    var cy = Y - s * 0.55, gr = s * (0.7 + 0.5 * (o.flare || 0));   /* a soft glow round the robe */
    g.save(); g.globalCompositeOperation = "lighter"; var rg = g.createRadialGradient(X, cy, 0, X, cy, gr); rg.addColorStop(0, NEON[col][2]); rg.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = 0.16 + 0.3 * (o.flare || 0); g.fillStyle = rg; g.fillRect(X - gr, cy - gr, gr * 2, gr * 2); g.restore();
    g.save(); g.imageSmoothingEnabled = false; var x0 = Math.round(X - HCX * sc), y0 = Math.round(Y - HFOOT * sc - (o.lift || 0));
    if (vm[1]){ g.translate(Math.round(X) * 2, 0); g.scale(-1, 1); }
    g.drawImage(spr, x0, y0, HW * sc, HH * sc); g.restore();
    if (o.flare){ for (var k = 0; k < 4; k++){ var t = ((now / 600) + k / 4) % 1; g.globalAlpha = (1 - t) * 0.8; g.fillStyle = k % 2 ? Lc[2] : Lc[3]; g.fillRect(Math.round(X + Math.sin(k * 2.3 + now / 500) * s * 0.4), Math.round(Y - s * (0.6 + t)), sc, sc); } g.globalAlpha = 1; }
  }
  function hoodPortrait(c, cls, col){ var g = c.getContext("2d"); if (!g) return; g.clearRect(0, 0, c.width, c.height); drawHood(g, c.width / 2, c.height * 0.97, c.width / 2.4, { cls: cls, f: 4, lava: col }); }
  var HOODED = { lanc: 1, ashc: 1, amend: 1, kiln: 1 };

  /* the Kilncaller's companions: a slagling, the lava hound, the behemoth (small, simple sprites, left/right) */
  function drawMob(g, X, Y, s, m, col, now){
    var Lc = LAVA[col] || LAVA.blue, sc = Math.max(1, Math.round(s / 16)), dir = Math.cos(m.a || 0) < 0 ? -1 : 1, bob = Math.round(Math.sin(now / 120 + m.i) * sc);
    var R = function(x, y, w, h, c){ g.fillStyle = c; g.fillRect(Math.round(X + (dir > 0 ? x : -x - w) * sc), Math.round(Y + y * sc + bob), w * sc, h * sc); };
    g.save(); g.globalCompositeOperation = "lighter"; var rg = g.createRadialGradient(X, Y - s * 0.3, 0, X, Y - s * 0.3, s * (m.k === "behe" ? 1.4 : 0.6)); rg.addColorStop(0, Lc[2]); rg.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = 0.3; g.fillStyle = rg; g.fillRect(X - s * 1.5, Y - s * 2, s * 3, s * 3); g.restore();
    if (m.k === "slag"){ R(-5, -8, 10, 7, "#08060e"); R(-4, -7, 8, 6, Lc[1]); R(-4, -9, 8, 3, "#16121e"); R(-3, -10, 6, 2, "#241f32"); R(-2, -5, 2, 2, Lc[3]); R(1, -5, 2, 2, Lc[3]); R(-4, -1, 2, 1, "#16121e"); R(2, -1, 2, 1, "#16121e"); }
    else if (m.k === "hound"){ R(-8, -9, 15, 6, "#08060e"); R(-7, -8, 13, 4, "#241f32"); R(-7, -9, 13, 1, "#38324a"); for (var k = -5; k < 6; k += 3) R(k, -8, 1, 3, Lc[1]); R(4, -12, 6, 5, "#241f32"); R(5, -11, 5, 1, Lc[2]); R(8, -10, 1, 1, Lc[3]); R(9, -9, 2, 1, Lc[2]);
      var st2 = Math.floor(now / 110) % 2; R(-6, -4, 2, 4 - st2, "#16121e"); R(-2, -4, 2, 3 + st2, "#16121e"); R(2, -4, 2, 4 - st2, "#16121e"); R(5, -4, 2, 3 + st2, "#16121e"); R(-10, -9, 3, 1, Lc[2]); }
    else if (m.k === "behe"){ R(-14, -30, 28, 30, "rgba(0,0,0,0)"); R(-6, -24, 12, 14, Lc[1]); R(-5, -28, 10, 7, "#241f32"); R(-1, -33, 2, 5, Lc[2]); R(-3, -24, 2, 2, Lc[3]); R(1, -24, 2, 2, Lc[3]);
      R(-15, -24, 7, 18, "#16121e"); R(-14, -23, 5, 16, "#241f32"); R(8, -24, 7, 18, "#16121e"); R(9, -23, 5, 16, "#241f32"); R(-12, -16, 2, 1, Lc[2]); R(11, -14, 2, 1, Lc[2]);
      R(-5, -10, 4, 10, "#16121e"); R(1, -10, 4, 10, "#16121e"); R(-2, -18, 4, 3, Lc[2]); }
  }


  /* the Ashcaller's shots and flame wall */
  function drawEbolt(g, X, Y, s, vx, vy, big, col, now){ var L = LAVA[col] || LAVA.blue, a = Math.atan2(vy, vx), len = s * (big ? 1.3 : 0.55), w = Math.max(2, s * (big ? 0.2 : 0.13));
    g.save(); g.translate(X, Y); g.rotate(a); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.35; g.fillStyle = L[1]; g.fillRect(-len, -w * 1.6, len * 1.2, w * 3.2);
    g.globalAlpha = 1; g.fillStyle = L[2]; g.fillRect(-len, -w / 2, len, w); g.fillStyle = L[3]; g.fillRect(-len * 0.3, -w / 4, len * 0.45, w / 2);
    if (big){ g.fillStyle = "#f4f6ff"; g.beginPath(); g.moveTo(len * 0.25, 0); g.lineTo(-len * 0.1, -w); g.lineTo(-len * 0.1, w); g.fill(); }
    g.restore(); }
  function drawFwall(g, x0, y0, x1, y1, s, col, now){ var L = LAVA[col] || LAVA.blue, n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / (s * 0.35))), px = Math.max(2, Math.round(s / 10));
    g.save(); g.globalAlpha = 0.3; g.strokeStyle = L[1]; g.lineWidth = s * 0.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.globalAlpha = 1;
    for (var i = 0; i <= n; i++){ var u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, h = s * (0.5 + 0.35 * Math.sin(now / 90 + i * 1.7));
      g.fillStyle = L[1]; g.fillRect(Math.round(x - px * 1.5), Math.round(y - h), px * 3, Math.round(h)); g.fillStyle = L[2]; g.fillRect(Math.round(x - px), Math.round(y - h * 0.8), px * 2, Math.round(h * 0.8)); g.fillStyle = L[3]; g.fillRect(Math.round(x - px / 2), Math.round(y - h * 0.45), px, Math.round(h * 0.45)); }
    g.restore(); }
  /* a portrait for the hero picker: facing you, standing */
  function portrait(c, col){
    var g = c.getContext("2d"); if (!g) return; g.clearRect(0, 0, c.width, c.height);
    var s = c.width / 2.2; drawTort(g, c.width / 2, c.height * 0.94, s, { f: 4, lava: col, now: Date.now() });
  }
  /* whose lava: neon blue; the Elite legendary skin (skin 5) is purple; the picker's preview shows it on you only */
  function lavaOf(load, mine){ return (load && (load.sk | 0) === 4) || (mine && lava() === "purple") ? "purple" : "blue"; }
  window.UNHOLY = { drawTort: drawTort, drawHood: drawHood, hoodPortrait: hoodPortrait, drawMob: drawMob, drawEbolt: drawEbolt, drawFwall: drawFwall, HOODED: HOODED, NEON: NEON, lavaOf: lavaOf, portrait: portrait, LAVA: LAVA, lava: lava,
    setLava: function(v){ try { localStorage.setItem("uk_lava", v); } catch (e) {} } };
})();
