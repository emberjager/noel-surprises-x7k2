/* L'HEURE DU THÉ DE MAMI · logique du parcours */
(function () {
  "use strict";
  var C = window.CFG || {}, S = window.Snd || {};
  ["unlock", "set", "click", "clink", "pour", "plop", "tick", "ready", "sparkle"].forEach(function (k) { if (!S[k]) S[k] = function () {}; });
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function get(p) { return p.split(".").reduce(function (o, k) { return o && o[k] != null ? o[k] : undefined; }, C); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? Math.min(ms, 150) : ms); }); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  $$("[data-cfg]").forEach(function (e) { var v = get(e.getAttribute("data-cfg")); if (typeof v === "string") e.textContent = v; });
  (C.message || []).forEach(function (p) { $("#letter").appendChild(el("p", "", p)); });

  var hasVideo = !!(C.video && C.video.fichier);
  var ORDER = ["tea"].concat(hasVideo ? ["video"] : []).concat(["gift", "fin"]);
  var current = "tea", prog = $("#progress"), enter = {};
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
  try { var sv = localStorage.getItem("mami-son"); if (sv !== null) son = sv === "1"; } catch (e) {}
  function setSon(v) { son = v; S.set(v); if (mus) mus.muted = !v; sb.setAttribute("aria-pressed", v ? "true" : "false"); try { localStorage.setItem("mami-son", v ? "1" : "0"); } catch (e) {} }
  setSon(son);
  sb.addEventListener("click", function () { S.unlock(); setSon(!son); S.click(); });
  ["pointerdown", "keydown"].forEach(function (ev) { addEventListener(ev, function () { S.unlock(); }, { once: true }); });

  /* pétales */
  var cv = $("#fx"), cx = cv.getContext("2d"), bits = [], running = false;
  function size() { var d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  size(); addEventListener("resize", size);
  function petals(n) {
    if (reduce) return; var cols = ["#c96f5b", "#e8a598", "#8aa38b", "#f3d9a4", "#ffffff"];
    for (var i = 0; i < n; i++) bits.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .5, vy: 1 + Math.random() * 1.6, w: Math.random() * 6.28, s: 6 + Math.random() * 6, c: cols[i % cols.length] });
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = bits.length - 1; i >= 0; i--) { var b = bits[i]; b.w += .04; b.y += b.vy; b.x += Math.sin(b.w) * 1.2; if (b.y > innerHeight + 20) { bits.splice(i, 1); continue; }
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.w); cx.fillStyle = b.c; cx.beginPath(); cx.ellipse(0, 0, b.s, b.s / 2.2, 0, 0, 6.28); cx.fill(); cx.restore(); }
    if (bits.length) requestAnimationFrame(tick); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* la préparation du thé, étape par étape */
  var scene = $("#scene"), action = $("#action"), msg = $("#msg"), choices = $("#choices"), timer = $("#timer"), step = 0, busy = false;
  var INF = Math.max(3, +(C.infusion || 12));
  scene.style.setProperty("--inf", INF + "s");
  function setAction(label) { if (label) { action.textContent = label; action.classList.remove("hidden"); action.disabled = false; } else action.classList.add("hidden"); }
  function reset() {
    step = 0; busy = false; scene.setAttribute("class", "scene"); choices.innerHTML = ""; timer.classList.add("hidden");
    msg.textContent = ""; $("#kicker").textContent = "Psst…"; setAction("Préparer le thé");
  }
  function showChoices() {
    msg.textContent = "Quel thé te ferait plaisir ?"; setAction(null);
    (C.thes || []).forEach(function (t) {
      var b = el("button", "choice"); b.type = "button";
      var dot = el("i"); dot.style.background = t.couleur; b.appendChild(dot); b.appendChild(document.createTextNode(t.nom));
      b.addEventListener("click", function () {
        $$(".choice", choices).forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on");
        $("#liquid").style.fill = t.couleur; S.clink();
        setTimeout(function () { choices.innerHTML = ""; step = 2; $("#kicker").textContent = t.nom + ", excellent choix."; msg.textContent = "Maintenant, l'eau chaude."; scene.classList.add("show-kettle"); setAction("Verser l'eau chaude"); }, 500);
      });
      choices.appendChild(b);
    });
  }
  action.addEventListener("click", async function () {
    if (busy) return;
    if (step === 0) { lancerMusique(); S.click(); step = 1; showChoices(); return; }
    if (step === 2) {
      busy = true; action.disabled = true; msg.textContent = "Doucement…";
      scene.classList.add("pouring"); S.pour(3.2); await wait(400); scene.classList.add("filled");
      await wait(3000); scene.classList.remove("pouring", "show-kettle"); scene.classList.add("hot");
      msg.textContent = "Il ne manque plus que le sachet."; step = 3; busy = false; setAction("Plonger le sachet"); return;
    }
    if (step === 3) {
      busy = true; setAction(null); scene.classList.add("bagged"); await wait(600); S.plop();
      scene.classList.add("brewing"); msg.textContent = "Laisse infuser… La patience, c'est le secret d'un bon thé.";
      timer.classList.remove("hidden"); var fg = $("#tfg"), num = $("#tnum");
      for (var s = INF; s > 0; s--) { num.textContent = s; fg.style.strokeDashoffset = String(214 * (1 - s / INF)); S.tick(); await wait(1000); }
      fg.style.strokeDashoffset = "214"; num.textContent = "✓"; S.ready();
      msg.textContent = "C'est prêt !"; $("#kicker").textContent = "Une bonne tasse bien chaude";
      step = 4; busy = false; setAction("Savourer");
      return;
    }
    if (step === 4) { S.clink(); next(); }
  });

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

  /* coffret */
  var SCOLS = ["#7a3b1c", "#9aa64a", "#c4566a", "#d9a441", "#5d7a5e", "#a06cb0", "#c96f5b", "#3d5a80"];
  enter.gift = function () {
    var box = $("#sachets"); box.innerHTML = "";
    SCOLS.forEach(function (c, i) { var s = el("span"); s.style.setProperty("--c", c); s.style.transitionDelay = (.6 + i * .06) + "s"; box.appendChild(s); });
    $("#giftbox").classList.remove("open"); $("#reveal").classList.remove("shown"); $("#giftNext").classList.remove("shown"); $("#openGift").classList.remove("hidden");
  };
  $("#openGift").addEventListener("click", async function () {
    this.classList.add("hidden"); S.sparkle(); $("#giftbox").classList.add("open");
    if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
    await wait(900); petals(70); $("#reveal").classList.add("shown");
    await wait(700); $("#giftNext").classList.add("shown");
  });

  $("#replay").addEventListener("click", function () { S.click(); if (mus) { mus.pause(); mus.currentTime = 0; } reset(); go("tea"); });
  reset();
})();
