/* Sons synthétisés : aucun fichier audio à héberger. */
(function () {
  "use strict";
  var ctx = null, master = null, on = true, scratchNode = null;
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? 0.8 : 0;
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    master.connect(comp); comp.connect(ctx.destination); return ctx;
  }
  function noise(sec) {
    var n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b;
  }
  function env(g, t, a, p, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function ok() { return ensure() && on; }
  function tone(type, f, t, a, p, d, dest) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    env(g, t, a, p, d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + a + d + 0.05); return o;
  }

  window.Snd = {
    unlock: function () { ensure(); },
    set: function (v) { on = !!v; if (ctx) master.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.06); },
    click: function () { if (!ok()) return; var t = ctx.currentTime; tone("triangle", 880, t, 0.003, 0.08, 0.07); },
    /* frottement du lacet */
    whoosh: function () {
      if (!ok()) return; var t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise(1); f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2500, t + 0.7);
      env(g, t, 0.15, 0.4, 0.7); s.connect(f); f.connect(g); g.connect(master); s.start(t);
    },
    /* coup de maillet sur le cuir */
    thump: function (p) {
      if (!ok()) return; p = p || 1; var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.18);
      env(g, t, 0.003, 0.7 * p, 0.25); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.35);
      var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g2 = ctx.createGain();
      s.buffer = noise(0.12); f.type = "lowpass"; f.frequency.value = 1800; env(g2, t, 0.001, 0.35 * p, 0.08);
      s.connect(f); f.connect(g2); g2.connect(master); s.start(t);
    },
    /* plume qui gratte */
    scratchStart: function (dur) {
      if (!ok()) return; var t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      s.buffer = noise(dur + 0.2); f.type = "bandpass"; f.frequency.value = 3800; f.Q.value = 2;
      l.frequency.value = 9; lg.gain.value = 0.05; l.connect(lg); lg.connect(g.gain);
      g.gain.setValueAtTime(0.06, t); g.gain.setTargetAtTime(0.0001, t + dur, 0.05);
      s.connect(f); f.connect(g); g.connect(master); s.start(t); l.start(t); s.stop(t + dur + 0.3); l.stop(t + dur + 0.3);
    },
    /* petite fanfare médiévale */
    fanfare: function (big) {
      if (!ok()) return; var t = ctx.currentTime, f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2200; f.connect(master);
      var seq = big ? [[392, 0], [523, .14], [659, .28], [784, .42], [659, .62], [784, .76]] : [[523, 0], [659, .12], [784, .24]];
      seq.forEach(function (n) { tone("sawtooth", n[0], t + n[1], 0.02, 0.12, big ? 0.35 : 0.25, f); tone("square", n[0] / 2, t + n[1], 0.02, 0.05, 0.3, f); });
      if (big) [523, 659, 784].forEach(function (fr) { tone("sawtooth", fr, t + 0.95, 0.03, 0.09, 1.4, f); });
    },
    /* carillon de révélation */
    chime: function () {
      if (!ok()) return; var t = ctx.currentTime;
      [1047, 1319, 1568, 2093].forEach(function (fr, i) { tone("sine", fr, t + i * 0.09, 0.005, 0.12, 1.3); tone("sine", fr * 2.01, t + i * 0.09, 0.005, 0.03, 0.6); });
    }
  };
})();
