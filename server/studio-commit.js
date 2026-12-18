/* ============================================================
   ART STUDIO → THE REPO
   The art studio's owner presses "Add to the game" on an approved piece of art. The page sends the PNG here with
   their sign-in; this checks with Supabase that they really are the studio's owner, then commits the PNG to the
   game's GitHub repo on its own branch (art slots go to Assets/slots/<id>.png and their id is added to the manifest;
   other art goes to art/<section>/<key>.png) and keeps one pull request open for that branch, so nothing reaches
   the live game until it's merged.

   Needs these environment variables on the server (Render > Environment):
     GITHUB_TOKEN   a fine-grained token with Contents: read and write and Pull requests: read and write
                    on the game's repo only
     STUDIO_REPO    optional, default BoweGraal/Unholy-Keys
     STUDIO_BRANCH  optional, default art-studio
   The Supabase address and public key come from supabase-config.js (or SUPABASE_URL / SUPABASE_KEY).
   ============================================================ */
var fs = require("fs"), path = require("path");

var SUPA = (function() {
  var o = { url: process.env.SUPABASE_URL || "", key: process.env.SUPABASE_KEY || "" };
  if (!o.url || !o.key) try {
    var t = fs.readFileSync(path.join(__dirname, "..", "supabase-config.js"), "utf8");
    o.url = o.url || ((t.match(/url\s*:\s*"([^"]+)"/) || [])[1] || "");
    o.key = o.key || ((t.match(/key\s*:\s*"([^"]+)"/) || [])[1] || "");
  } catch (e) {}
  return o;
})();
var REPO = process.env.STUDIO_REPO || "BoweGraal/Unholy-Keys", BRANCH = process.env.STUDIO_BRANCH || "art-studio";
var MAX_PNG = 2 * 1024 * 1024, busy = false;

function cors(res, code, body) {
  res.writeHead(code, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "POST, OPTIONS", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}
function gh(method, p, body) {
  return fetch("https://api.github.com/repos/" + REPO + p, { method: method, headers: { "Authorization": "Bearer " + process.env.GITHUB_TOKEN, "Accept": "application/vnd.github+json", "User-Agent": "unholy-keys-studio", "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined })
    .then(function(r) { return r.text().then(function(t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {} return { status: r.status, json: j }; }); });
}
/* who's asking: their Supabase sign-in, then their role in the studio (the row rules let team members read the team) */
function whoIs(token) {
  var h = { "apikey": SUPA.key, "Authorization": "Bearer " + token };
  return fetch(SUPA.url + "/auth/v1/user", { headers: h }).then(function(r) { return r.ok ? r.json() : null; }).then(function(u) {
    var email = u && u.email; if (!email) return null;
    return fetch(SUPA.url + "/rest/v1/studio_members?select=role,name&email=eq." + encodeURIComponent(String(email).toLowerCase()), { headers: h })
      .then(function(r) { return r.ok ? r.json() : []; }).then(function(rows) { var m = rows && rows[0]; return m ? { email: email, role: m.role, name: m.name || email } : null; });
  });
}
function ensureBranch() {
  return gh("GET", "/git/ref/heads/" + BRANCH).then(function(r) {
    if (r.status === 200) return true;
    return gh("GET", "/git/ref/heads/main").then(function(m) {
      if (m.status !== 200) throw new Error("couldn't read main (" + m.status + ")");
      return gh("POST", "/git/refs", { ref: "refs/heads/" + BRANCH, sha: m.json.object.sha }).then(function(c) { if (c.status !== 201) throw new Error("couldn't make the branch (" + c.status + ")"); return true; });
    });
  });
}
function putFile(p, b64, msg) {
  return gh("GET", "/contents/" + p + "?ref=" + BRANCH).then(function(r) {
    var body = { message: msg, content: b64, branch: BRANCH }; if (r.status === 200 && r.json && r.json.sha) body.sha = r.json.sha;
    return gh("PUT", "/contents/" + p, body).then(function(w) { if (w.status !== 200 && w.status !== 201) throw new Error("GitHub said " + w.status + (w.json && w.json.message ? ": " + w.json.message : "")); return w.json; });
  });
}
function addToManifest(id, msg) {
  var p = "Assets/slots/manifest.json";
  return gh("GET", "/contents/" + p + "?ref=" + BRANCH).then(function(r) {
    var list = [], sha = null; if (r.status === 200 && r.json) { sha = r.json.sha; try { list = JSON.parse(Buffer.from(r.json.content || "", "base64").toString("utf8")); } catch (e) { list = []; } }
    if (!Array.isArray(list)) list = (list && list.slots) || [];
    if (list.indexOf(id) >= 0) return null;
    list.push(id); list.sort();
    var body = { message: msg, content: Buffer.from(JSON.stringify(list, null, 1) + "\n").toString("base64"), branch: BRANCH }; if (sha) body.sha = sha;
    return gh("PUT", "/contents/" + p, body).then(function(w) { if (w.status !== 200 && w.status !== 201) throw new Error("manifest: GitHub said " + w.status); });
  });
}
function ensurePR() {
  var owner = REPO.split("/")[0];
  return gh("GET", "/pulls?state=open&head=" + encodeURIComponent(owner + ":" + BRANCH)).then(function(r) {
    if (r.status === 200 && r.json && r.json.length) return r.json[0].html_url;
    return gh("POST", "/pulls", { title: "Art from the studio", head: BRANCH, base: "main", body: "Art approved in the art studio and added with its \"Add to the game\" button. Each file is its own commit. Merge to put it in the game." })
      .then(function(c) { return c.status === 201 ? c.json.html_url : null; });
  });
}

module.exports = {
  handle: function(req, res, url) {
    if (url !== "/studio/commit") return false;
    if (req.method === "OPTIONS") { cors(res, 204, {}); return true; }
    if (req.method !== "POST") { cors(res, 405, { error: "POST only" }); return true; }
    if (!process.env.GITHUB_TOKEN) { cors(res, 503, { error: "The server has no GITHUB_TOKEN set (Render > Environment)." }); return true; }
    if (!SUPA.url || !SUPA.key) { cors(res, 503, { error: "The server doesn't know the Supabase project." }); return true; }
    var token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, ""), raw = "", big = false;
    req.on("data", function(c) { if (raw.length > MAX_PNG * 1.4 + 2000) { big = true; return; } raw += c; });
    req.on("end", function() {
      if (big) return cors(res, 413, { error: "That file is too big (2 MB at most)." });
      var o; try { o = JSON.parse(raw); } catch (e) { return cors(res, 400, { error: "Bad request" }); }
      var key = String(o.key || ""), sec = String(o.sec || "misc"), slot = !!o.slot, png = String(o.png || "").replace(/^data:image\/png;base64,/, "");
      if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/.test(key) || key.indexOf("..") >= 0) return cors(res, 400, { error: "Bad art key" });
      if (!/^[a-z0-9-]{1,40}$/.test(sec)) sec = "misc";
      var buf = Buffer.from(png, "base64");
      if (buf.length < 60 || buf.length > MAX_PNG || buf.readUInt32BE(0) !== 0x89504e47) return cors(res, 400, { error: "That isn't a PNG" });
      if (!token) return cors(res, 401, { error: "Sign in first" });
      if (busy) return cors(res, 429, { error: "Another commit is going; try again in a moment" });
      busy = true;
      whoIs(token).then(function(who) {
        if (!who) { var e = new Error("Not a studio member"); e.code = 403; throw e; }
        if (who.role !== "owner") { var e2 = new Error("Only the owner can add art to the game"); e2.code = 403; throw e2; }
        var p = slot ? "Assets/slots/" + key + ".png" : "art/" + sec + "/" + key + ".png", msg = "Art studio: " + key + " (approved by " + who.name + ")";
        return ensureBranch().then(function() { return putFile(p, buf.toString("base64"), msg); })
          .then(function() { return slot ? addToManifest(key, "Art studio: add " + key + " to the slot manifest") : null; })
          .then(function() { return ensurePR(); })
          .then(function(pr) { busy = false; console.log("[studio] committed", p, "for", who.email); cors(res, 200, { ok: true, path: p, branch: BRANCH, pr: pr }); });
      }).catch(function(e) { busy = false; console.log("[studio] commit failed:", e && e.message); cors(res, e && e.code || 500, { error: String(e && e.message || "Commit failed") }); });
    });
    return true;
  }
};
