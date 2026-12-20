/* Sons synthétisés : aucun fichier audio à héberger. */
(function () {
  "use strict";
  var ctx = null, master = null, on = true, hum = null;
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
  function nz(t, dur, type, f0, f1, p, q) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise(dur + .1); f.type = type; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, Math.min(.03, dur / 4), p, dur); s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  var N = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };

  window.Snd = {
    unlock: function () { ensure(); },
    set: function (v) { on = !!v; if (ctx) master.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, .06); },
    click: function () { if (!ok()) return; tone("square", 1200, ctx.currentTime, .002, .05, .04); },
    statik: function () { if (!ok()) return; var t = ctx.currentTime; nz(t, .9, "bandpass", 2500, 900, .25, .6); tone("sine", 1800, t + .9, .005, .1, .12); },
    type: function () { if (!ok()) return; tone("square", 1600 + Math.random() * 400, ctx.currentTime, .001, .025, .02); },
    laser: function () {
      if (!ok()) return; var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(2200, t); o.frequency.exponentialRampToValueAtTime(240, t + .18);
      env(g, t, .003, .18, .17); o.connect(g); g.connect(master); o.start(t); o.stop(t + .25);
    },
    boom: function (p) {
      if (!ok()) return; p = p || 1; var t = ctx.currentTime;
      nz(t, .6 * p, "lowpass", 1800, 80, .6 * p, .7);
      var o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(35, t + .4);
      env(g, t, .003, .6 * p, .45 * p); o.connect(g); g.connect(master); o.start(t); o.stop(t + .6 * p);
    },
    alarm: function () { if (!ok()) return; var t = ctx.currentTime; for (var i = 0; i < 3; i++) { tone("square", 660, t + i * .3, .01, .06, .12); tone("square", 440, t + i * .3 + .14, .01, .06, .12); } },
    dial: function () { if (!ok()) return; var t = ctx.currentTime; tone("sine", 2400, t, .001, .1, .02); nz(t, .03, "highpass", 3000, 6000, .2); },
    ding: function () { if (!ok()) return; tone("sine", 1320, ctx.currentTime, .003, .12, .3); },
    unlockSnd: function () {
      if (!ok()) return; var t = ctx.currentTime;
      tone("sine", 140, t, .003, .5, .25); nz(t, .12, "lowpass", 2000, 300, .4);
      nz(t + .25, 1.2, "bandpass", 300, 3000, .12, .5);
      [N(76), N(81), N(84), N(88)].forEach(function (f, i) { tone("sine", f, t + .5 + i * .12, .01, .12, 1.6); });
    },
    /* thème héroïque (mélodie originale) */
    theme: function () {
      if (!ok()) return; var t = ctx.currentTime + .05, f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2600; f.connect(master);
      var mel = [[57, 0, .5], [64, .5, .5], [62, 1, .25], [64, 1.25, .25], [65, 1.5, .5], [64, 2, .75], [60, 2.75, .25], [62, 3, 1.4]];
      mel.forEach(function (m) { tone("sawtooth", N(m[0] + 12), t + m[1], .03, .09, m[2] + .2, f); tone("sine", N(m[0]), t + m[1], .03, .12, m[2] + .3, f); });
      [[45, 0], [41, 1], [43, 2], [45, 3]].forEach(function (b) { tone("triangle", N(b[0]), t + b[1], .02, .25, 1.1, f); tone("sawtooth", N(b[0] + 7), t + b[1], .05, .04, 1, f); });
      nz(t, .3, "lowpass", 400, 60, .3);
    }
  };
})();
