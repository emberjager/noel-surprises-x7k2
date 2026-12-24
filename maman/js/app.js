/* L'ATELIER DE MAMAN · logique du parcours */
(function () {
  "use strict";
  var C = window.CFG || {}, S = window.Snd || {};
  ["unlock", "set", "click", "whoosh", "thump", "scratchStart", "fanfare", "chime"].forEach(function (k) { if (!S[k]) S[k] = function () {}; });
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function get(p) { return p.split(".").reduce(function (o, k) { return o && o[k] != null ? o[k] : undefined; }, C); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? Math.min(ms, 120) : ms); }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ---------- config → page ---------- */
  $$("[data-cfg]").forEach(function (e) { var v = get(e.getAttribute("data-cfg")); if (typeof v === "string") e.textContent = v; });
  $("#shirtPrint").textContent = (C.cadeau2 && C.cadeau2.texteTshirt) || "C'EST PAS FAUX";
  (C.message || []).forEach(function (p) { $("#letter").appendChild(el("p", "", p)); });

  /* ---------- étapes ---------- */
  var hasVideo = !!(C.video && C.video.fichier);
  var ORDER = ["colis", "intro"].concat(hasVideo ? ["video"] : []).concat(["outils", "quiz", "tshirt", "fin"]);
  var current = "colis";
  var prog = $("#progress");
  ORDER.forEach(function () { prog.appendChild(el("li")); });
  function paint() { var i = ORDER.indexOf(current); $$("li", prog).forEach(function (li, j) { li.className = j < i ? "done" : j === i ? "now" : ""; }); }
  paint();

  function go(id) {
    $("#s-" + current).classList.remove("is-active");
    current = id;
    var s = $("#s-" + id); s.classList.add("is-active");
    paint(); window.scrollTo(0, 0);
    var h = s.querySelector("h1,h2"); if (h) { h.tabIndex = -1; h.style.outline = "none"; h.focus({ preventScroll: true }); }
    enter[id] && enter[id]();
  }
  function next() { var i = ORDER.indexOf(current); if (i < ORDER.length - 1) go(ORDER[i + 1]); }
  $$("[data-next]").forEach(function (b) { b.addEventListener("click", function () { S.click(); next(); }); });

  /* ---------- musique : continue de page en page, en boucle ---------- */
  var mus = null, M = C.musique || {};
  if (M.fichier) { mus = new Audio(M.fichier); mus.preload = "auto"; mus.loop = true; mus.volume = .75; }
  function lancerMusique() {
    if (!mus || !mus.paused) return;
    var p = mus.play();
    // refusé par le téléphone : nouvel essai au prochain toucher
    if (p && p.catch) p.catch(function (e) { if (e && e.name === "NotAllowedError") addEventListener("click", lancerMusique, { once: true }); });
  }

  /* ---------- son ---------- */
  var sb = $("#soundToggle"), son = C.sonActiveParDefaut !== false;
  try { var sv = localStorage.getItem("maman-son"); if (sv !== null) son = sv === "1"; } catch (e) {}
  function setSon(v) { son = v; S.set(v); if (mus) mus.muted = !v; sb.setAttribute("aria-pressed", v ? "true" : "false"); try { localStorage.setItem("maman-son", v ? "1" : "0"); } catch (e) {} }
  setSon(son);
  sb.addEventListener("click", function () { S.unlock(); setSon(!son); S.click(); });
  ["pointerdown", "keydown"].forEach(function (ev) { addEventListener(ev, function () { S.unlock(); }, { once: true }); });

  /* ---------- confettis de chutes de cuir ---------- */
  var cv = $("#fx"), cx = cv.getContext("2d"), bits = [], running = false;
  function size() { var d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  size(); addEventListener("resize", size);
  var COLS = ["#8a5530", "#b98249", "#5b351c", "#d1a54d", "#f1e4c8", "#6b3f22"];
  function burst(n) {
    if (reduce) return;
    for (var i = 0; i < n; i++) bits.push({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .35, vx: (Math.random() - .5) * 12, vy: -4 - Math.random() * 9,
      w: 6 + Math.random() * 12, h: 4 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: COLS[i % COLS.length], life: 0 });
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = bits.length - 1; i >= 0; i--) {
      var b = bits[i]; b.life++; b.vy += .25; b.vx *= .99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
      if (b.y > innerHeight + 30) { bits.splice(i, 1); continue; }
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.scale(1, Math.cos(b.life * .15 + b.r));
      cx.fillStyle = b.c; cx.beginPath(); cx.moveTo(-b.w / 2, -b.h / 2); cx.lineTo(b.w / 2, -b.h / 3); cx.lineTo(b.w / 2.4, b.h / 2); cx.lineTo(-b.w / 2.2, b.h / 2.5); cx.closePath(); cx.fill();
      cx.restore();
    }
    if (bits.length) requestAnimationFrame(tick); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* ---------- 0 · le colis ---------- */
  var parcel = $("#parcel"), untie = $("#untie");
  untie.addEventListener("click", async function () {
    if (untie.disabled) return; untie.disabled = true;
    if (M.depart !== "epreuve") lancerMusique();
    S.whoosh(); parcel.classList.add("open");
    if (navigator.vibrate) navigator.vibrate(30);
    await wait(1100); S.thump(.6);
    parcel.classList.add("leave");
    await wait(650);
    next();
  });

  /* ---------- 1 · petits mots ---------- */
  var enter = {};
  enter.intro = async function () {
    var box = $("#notes"), btn = $("#introNext"); box.innerHTML = ""; btn.classList.remove("shown");
    var lines = C.intro || [];
    var notes = lines.map(function (t) { var p = el("p", "note"); box.appendChild(p); return p; });
    var skip = false; $("#s-intro").addEventListener("pointerdown", function () { skip = true; }, { once: true });
    await wait(500);
    for (var i = 0; i < notes.length; i++) {
      var t = lines[i], p = notes[i];
      p.classList.add("typing"); S.scratchStart(Math.min(3, t.length * 0.05));
      for (var c = 1; c <= t.length; c++) {
        if (skip || reduce) { p.textContent = t; break; }
        p.textContent = t.slice(0, c);
        await wait(t[c - 1] === "…" ? 300 : 48);
      }
      p.classList.remove("typing");
      if (!skip) await wait(550);
    }
    btn.classList.add("shown");
  };
  $("#introNext").addEventListener("click", function () { S.click(); next(); });

  /* ---------- 2 · vidéo ---------- */
  var vidDone = false;
  enter.video = function () {
    if (vidDone) return; vidDone = true;
    var slot = $("#videoSlot"), v = el("video");
    v.controls = true; v.setAttribute("playsinline", ""); v.preload = "metadata"; v.src = C.video.fichier;
    if (C.video.affiche) v.poster = C.video.affiche;
    v.addEventListener("loadedmetadata", function () { if (v.videoHeight > v.videoWidth) slot.classList.add("portrait"); });
    v.addEventListener("error", function () { slot.innerHTML = ""; slot.appendChild(el("div", "empty", "La vidéo arrive bientôt…")); });
    slot.appendChild(v);
  };

  /* ---------- 3 · les outils ---------- */
  var ICONS = {
    couteau: '<path class="f" d="M28 32h8v24a4 4 0 0 1-8 0z"/><path d="M10 32a22 20 0 0 1 44 0z"/>',
    griffe: '<rect class="f" x="26" y="6" width="12" height="28" rx="3"/><path d="M17 34h30v7H17z"/><path d="M20 41v12M26 41v12M32 41v12M38 41v12M44 41v12"/>',
    maillet: '<rect class="f" x="9" y="10" width="46" height="19" rx="7"/><rect class="f" x="28" y="29" width="8" height="28" rx="3"/>',
    alene: '<path class="f" d="M23 6h18l-3 26H26z"/><path d="M32 32v26"/>',
    aiguille: '<path d="M14 54 52 16"/><circle cx="48" cy="20" r="2.6"/><path d="M48 20c10 8-14 14-6 26 4 6 12 4 12 4"/>',
    abatcarre: '<rect class="f" x="28" y="5" width="8" height="32" rx="3"/><path d="M32 37v10c0 7-9 9-12 4"/>',
    regle: '<rect x="7" y="23" width="50" height="16" rx="2"/><path d="M14 23v7M22 23v4M30 23v7M38 23v4M46 23v7"/>',
    autre: '<path d="M32 8l6 16 17 1-13 11 4 17-14-9-14 9 4-17L9 25l17-1z"/>'
  };
  enter.outils = async function () {
    var board = $("#board"), btn = $("#toolsNext"); board.innerHTML = ""; btn.classList.remove("shown");
    var list = (C.cadeau1 && C.cadeau1.outils) || [];
    list.forEach(function (t) {
      var li = el("li", "tool");
      li.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true">' + (ICONS[t.icone] || ICONS.autre) + "</svg>";
      li.appendChild(el("b", "", t.nom || "")); li.appendChild(el("span", "", t.texte || ""));
      board.appendChild(li);
    });
    await wait(500);
    var tools = $$(".tool", board);
    for (var i = 0; i < tools.length; i++) { tools[i].classList.add("in"); S.thump(.55); await wait(420); }
    await wait(300); S.chime();
    btn.classList.add("shown");
  };
  $("#toolsNext").addEventListener("click", function () { S.click(); next(); });

  /* ---------- 4 · l'épreuve ---------- */
  var Q = C.quiz || [], qi = 0, seal = $("#seal"), sealTxt = $("#sealTxt");
  var VERDICTS = ["C'est pas faux.", "C'est… pas faux non plus.", "C'EST PAS FAUX !"];
  $("#qTot").textContent = Q.length;
  function showQ() {
    var q = Q[qi]; $("#qNum").textContent = qi + 1; $("#qText").textContent = q.question;
    var box = $("#answers"); box.innerHTML = ""; box.classList.remove("locked");
    q.reponses.forEach(function (r) {
      var b = el("button", "answer", r); b.type = "button";
      b.addEventListener("click", function () { answer(b); });
      box.appendChild(b);
    });
  }
  async function answer(b) {
    var box = $("#answers"); if (box.classList.contains("locked")) return;
    box.classList.add("locked"); b.classList.add("picked"); S.click();
    var last = qi === Q.length - 1;
    sealTxt.textContent = last ? VERDICTS[2] : VERDICTS[Math.min(qi, 1)];
    seal.className = "seal" + (last ? " final" : ""); void seal.offsetWidth; seal.classList.add("on");
    await wait(260); S.thump(1); if (!mus || mus.paused) S.fanfare(last);
    if (navigator.vibrate) navigator.vibrate(last ? [60, 40, 120] : 40);
    if (last) { var p = $(".scroll-paper"); p.classList.remove("shake"); void p.offsetWidth; p.classList.add("shake"); }
    await wait(last ? 2300 : 1500);
    seal.classList.remove("on"); seal.classList.add("off");
    await wait(450);
    seal.className = "seal";
    if (last) next(); else { qi++; showQ(); }
  }
  enter.quiz = function () { lancerMusique(); qi = 0; if (Q.length) showQ(); else next(); };

  /* ---------- 5 · t-shirt ---------- */
  enter.tshirt = function () {
    var s = $("#s-tshirt");
    $$(".drop,.rise", s).forEach(function (e) { e.style.animation = "none"; void e.offsetWidth; e.style.animation = ""; });
    setTimeout(function () { S.chime(); S.thump(.8); burst(110); if (navigator.vibrate) navigator.vibrate([40, 30, 80]); }, 700);
  };

  /* ---------- 6 · fin ---------- */
  enter.fin = function () { burst(40); };
  $("#replay").addEventListener("click", function () {
    S.click(); if (mus) { mus.pause(); mus.currentTime = 0; }
    parcel.classList.remove("open", "leave"); untie.disabled = false; go("colis");
  });
})();
