/* ZEN… OU PRESQUE · logique du parcours */
(function () {
  "use strict";
  var C = window.CFG || {}, S = window.Snd || {};
  ["unlock", "set", "click", "bowl", "breath", "brick", "chime", "scratch", "slurp", "oink", "bip", "boing", "fanfare"].forEach(function (k) { if (!S[k]) S[k] = function () {}; });
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function get(p) { return p.split(".").reduce(function (o, k) { return o && o[k] != null ? o[k] : undefined; }, C); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? Math.min(ms, 150) : ms); }); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  /* config → page */
  $$("[data-cfg]").forEach(function (e) { var v = get(e.getAttribute("data-cfg")); if (typeof v === "string") e.textContent = v; });
  (C.message || []).forEach(function (p) { $("#letter").appendChild(el("p", "", p)); });
  [["Cadeau n°1", "cadeau1.titre"], ["Cadeau n°2", "cadeau2.titre"], ["Cadeau n°3", "cadeau3.titre"]].forEach(function (c) {
    var d = el("div", "chip"); d.appendChild(el("b", "", c[0])); d.appendChild(el("span", "", get(c[1]) || "")); $("#recap").appendChild(d);
  });

  /* étapes */
  var hasVideo = !!(C.video && C.video.fichier);
  var ORDER = ["zen", "breathe", "bonsai"].concat(hasVideo ? ["video"] : []).concat(["pig", "censor", "fin"]);
  var current = "zen", prog = $("#progress"), enter = {};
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
  function show(sel) { $(sel).classList.add("shown"); }

  /* musiques : un seul lecteur (débloqué au premier toucher), un morceau par ambiance, en boucle */
  var M = C.musiques || {}, mus = new Audio(), pretes = {}, minuteur = 0;
  mus.loop = true; mus.preload = "auto";
  function jouer() {
    if (!mus.src || !mus.paused) return;
    var p = mus.play();
    // refusé par le téléphone : nouvel essai au prochain toucher
    if (p && p.catch) p.catch(function (e) { if (e && e.name === "NotAllowedError") addEventListener("click", jouer, { once: true }); });
  }
  function couper() { clearTimeout(minuteur); mus.pause(); }
  function musique(nom, delai) {
    couper(); if (!M[nom]) return;
    function lancer() { mus.src = pretes[nom] || M[nom]; mus.volume = nom === "zen" ? .6 : .75; jouer(); }
    if (delai) minuteur = setTimeout(lancer, delai); else lancer();
  }
  // télécharge les morceaux suivants pendant la partie zen, pour des enchaînements immédiats
  function precharger() {
    ["cochon", "porteCles"].forEach(function (nom) {
      if (!M[nom] || pretes[nom] || !window.fetch) return;
      fetch(M[nom]).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { pretes[nom] = URL.createObjectURL(b); }).catch(function () {});
    });
  }

  /* son */
  var sb = $("#soundToggle"), son = C.sonActiveParDefaut !== false;
  try { var sv = localStorage.getItem("alyssa-son"); if (sv !== null) son = sv === "1"; } catch (e) {}
  function setSon(v) { son = v; S.set(v); mus.muted = !v; sb.setAttribute("aria-pressed", v ? "true" : "false"); try { localStorage.setItem("alyssa-son", v ? "1" : "0"); } catch (e) {} }
  setSon(son);
  sb.addEventListener("click", function () { S.unlock(); setSon(!son); S.click(); });
  ["pointerdown", "keydown"].forEach(function (ev) { addEventListener(ev, function () { S.unlock(); }, { once: true }); });

  /* confettis */
  var cv = $("#fx"), cx = cv.getContext("2d"), bits = [], running = false;
  function size() { var d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  size(); addEventListener("resize", size);
  function burst(n, cols) {
    if (reduce) return; cols = cols || ["#ff3d7f", "#141414", "#3de0ff", "#ffffff", "#ff9fbf"];
    for (var i = 0; i < n; i++) bits.push({ x: innerWidth / 2 + (Math.random() - .5) * 100, y: innerHeight * .4, vx: (Math.random() - .5) * 14, vy: -4 - Math.random() * 10, s: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length], t: i % 3 });
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = bits.length - 1; i >= 0; i--) {
      var b = bits[i]; b.vy += .3; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr;
      if (b.y > innerHeight + 20) { bits.splice(i, 1); continue; }
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.fillStyle = b.c; cx.beginPath();
      if (b.t === 0) cx.rect(-b.s / 2, -b.s / 2, b.s, b.s); else if (b.t === 1) { cx.moveTo(0, -b.s / 2); cx.lineTo(b.s / 2, b.s / 2); cx.lineTo(-b.s / 2, b.s / 2); } else cx.arc(0, 0, b.s / 2.4, 0, 6.28);
      cx.fill(); cx.restore();
    }
    if (bits.length) requestAnimationFrame(tick); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* 0 · accueil */
  $("#startZen").addEventListener("click", function () { musique("zen"); precharger(); S.bowl(); go("breathe"); });

  /* 1 · respiration */
  var breathing = false;
  enter.breathe = async function () {
    if (breathing) return; breathing = true;
    var b = $("#breath"), t = $("#breathTxt"), cnt = $("#breathCount"), n = Math.max(1, +((C.zen && C.zen.respirations) || 2));
    b.classList.remove("in"); t.textContent = "Prête ?"; cnt.textContent = "";
    await wait(1500);
    for (var i = 0; i < n; i++) {
      cnt.textContent = (i + 1) + " / " + n;
      t.textContent = "Inspire…"; b.classList.add("in"); S.breath(true, 4); await wait(4200);
      t.textContent = "Expire…"; b.classList.remove("in"); S.breath(false, 4); await wait(4200);
    }
    t.textContent = "Parfait."; cnt.textContent = ""; S.bowl();
    await wait(1600); breathing = false; next();
  };

  /* 2 · bonsaï en briques */
  function brick(x, y, w, h, col, rot) {
    var studs = "";
    for (var sx = x + 4; sx + 7 <= x + w - 2; sx += 12) studs += '<rect x="' + sx + '" y="' + (y - 4) + '" width="7" height="5" rx="1.5" fill="' + col + '" stroke="rgba(0,0,0,.25)"/>';
    var body = studs + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2.5" fill="' + col + '" stroke="rgba(0,0,0,.28)" stroke-width="1.5"/>' +
      '<rect x="' + (x + 3) + '" y="' + (y + 2) + '" width="' + (w - 6) + '" height="3" rx="1.5" fill="rgba(255,255,255,.28)"/>';
    return rot ? '<g transform="rotate(' + rot + " " + (x + w / 2) + " " + (y + h / 2) + ')">' + body + "</g>" : body;
  }
  function flowers() {
    return [[52, 96], [92, 60], [150, 74], [196, 82], [128, 36], [70, 104], [176, 104]].map(function (p) {
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#f2a7b8" stroke="rgba(0,0,0,.25)"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="#fff3c4"/>';
    }).join("");
  }
  var LAYERS = [
    brick(64, 222, 112, 26, "#8a4b2a"), brick(52, 206, 136, 16, "#a35a33"),
    brick(112, 160, 16, 46, "#6b4426"), brick(106, 124, 16, 42, "#6b4426", -12),
    brick(66, 128, 48, 10, "#6b4426", -18), brick(124, 108, 52, 10, "#6b4426", 16),
    brick(30, 96, 78, 26, "#6fae4a"), brick(134, 78, 86, 28, "#6fae4a"),
    brick(76, 56, 86, 26, "#5d9a3c"), brick(108, 34, 46, 20, "#7cc152"), flowers()
  ];
  var tree = $("#tree"), placed = 0, treeDone = false;
  function buildTree() {
    tree.innerHTML = '<ellipse cx="120" cy="250" rx="100" ry="8" fill="rgba(47,58,47,.15)"/>' + LAYERS.map(function (l, i) { return '<g class="brick" data-i="' + i + '">' + l + "</g>"; }).join("");
    placed = 0; treeDone = false;
  }
  buildTree();
  $("#treeBtn").addEventListener("click", async function () {
    if (treeDone) return;
    var g = tree.querySelector('[data-i="' + placed + '"]'); if (!g) return;
    g.classList.add("on"); placed++; S.brick(); if (navigator.vibrate) navigator.vibrate(12);
    var left = LAYERS.length - placed;
    $("#treeHint").textContent = left > 3 ? "Encore " + left + " briques" : left > 0 ? "Presque…" : "";
    if (!left) {
      treeDone = true; await wait(400); S.chime(); burst(40, ["#6fae4a", "#f2a7b8", "#8a4b2a", "#fff3c4"]);
      $("#bonsaiKicker").textContent = "Magnifique. Tu es en harmonie avec la nature.";
      show("#gift1"); await wait(800); show("#bonsaiNext");
    }
  });
  $("#bonsaiNext").addEventListener("click", function () { S.click(); next(); });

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

  /* 4 · chaos : le cochon */
  var eggs = Math.max(1, +((C.cadeau2 && C.cadeau2.oeufs) || 3)), eaten = 0, busy = false, yolk = $("#yolk"), pig = $("#pig");
  enter.pig = function () {
    document.body.className = "chaos"; musique("cochon", 1600); S.scratch(); burst(50);
    eaten = 0; busy = false; yolk.classList.remove("suck");
    $("#pigCount").textContent = "Touche le cochon pour qu'il aspire le jaune";
  };
  async function feed() {
    if (busy || eaten >= eggs) return; busy = true;
    pig.classList.remove("squeeze"); void pig.getBBox(); pig.classList.add("squeeze");
    yolk.classList.add("suck"); S.slurp();
    var sl = $("#slurp"); sl.classList.remove("on"); void sl.offsetWidth; sl.classList.add("on");
    if (navigator.vibrate) navigator.vibrate([20, 30, 20, 30, 60]);
    await wait(900); eaten++;
    $("#pigCount").textContent = "Jaunes aspirés : " + eaten + " / " + eggs;
    if (eaten < eggs) {
      yolk.style.transition = "none"; yolk.classList.remove("suck"); void yolk.getBBox(); yolk.style.transition = "";
      S.oink(); busy = false; return;
    }
    S.oink(); setTimeout(S.oink, 280); if (mus.paused) S.fanfare(); burst(110);
    $("#pigCount").textContent = "Le cochon est rassasié. Pour l'instant.";
    show("#gift2"); await wait(800); show("#pigNext"); busy = false;
  }
  $(".kitchen").addEventListener("click", feed);
  $("#pigNext").addEventListener("click", function () { S.click(); next(); });

  /* 5 · censure */
  var tries = 0, unc = $("#uncensor"), LABELS = ["Retirer la censure", "Retirer la censure. Vraiment.", "S'il te plaît ?"];
  enter.censor = function () {
    musique("porteCles");
    tries = 0; unc.textContent = LABELS[0]; unc.style.display = "";
    ["#bar1", "#bar2", "#bar3"].forEach(function (s) { $(s).classList.remove("fall", "show", "wiggle"); });
  };
  unc.addEventListener("click", async function () {
    tries++;
    if (tries === 1) { S.bip(); $("#bar1").classList.add("fall"); await wait(250); $("#bar2").classList.add("show"); S.boing(); unc.textContent = LABELS[1]; }
    else if (tries === 2) { S.bip(); $("#bar2").classList.add("fall"); await wait(250); $("#bar3").classList.add("show"); S.boing(); unc.textContent = LABELS[2]; }
    else if (tries === 3) {
      var b3 = $("#bar3"); b3.classList.remove("wiggle"); void b3.offsetWidth; b3.classList.add("wiggle");
      S.bip(true); unc.style.display = "none"; await wait(500);
      if (mus.paused) S.fanfare(); burst(120); show("#gift3"); await wait(800); show("#censorNext");
    }
  });
  $("#censorNext").addEventListener("click", function () { S.click(); next(); });

  /* 6 · fin */
  enter.fin = function () { burst(60); };
  $("#replay").addEventListener("click", function () {
    S.click(); couper(); document.body.className = "calm"; buildTree();
    $("#treeHint").textContent = "Touche pour ajouter une brique";
    $("#bonsaiKicker").textContent = "Tu es parfaitement zen. Maintenant, fais pousser ton arbre.";
    $$(".later.shown").forEach(function (e) { e.classList.remove("shown"); });
    go("zen");
  });
})();
