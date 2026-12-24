/* LE CARNET DE DIANE · logique du parcours */
(function () {
  "use strict";
  var C = window.CFG || {}, S = window.Snd || {};
  ["unlock", "set", "click", "flip", "scratch", "clack", "tear", "beep", "levelUp", "achievement", "riff", "pan"].forEach(function (k) { if (!S[k]) S[k] = function () { return 0; }; });
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function get(p) { return p.split(".").reduce(function (o, k) { return o && o[k] != null ? o[k] : undefined; }, C); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? Math.min(ms, 120) : ms); }); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  /* config → page */
  $$("[data-cfg]").forEach(function (e) { var v = get(e.getAttribute("data-cfg")); if (typeof v === "string") e.textContent = v; });
  if (C.gamer && C.gamer.marque) $("#brand").textContent = C.gamer.marque;
  (C.message || []).forEach(function (p) { $("#letter").appendChild(el("p", "", p)); });

  /* étapes */
  var hasVideo = !!(C.video && C.video.fichier);
  var ORDER = ["cover", "sketch"].concat(hasVideo ? ["video"] : []).concat(["start", "loot", "gamer", "fin"]);
  var current = "cover", prog = $("#progress"), enter = {};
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

  /* musiques : un seul lecteur (débloqué au premier toucher), un morceau par ambiance, en boucle */
  var M = C.musiques || {}, mus = new Audio(), pretes = {}, minuteur = 0, reprise = 0;
  mus.loop = true; mus.preload = "auto"; mus.volume = .75;
  function jouer() {
    if (!mus.src || !mus.paused) return;
    var p = mus.play();
    // refusé par le téléphone : nouvel essai au prochain toucher
    if (p && p.catch) p.catch(function (e) { if (e && e.name === "NotAllowedError") addEventListener("click", jouer, { once: true }); });
  }
  function couper() { clearTimeout(minuteur); clearTimeout(reprise); reprise = 0; mus.pause(); }
  function musique(nom, delai) {
    couper(); if (!M[nom]) return;
    function lancer() { mus.src = pretes[nom] || M[nom]; jouer(); }
    if (delai) minuteur = setTimeout(lancer, delai); else lancer();
  }
  // met la musique en pause le temps du test gauche / droite
  function pauseCourte(ms) {
    if (mus.paused && !reprise) return;
    mus.pause(); clearTimeout(reprise);
    reprise = setTimeout(function () { reprise = 0; jouer(); }, ms);
  }
  // télécharge le second morceau pendant la partie dessin, pour un départ immédiat
  function precharger(nom) {
    if (!M[nom] || pretes[nom] || !window.fetch) return;
    fetch(M[nom]).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { pretes[nom] = URL.createObjectURL(b); }).catch(function () {});
  }

  /* son */
  var sb = $("#soundToggle"), son = C.sonActiveParDefaut !== false;
  try { var sv = localStorage.getItem("diane-son"); if (sv !== null) son = sv === "1"; } catch (e) {}
  function setSon(v) { son = v; S.set(v); mus.muted = !v; sb.setAttribute("aria-pressed", v ? "true" : "false"); try { localStorage.setItem("diane-son", v ? "1" : "0"); } catch (e) {} }
  setSon(son);
  sb.addEventListener("click", function () { S.unlock(); setSon(!son); S.click(); });
  ["pointerdown", "keydown"].forEach(function (ev) { addEventListener(ev, function () { S.unlock(); }, { once: true }); });

  /* confettis pixel */
  var cv = $("#fx"), cx = cv.getContext("2d"), bits = [], running = false;
  function size() { var d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  size(); addEventListener("resize", size);
  function burst(n, cols) {
    if (reduce) return; cols = cols || ["#19f0ff", "#ff2bd6", "#a6ff3b", "#ffffff"];
    for (var i = 0; i < n; i++) bits.push({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .3, vx: (Math.random() - .5) * 13, vy: -3 - Math.random() * 10, s: 4 + Math.floor(Math.random() * 3) * 3, c: cols[i % cols.length] });
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = bits.length - 1; i >= 0; i--) {
      var b = bits[i]; b.vy += .28; b.vx *= .985; b.x += b.vx; b.y += b.vy;
      if (b.y > innerHeight + 20) { bits.splice(i, 1); continue; }
      cx.fillStyle = b.c; cx.fillRect(Math.round(b.x / 3) * 3, Math.round(b.y / 3) * 3, b.s, b.s);
    }
    if (bits.length) requestAnimationFrame(tick); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* 0 · couverture */
  var book = $("#book"), openBtn = $("#openBook");
  openBtn.addEventListener("click", async function () {
    if (openBtn.disabled) return; openBtn.disabled = true; openBtn.style.visibility = "hidden";
    musique("dessin"); precharger("casque");
    S.flip(); book.classList.add("open"); await wait(1000); book.classList.add("zoom"); await wait(450); next();
  });

  /* pantin articulé */
  var doll = $("#doll");
  function g(id, ox, oy, inner) { return '<g id="' + id + '" style="transform-box:view-box;transform-origin:' + ox + 'px ' + oy + 'px">' + inner + "</g>"; }
  function seg(x, y, w, h) { return '<rect class="seg" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + w / 2 + '"/>'; }
  function jt(x, y, r) { return '<circle class="jt" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  function leg(id, x) { return g(id, x, 166, seg(x - 7, 166, 14, 56) + g(id + "s", x, 225, seg(x - 6, 227, 12, 52) + '<ellipse class="seg" cx="' + x + '" cy="283" rx="12" ry="5"/>') + jt(x, 225, 6)); }
  function arm(id, x) { return g(id, x, 80, seg(x - 6, 82, 12, 46) + g(id + "f", x, 131, seg(x - 5, 133, 10, 42) + '<ellipse class="seg" cx="' + x + '" cy="183" rx="6.5" ry="9"/>') + jt(x, 131, 5.5) + jt(x, 80, 7)); }
  doll.innerHTML = '<defs><pattern id="hatch2" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="#dcbc93"/><line x1="0" y1="0" x2="0" y2="6" stroke="#b48a5c" stroke-width="1.6"/></pattern></defs>' +
    leg("ll", 88) + leg("rl", 112) +
    '<ellipse class="seg" cx="100" cy="160" rx="22" ry="14"/>' + jt(100, 140, 7) + '<ellipse class="seg" cx="100" cy="106" rx="25" ry="32"/>' +
    '<rect class="seg" x="95" y="62" width="10" height="14" rx="4"/>' + g("hd", 100, 68, '<ellipse class="seg" cx="100" cy="44" rx="16" ry="21"/>') +
    arm("la", 74) + arm("ra", 126);
  var POSES = [
    { n: "", la: 12, laf: 6, ra: -12, raf: -6, ll: 3, lls: 0, rl: -3, rls: 0, hd: 0 },
    { n: "« Victoire ! »", la: 150, laf: 20, ra: -150, raf: -20, ll: 14, lls: -8, rl: -14, rls: 8, hd: -6 },
    { n: "« En pleine course »", la: -40, laf: 70, ra: 50, raf: 80, ll: -32, lls: 48, rl: 28, rls: 18, hd: -6 },
    { n: "« Le penseur »", la: 28, laf: 150, ra: -16, raf: -12, ll: 6, lls: 0, rl: -6, rls: 0, hd: 14 },
    { n: "« Ça danse »", la: 125, laf: -50, ra: -35, raf: 95, ll: 22, lls: -35, rl: -4, rls: 0, hd: 9 }
  ];
  var pose = 0;
  function applyPose(i) {
    var p = POSES[i]; ["la", "laf", "ra", "raf", "ll", "lls", "rl", "rls", "hd"].forEach(function (k) { var e = doll.querySelector("#" + k); if (e) e.style.transform = "rotate(" + p[k] + "deg)"; });
    $("#poseName").textContent = p.n;
  }
  applyPose(0);
  $("#dollBtn").addEventListener("click", function () { pose = (pose % (POSES.length - 1)) + 1; applyPose(pose); S.clack(); setTimeout(S.clack, 90); });

  /* 1 · croquis */
  $$("#drawHand .line").forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });
  var zone = $("#zone"), sc = $("#scratch"), scx = sc.getContext("2d"), scratched = false, scDown = false, moves = 0, last = null;
  function paintScratch() {
    var r = zone.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = r.width + 12, h = r.height + 12;
    sc.width = Math.round(w * d); sc.height = Math.round(h * d); scx.setTransform(d, 0, 0, d, 0, 0);
    scx.globalCompositeOperation = "source-over";
    var gr = scx.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#4b4945"); gr.addColorStop(1, "#2f2d2a");
    scx.fillStyle = gr; scx.fillRect(0, 0, w, h);
    scx.strokeStyle = "rgba(255,255,255,.07)"; scx.lineWidth = 2;
    for (var i = -h; i < w; i += 7) { scx.beginPath(); scx.moveTo(i, h); scx.lineTo(i + h * .7, 0); scx.stroke(); }
    scx.fillStyle = "rgba(247,242,231,.55)"; scx.font = "700 46px Caveat, cursive"; scx.textAlign = "center";
    [[.25, .35], [.72, .3], [.5, .7], [.2, .8], [.82, .78]].forEach(function (p, i) { scx.save(); scx.translate(w * p[0], h * p[1]); scx.rotate((i - 2) * .2); scx.fillText("?", 0, 0); scx.restore(); });
  }
  function scratchAt(x, y) {
    scx.globalCompositeOperation = "destination-out"; scx.strokeStyle = "#000"; scx.lineCap = "round"; scx.lineWidth = 46;
    scx.beginPath(); scx.moveTo(last ? last.x : x, last ? last.y : y); scx.lineTo(x, y); scx.stroke();
    last = { x: x, y: y };
    if (++moves % 8 === 0) { S.scratch(.25); check(); }
  }
  function check() {
    var data = scx.getImageData(0, 0, sc.width, sc.height).data, clear = 0, n = 0;
    for (var i = 3; i < data.length; i += 4 * 37) { n++; if (data[i] < 40) clear++; }
    if (clear / n > .5) reveal1();
  }
  function pos(e) { var r = sc.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  sc.addEventListener("pointerdown", function (e) { if (scratched) return; scDown = true; last = null; sc.setPointerCapture && sc.setPointerCapture(e.pointerId); var p = pos(e); scratchAt(p.x, p.y); });
  sc.addEventListener("pointermove", function (e) { if (!scDown || scratched) return; var p = pos(e); scratchAt(p.x, p.y); });
  ["pointerup", "pointercancel"].forEach(function (ev) { sc.addEventListener(ev, function () { scDown = false; last = null; }); });
  async function reveal1() {
    if (scratched) return; scratched = true;
    sc.classList.add("done"); $("#scratchHint").classList.add("gone"); zone.classList.add("revealed");
    S.beep(); burst(40, ["#34322f", "#d9b88f", "#9c7448", "#2c4a8a"]);
    await wait(500); pose = 1; applyPose(1); S.clack(); setTimeout(S.clack, 90);
    await wait(500); $("#giftNote").classList.add("shown"); $("#tip").classList.add("shown");
    await wait(600); $("#tearBtn").classList.add("shown");
  }
  enter.sketch = async function () {
    scratched = false; moves = 0; sc.classList.remove("done"); zone.classList.remove("revealed"); $("#scratchHint").classList.remove("gone");
    $("#drawHand").classList.add("drawn"); $("#drawDoll").classList.add("drawn");
    requestAnimationFrame(paintScratch);
    var m = $("#mot1"), t = (C.croquis && C.croquis.mot1) || "";
    m.textContent = ""; await wait(400);
    for (var i = 1; i <= t.length; i++) { m.textContent = t.slice(0, i); await wait(t[i - 1] === "…" ? 260 : 40); }
  };
  addEventListener("resize", function () { if (current === "sketch" && !scratched) paintScratch(); });

  /* déchirure */
  var tear = $("#tear");
  $("#tearBtn").addEventListener("click", async function () {
    var b = this; if (b.disabled) return; b.disabled = true;
    tear.classList.remove("go"); tear.classList.add("on");
    document.body.className = "mode-neon"; couper();
    next();
    await wait(80); S.tear(); tear.classList.add("go");
    await wait(1050); tear.classList.remove("on", "go"); b.disabled = false;
  });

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

  /* 3 · press start */
  $("#startBtn").addEventListener("click", function () { S.beep(); burst(30); setTimeout(next, 400); });

  /* 4 · coffre à casser */
  var HITS = 8, hits = 0, crate = $("#crate");
  enter.loot = function () { hits = 0; $("#hpFill").style.width = "100%"; crate.classList.remove("boom"); crate.disabled = false; $("#crack").style.strokeDashoffset = "200"; $("#lootHint").textContent = "Tape sur le coffre !"; };
  crate.addEventListener("click", function (e) {
    if (crate.disabled) return; hits++;
    crate.classList.remove("hit"); void crate.offsetWidth; crate.classList.add("hit");
    S.clack(); S.beep(); if (navigator.vibrate) navigator.vibrate(25);
    $("#hpFill").style.width = Math.max(0, 100 - hits / HITS * 100) + "%";
    $("#crack").style.strokeDashoffset = String(200 - hits / HITS * 200);
    $("#lootHint").textContent = hits < HITS / 2 ? "Encore !" : hits < HITS ? "Il est presque cassé !" : "";
    if (hits >= HITS) {
      crate.disabled = true; crate.classList.add("boom"); S.levelUp(); burst(120);
      if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
      setTimeout(next, 750);
    }
  });

  /* 4 · casque */
  var hs = $(".headset"), toast = $("#toast"), eqT = null;
  $$(".hs", hs).forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });
  enter.gamer = async function () {
    hs.classList.remove("lit", "glow"); $("#xpFill").style.width = "0"; musique("casque", 1600); toast.classList.remove("on");
    await wait(200); hs.classList.add("lit");
    await wait(1400); hs.classList.add("glow");
    var dur = M.casque ? 3 : S.riff(); runEq(dur || 3);
    await wait(300); toast.classList.add("on"); if (!M.casque) S.achievement(); burst(50); $("#xpFill").style.width = "100%";
    if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
    await wait(3600); toast.classList.remove("on");
  };
  function runEq(sec) {
    var bars = $$(".eq i"), end = Date.now() + sec * 1000; clearInterval(eqT);
    eqT = setInterval(function () {
      var live = Date.now() < end || (current === "gamer" && !!M.casque && !mus.paused);
      bars.forEach(function (b, i) { b.style.height = (live ? 15 + Math.random() * 85 * (1 - Math.abs(i - 5.5) / 9) : 20) + "%"; });
      if (!live) clearInterval(eqT);
    }, 90);
  }
  $$("[data-pan]").forEach(function (b) { b.addEventListener("click", function () { var side = +b.getAttribute("data-pan"); pauseCourte(900); S.pan(side); runEq(.5); }); });

  /* 5 · fin */
  enter.fin = function () { burst(70); };
  $("#replay").addEventListener("click", function () {
    S.click(); couper(); document.body.className = "mode-paper";
    book.classList.remove("open", "zoom"); openBtn.disabled = false; openBtn.style.visibility = "";
    $$(".drawn").forEach(function (e) { e.classList.remove("drawn"); });
    $$(".later.shown").forEach(function (e) { e.classList.remove("shown"); });
    $("#tearBtn").disabled = false; pose = 0; applyPose(0); go("cover");
  });
})();
