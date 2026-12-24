/* LE COFFRE À ÉNIGMES DE PAPI · logique du parcours */
(function () {
  "use strict";
  var C = window.CFG || {}, S = window.Snd || {};
  ["unlock", "set", "click", "right", "wrong", "unlock1", "open"].forEach(function (k) { if (!S[k]) S[k] = function () {}; });
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function get(p) { return p.split(".").reduce(function (o, k) { return o && o[k] != null ? o[k] : undefined; }, C); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? Math.min(ms, 150) : ms); }); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  $$("[data-cfg]").forEach(function (e) { var v = get(e.getAttribute("data-cfg")); if (typeof v === "string") e.textContent = v; });
  (C.message || []).forEach(function (p) { $("#letter").appendChild(el("p", "", p)); });

  var Q = C.enigmes || [];
  var hasVideo = !!(C.video && C.video.fichier);
  var ORDER = ["home"].concat(hasVideo ? ["video"] : []).concat(["quiz", "chest", "fin"]);
  var current = "home", prog = $("#progress"), enter = {};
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

  var sb = $("#soundToggle"), son = C.sonActiveParDefaut !== false;
  try { var sv = localStorage.getItem("papi-son"); if (sv !== null) son = sv === "1"; } catch (e) {}
  function setSon(v) { son = v; S.set(v); if (mus) mus.muted = !v; sb.setAttribute("aria-pressed", v ? "true" : "false"); try { localStorage.setItem("papi-son", v ? "1" : "0"); } catch (e) {} }
  setSon(son);
  sb.addEventListener("click", function () { S.unlock(); setSon(!son); S.click(); });
  ["pointerdown", "keydown"].forEach(function (ev) { addEventListener(ev, function () { S.unlock(); }, { once: true }); });

  /* confettis dorés */
  var cv = $("#fx"), cx = cv.getContext("2d"), bits = [], running = false;
  function size() { var d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  size(); addEventListener("resize", size);
  function burst(n) {
    if (reduce) return; var cols = ["#e8c66a", "#f6efdc", "#5fc27e", "#a8822e"];
    for (var i = 0; i < n; i++) bits.push({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .4, vx: (Math.random() - .5) * 11, vy: -4 - Math.random() * 9, s: 5 + Math.random() * 7, r: Math.random() * 6, c: cols[i % cols.length] });
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = bits.length - 1; i >= 0; i--) { var b = bits[i]; b.vy += .25; b.x += b.vx; b.y += b.vy; b.r += .1; if (b.y > innerHeight + 20) { bits.splice(i, 1); continue; }
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.fillStyle = b.c; cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); cx.restore(); }
    if (bits.length) requestAnimationFrame(tick); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* cadenas */
  var LOCK = '<svg viewBox="0 0 58 72"><path class="shackle" d="M15 34 V20 a14 14 0 0 1 28 0 V34"/><rect class="body" x="5" y="32" width="48" height="38" rx="7"/><circle cx="29" cy="48" r="5" fill="#6d5418"/><rect x="27" y="50" width="4" height="10" rx="2" fill="#6d5418"/></svg>';
  function drawLocks(box, opened) {
    box.innerHTML = ""; for (var i = 0; i < Math.max(1, Q.length); i++) { var l = el("div", "lock" + (i < opened ? " open" : "")); l.innerHTML = LOCK; box.appendChild(l); }
  }
  drawLocks($("#locksHome"), 0);

  $("#startBtn").addEventListener("click", function () { lancerMusique(); S.click(); next(); });

  /* vidéo */
  var vidDone = false;
  enter.video = function () {
    if (vidDone) return; vidDone = true;
    var slot = $("#videoSlot"), v = el("video"); v.controls = true; v.setAttribute("playsinline", ""); v.preload = "metadata"; v.src = C.video.fichier;
    if (C.video.affiche) v.poster = C.video.affiche;
    v.addEventListener("loadedmetadata", function () { if (v.videoHeight > v.videoWidth) slot.classList.add("portrait"); });
    v.addEventListener("error", function () { slot.innerHTML = ""; slot.appendChild(el("div", "empty", "La vidéo arrive bientôt…")); });
    slot.appendChild(v);
  };

  /* énigmes */
  var qi = 0, locked = false;
  function showQ() {
    var q = Q[qi]; locked = false;
    $("#qNum").textContent = "Énigme " + (qi + 1) + " sur " + Q.length;
    $("#t-quiz").textContent = q.question; $("#feedback").textContent = "";
    var box = $("#answers"); box.innerHTML = "";
    q.reponses.forEach(function (r, i) {
      var b = el("button", "answer", r); b.type = "button";
      b.addEventListener("click", function () { answer(b, i + 1); }); box.appendChild(b);
    });
  }
  async function answer(b, n) {
    if (locked) return; var q = Q[qi];
    if (n !== +q.bonne) { b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad"); S.wrong(); $("#feedback").textContent = "Pas tout à fait… " + (q.indice || "Essaie encore !"); return; }
    locked = true; b.classList.add("good"); S.right(); $("#feedback").textContent = "Exactement !";
    await wait(700);
    var lock = $$("#locks .lock")[qi]; if (lock) lock.classList.add("open"); S.unlock1(); if (navigator.vibrate) navigator.vibrate(40);
    await wait(1100);
    qi++; if (qi < Q.length) showQ(); else next();
  }
  enter.quiz = function () { qi = 0; drawLocks($("#locks"), 0); if (Q.length) showQ(); else next(); };

  /* coffre */
  enter.chest = async function () {
    var books = $("#books"), names = (C.cadeau && C.cadeau.livres) || ["Casse-tête"], cols = ["#7a2a2a", "#1f4f7a"];
    books.innerHTML = "";
    names.forEach(function (n, i) {
      var b = el("div", "pbook"); b.style.background = cols[i % 2];
      if (i % 2) { b.appendChild(el("div", "grid")); } else { b.appendChild(el("i", "", "?")); }
      b.appendChild(el("b", "", n)); books.appendChild(b);
    });
    $("#chest").classList.remove("open"); $("#reveal").classList.remove("shown"); $("#chestNext").classList.remove("shown");
    await wait(900); S.open(); $("#chest").classList.add("open"); if (navigator.vibrate) navigator.vibrate([40, 40, 100]);
    await wait(1400); burst(90); $("#reveal").classList.add("shown");
    await wait(700); $("#chestNext").classList.add("shown");
  };

  $("#replay").addEventListener("click", function () { S.click(); if (mus) { mus.pause(); mus.currentTime = 0; } go("home"); });
})();
