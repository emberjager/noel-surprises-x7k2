/* Sons synthétisés : aucun fichier audio à héberger. */
(function () {
  "use strict";
  var ctx = null, master = null, on = true, ambient = null;
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? .8 : 0;
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    master.connect(comp); comp.connect(ctx.destination); return ctx;
  }
  function ok() { return ensure() && on; }
  function noise(sec) { var n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  function env(g, t, a, p, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  function tone(type, f, t, a, p, d, dest) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; env(g, t, a, p, d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + a + d + .05); return o; }
  function nz(t, dur, type, f0, f1, p, q, a) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise(dur + .1); f.type = type; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, a || Math.min(.05, dur / 4), p, dur); s.connect(f); f.connect(g); g.connect(master); s.start(t); return s;
  }

  window.Snd = {
    unlock: function () { ensure(); },
    set: function (v) { on = !!v; if (ctx) master.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, .06); },
    click: function () { if (!ok()) return; tone("sine", 660, ctx.currentTime, .003, .08, .08); },
    /* bol chantant */
    bowl: function () {
      if (!ok()) return; var t = ctx.currentTime;
      [[220, .22], [221.6, .18], [553, .07], [1012, .035]].forEach(function (p) { tone("sine", p[0], t, .02, p[1], 5); });
    },
    /* souffle d'inspiration / expiration */
    breath: function (inhale, dur) {
      if (!ok()) return; var t = ctx.currentTime;
      nz(t, dur, "bandpass", inhale ? 500 : 1400, inhale ? 1400 : 450, .09, .7, dur * .45);
    },
    brick: function () { if (!ok()) return; var t = ctx.currentTime; tone("square", 1700, t, .001, .06, .03); tone("sine", 420, t + .01, .001, .2, .06); nz(t, .05, "highpass", 2500, 5000, .15); },
    chime: function () { if (!ok()) return; var t = ctx.currentTime; [784, 988, 1175, 1568].forEach(function (f, i) { tone("sine", f, t + i * .11, .005, .14, 1.4); }); },
    /* disque rayé + corne de brume */
    scratch: function () {
      if (!ok()) return; var t = ctx.currentTime;
      nz(t, .18, "bandpass", 3000, 300, .5, 2); nz(t + .2, .25, "bandpass", 300, 2500, .45, 2);
      var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2400; f.connect(master);
      [233, 294, 349].forEach(function (fr) {
        var o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
        o.type = "sawtooth"; o.frequency.value = fr; l.frequency.value = 6; lg.gain.value = 5; l.connect(lg); lg.connect(o.frequency);
        g.gain.setValueAtTime(.0001, t + .5); g.gain.exponentialRampToValueAtTime(.12, t + .55); g.gain.setValueAtTime(.12, t + 1.3); g.gain.exponentialRampToValueAtTime(.0001, t + 1.5);
        o.connect(g); g.connect(f); o.start(t + .5); l.start(t + .5); o.stop(t + 1.6); l.stop(t + 1.6);
      });
    },
    /* aspiration du jaune */
    slurp: function () {
      if (!ok()) return; var t = ctx.currentTime;
      nz(t, .7, "bandpass", 300, 2200, .5, 4, .05);
      for (var i = 0; i < 5; i++) tone("sine", 300 + i * 90, t + .1 + i * .1, .005, .12, .07);
      tone("sine", 900, t + .72, .002, .25, .08);
    },
    oink: function () {
      if (!ok()) return; var t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(260, t); o.frequency.linearRampToValueAtTime(200, t + .25);
      l.type = "square"; l.frequency.value = 38; lg.gain.value = 60; l.connect(lg); lg.connect(o.frequency);
      f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 3; env(g, t, .02, .35, .25);
      o.connect(f); f.connect(g); g.connect(master); o.start(t); l.start(t); o.stop(t + .35); l.stop(t + .35);
    },
    bip: function (long) { if (!ok()) return; var t = ctx.currentTime; tone("sine", 1000, t, .005, .25, long ? .7 : .35); },
    boing: function () {
      if (!ok()) return; var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(520, t + .15); o.frequency.exponentialRampToValueAtTime(220, t + .4);
      env(g, t, .01, .35, .45); o.connect(g); g.connect(master); o.start(t); o.stop(t + .5);
    },
    fanfare: function () {
      if (!ok()) return; var t = ctx.currentTime;
      [523, 659, 784, 1047].forEach(function (f, i) { tone("square", f, t + i * .09, .005, .08, .15); });
      [523, 659, 784].forEach(function (f) { tone("sawtooth", f, t + .4, .01, .07, .8); });
    }
  };
})();
