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
  /* a portrait for the hero picker: facing you, standing */
  function portrait(c, col){
    var g = c.getContext("2d"); if (!g) return; g.clearRect(0, 0, c.width, c.height);
    var s = c.width / 2.2; drawTort(g, c.width / 2, c.height * 0.94, s, { f: 4, lava: col, now: Date.now() });
  }
  /* whose lava: neon blue; the Elite legendary skin (skin 5) is purple; the picker's preview shows it on you only */
  function lavaOf(load, mine){ return (load && (load.sk | 0) === 4) || (mine && lava() === "purple") ? "purple" : "blue"; }
  window.UNHOLY = { drawTort: drawTort, lavaOf: lavaOf, portrait: portrait, LAVA: LAVA, lava: lava,
    setLava: function(v){ try { localStorage.setItem("uk_lava", v); } catch (e) {} } };
})();
