/* PIRATE DE L'ESPACE · logique du parcours */
(function () {
  "use strict";
  var C = window.CFG || {}, S = window.Snd || {};
  ["unlock", "set", "click", "statik", "type", "laser", "boom", "alarm", "dial", "ding", "unlockSnd", "theme"].forEach(function (k) { if (!S[k]) S[k] = function () {}; });
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function get(p) { return p.split(".").reduce(function (o, k) { return o && o[k] != null ? o[k] : undefined; }, C); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? Math.min(ms, 150) : ms); }); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var SKULL = '<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M8 38 L40 10 M8 10 L40 38"/></g>' +
    '<path fill="currentColor" d="M24 7c-8 0-13 5-13 12 0 4 2 7 5 8v5h16v-5c3-1 5-4 5-8 0-7-5-12-13-12z"/>' +
    '<circle cx="19" cy="20" r="3.4" fill="#11141f"/><circle cx="29" cy="20" r="3.4" fill="#11141f"/><path d="M22 27h4" stroke="#11141f" stroke-width="2"/>';

  /* config → page */
  $$("[data-cfg]").forEach(function (e) { var v = get(e.getAttribute("data-cfg")); if (typeof v === "string") e.textContent = v; });
  (C.message || []).forEach(function (p) { $("#letter").appendChild(el("p", "", p)); });

  /* étapes */
  var hasVideo = !!(C.video && C.video.fichier);
  var ORDER = ["signal", "log", "rocks"].concat(hasVideo ? ["video"] : []).concat(["lock", "reveal", "fin"]);
  var current = "signal", prog = $("#progress"), enter = {};
  ORDER.forEach(function () { prog.appendChild(el("li")); });
  function paint() { var i = ORDER.indexOf(current); $$("li", prog).forEach(function (li, j) { li.className = j < i ? "done" : j === i ? "now" : ""; }); }
  paint();
  function go(id) {
    $("#s-" + current).classList.remove("is-active"); current = id;
    var s = $("#s-" + id); s.classList.add("is-active"); paint(); window.scrollTo(0, 0);
    var h = s.querySelector("h1,h2"); if (h) { h.tabIndex = -1; h.style.outline = "none"; h.focus({ preventScroll: true }); }
    if (enter[id]) enter[id]();
  }
  function next() { var i = ORDER.indexOf(current); if (i < ORDER.length - 1) go(ORDER[i + 1]); }
  $$("[data-next]").forEach(function (b) { b.addEventListener("click", function () { S.click(); next(); }); });

  /* musique : continue de page en page, en boucle */
  var mus = null, M = C.musique || {};
  if (M.fichier) { mus = new Audio(M.fichier); mus.preload = "auto"; mus.loop = true; mus.volume = .75; }
  function lancerMusique() {
    if (!mus || !mus.paused) return;
    var p = mus.play();
    // refusé par le téléphone : nouvel essai au prochain toucher
    if (p && p.catch) p.catch(function (e) { if (e && e.name === "NotAllowedError") addEventListener("click", lancerMusique, { once: true }); });
  }
  function jingle() { if (!mus || mus.paused) S.theme(); }

  /* son */
  var sb = $("#soundToggle"), son = C.sonActiveParDefaut !== false;
  try { var sv = localStorage.getItem("oncle-son"); if (sv !== null) son = sv === "1"; } catch (e) {}
  function setSon(v) { son = v; S.set(v); if (mus) mus.muted = !v; sb.setAttribute("aria-pressed", v ? "true" : "false"); try { localStorage.setItem("oncle-son", v ? "1" : "0"); } catch (e) {} }
  setSon(son);
  sb.addEventListener("click", function () { S.unlock(); setSon(!son); S.click(); });
  ["pointerdown", "keydown"].forEach(function (ev) { addEventListener(ev, function () { S.unlock(); }, { once: true }); });

  /* ciel étoilé avec effet « vitesse lumière » */
  var cv = $("#space"), cx = cv.getContext("2d"), stars = [], W = 0, H = 0, speed = .4, target = .4;
  function size() { var d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  size(); addEventListener("resize", size);
  for (var i = 0; i < 180; i++) stars.push({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() });
  function warp(on) { target = on ? 14 : .4; }
  function frame() {
    speed += (target - speed) * .05;
    cx.fillStyle = speed > 2 ? "rgba(4,6,15,.35)" : "rgba(4,6,15,1)"; cx.fillRect(0, 0, W, H);
    var cxm = W / 2, cym = H / 2;
    stars.forEach(function (s) {
      var pz = s.z; s.z -= speed * .0025; if (s.z <= .02) { s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; s.z = 1; pz = 1; }
      var sx = cxm + s.x / s.z * cxm, sy = cym + s.y / s.z * cym, px = cxm + s.x / pz * cxm, py = cym + s.y / pz * cym;
      var b = 1 - s.z; cx.strokeStyle = "rgba(233,241,255," + b + ")"; cx.lineWidth = b * 2.2;
      cx.beginPath(); cx.moveTo(px, py); cx.lineTo(sx + .1, sy + .1); cx.stroke();
    });
    if (!document.hidden) requestAnimationFrame(frame); else setTimeout(function () { requestAnimationFrame(frame); }, 500);
  }
  if (!reduce) requestAnimationFrame(frame); else { cx.fillStyle = "#04060f"; cx.fillRect(0, 0, W, H); }

  /* 0 · signal */
  $("#decode").addEventListener("click", async function () { if (M.depart !== "revelation") lancerMusique(); S.statik(); warp(true); await wait(900); warp(false); next(); });

  /* 1 · journal */
  enter.log = async function () {
    var box = $("#log"), btn = $("#logNext"); box.innerHTML = ""; btn.classList.remove("shown");
    var lines = C.journal || [], skip = false;
    $("#s-log").addEventListener("pointerdown", function () { skip = true; }, { once: true });
    await wait(400);
    for (var i = 0; i < lines.length; i++) {
      var p = el("p", "cur"); box.appendChild(p);
      for (var c = 1; c <= lines[i].length; c++) {
        if (skip || reduce) { p.textContent = lines[i]; break; }
        p.textContent = lines[i].slice(0, c); if (c % 2) S.type();
        await wait(lines[i][c - 1] === "." ? 220 : 32);
      }
      p.classList.remove("cur"); if (!skip) await wait(450);
    }
    btn.classList.add("shown");
  };
  $("#logNext").addEventListener("click", async function () { S.click(); warp(true); await wait(700); warp(false); next(); });

  /* 2 · astéroïdes */
  var field = $("#field"), left = 0;
  function rockSvg() {
    var pts = [], n = 9;
    for (var k = 0; k < n; k++) { var a = k / n * 6.283, r = 38 + Math.random() * 10; pts.push((50 + Math.cos(a) * r).toFixed(1) + "," + (50 + Math.sin(a) * r).toFixed(1)); }
    return '<svg viewBox="0 0 100 100"><polygon points="' + pts.join(" ") + '"/><circle cx="38" cy="40" r="7" fill="#2b2e38" stroke="none"/><circle cx="60" cy="62" r="5" fill="#2b2e38" stroke="none"/></svg>';
  }
  enter.rocks = function () {
    S.alarm();
    field.innerHTML = '<div class="ship"><svg viewBox="0 0 64 60"><path d="M32 4 L50 44 L32 36 L14 44 Z"/><path d="M22 40 L18 54 M42 40 L46 54"/><path class="flame" d="M26 46 L32 58 L38 46"/></svg></div>';
    var n = Math.max(3, +(C.asteroides || 7)); left = n;
    $("#rockCount").textContent = "Astéroïdes restants : " + left;
    var fw = field.clientWidth, fh = field.clientHeight;
    for (var k = 0; k < n; k++) {
      var b = el("button", "rock"); b.type = "button"; b.setAttribute("aria-label", "Astéroïde");
      var s = 52 + Math.random() * 30;
      b.style.cssText = "--s:" + s + "px;--d:" + (2 + Math.random() * 3) + "s;--r:" + (5 + Math.random() * 8) + "s;--dx:" + ((Math.random() - .5) * 60) + "px;--dy:" + ((Math.random() - .5) * 40) + "px;left:" +
        (12 + ((k * 37 + Math.random() * 20) % 76)) + "%;top:" + (12 + ((k * 23) % 58) + Math.random() * 6) + "%";
      b.innerHTML = rockSvg();
      b.addEventListener("click", shoot);
      field.appendChild(b);
    }
  };
  function shoot(e) {
    var b = e.currentTarget; if (b.classList.contains("dead")) return;
    var fr = field.getBoundingClientRect(), r = b.getBoundingClientRect();
    var tx = r.left + r.width / 2 - fr.left, ty = r.top + r.height / 2 - fr.top, sx = fr.width / 2, sy = fr.height - 52;
    var len = Math.hypot(tx - sx, ty - sy), ang = Math.atan2(tx - sx, sy - ty) * 180 / Math.PI;
    var l = el("div", "laser"); l.style.height = len + "px"; l.style.transform = "rotate(" + ang + "deg)"; field.appendChild(l);
    setTimeout(function () { l.remove(); }, 200);
    S.laser();
    setTimeout(function () {
      b.classList.add("dead"); S.boom(.6); if (navigator.vibrate) navigator.vibrate(30);
      var bm = el("div", "boom"); bm.style.left = tx + "px"; bm.style.top = ty + "px"; field.appendChild(bm); setTimeout(function () { bm.remove(); }, 520);
      left--; $("#rockCount").textContent = left ? "Astéroïdes restants : " + left : "Route dégagée.";
      if (!left) cleared();
    }, 120);
  }
  async function cleared() {
    var ship = $(".ship", field); await wait(500);
    ship.style.transition = "transform 1s cubic-bezier(.6,0,.4,1)"; ship.style.transform = "translateY(-" + (field.clientHeight + 40) + "px)";
    warp(true); jingle(); await wait(1200); warp(false); next();
  }

  /* vidéo */
  var vidDone = false;
  enter.video = function () {
    if (vidDone) return; vidDone = true;
    var slot = $("#videoSlot"), v = el("video"); v.controls = true; v.setAttribute("playsinline", ""); v.preload = "metadata"; v.src = C.video.fichier;
    if (C.video.affiche) v.poster = C.video.affiche;
    v.addEventListener("loadedmetadata", function () { if (v.videoHeight > v.videoWidth) slot.classList.add("portrait"); });
    v.addEventListener("error", function () { slot.innerHTML = ""; slot.appendChild(el("div", "empty", "Transmission bientôt disponible…")); });
    slot.appendChild(v);
  };

  /* 4 · le coffre à cadrans */
  var SYMBOLS = [
    '<svg viewBox="0 0 48 48" style="color:#e9f1ff"><path fill="currentColor" d="M24 6l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z"/></svg>',
    '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="10" fill="#6c8cff"/><ellipse cx="24" cy="24" rx="20" ry="6" fill="none" stroke="#f2c14e" stroke-width="3" transform="rotate(-20 24 24)"/></svg>',
    '<svg viewBox="0 0 48 48"><circle cx="32" cy="16" r="7" fill="#9fe7ff"/><path d="M27 21 L6 42 M30 23 L14 42 M25 18 L6 34" stroke="#9fe7ff" stroke-width="3" stroke-linecap="round" opacity=".6"/></svg>',
    '<svg viewBox="0 0 48 48" style="color:#e9f1ff">' + SKULL + "</svg>"
  ];
  var SKULL_I = 3, state = [0, 1, 2];
  function renderDials() {
    var box = $("#dials"); box.innerHTML = ""; box.classList.remove("done");
    state.forEach(function (v, i) {
      var b = el("button", "dial"); b.type = "button"; b.setAttribute("aria-label", "Cadran " + (i + 1));
      b.innerHTML = SYMBOLS[v]; b.addEventListener("click", function () { turn(i, b); }); box.appendChild(b);
    });
  }
  function turn(i, b) {
    state[i] = (state[i] + 1) % SYMBOLS.length; b.innerHTML = SYMBOLS[state[i]];
    b.classList.remove("turn"); void b.offsetWidth; b.classList.add("turn");
    b.classList.toggle("ok", state[i] === SKULL_I);
    S.dial(); if (state[i] === SKULL_I) S.ding();
    if (state.every(function (v) { return v === SKULL_I; })) unlocked();
  }
  async function unlocked() {
    $("#dials").classList.add("done"); $("#lockHint").textContent = "Verrou ouvert.";
    await wait(400); S.unlockSnd(); $(".chest-wrap").classList.add("open"); if (navigator.vibrate) navigator.vibrate([40, 40, 120]);
    await wait(1500); next();
  }
  enter.lock = function () {
    $(".chest-wrap").classList.remove("open"); $("#lockHint").textContent = "Touche chaque cadran pour le faire tourner";
    state = [0, 1, 2].sort(function () { return Math.random() - .5; }); renderDials();
  };

  /* 5 · révélation */
  enter.reveal = function () {
    var box = $("#books"), cov = (C.cadeau && C.cadeau.couverture) || ["L'INTÉGRALE"];
    box.innerHTML = ""; var t = el("div", "tome");
    t.innerHTML = '<svg viewBox="0 0 48 48" style="color:#f2c14e">' + SKULL + "</svg>";
    t.appendChild(el("b", "", cov[0] || "")); if (cov[1]) t.appendChild(el("span", "", cov[1]));
    box.appendChild(t); lancerMusique(); jingle();
  };

  /* 6 · fin */
  $("#replay").addEventListener("click", function () { S.click(); if (mus) { mus.pause(); mus.currentTime = 0; } go("signal"); });
})();
