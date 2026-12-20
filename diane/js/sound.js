/* Sons synthétisés : aucun fichier audio à héberger. */
(function () {
  "use strict";
  var ctx = null, master = null, on = true;
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? 0.75 : 0;
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    master.connect(comp); comp.connect(ctx.destination); return ctx;
  }
  function ok() { return ensure() && on; }
  function noise(sec) { var n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  function env(g, t, a, p, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(type, f, t, a, p, d, dest) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; env(g, t, a, p, d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + a + d + .05); return o; }
  function nz(t, dur, type, f0, f1, p, q) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise(dur + .1); f.type = type; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, Math.min(.05, dur / 4), p, dur); s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  var NOTE = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };

  window.Snd = {
    unlock: function () { ensure(); },
    set: function (v) { on = !!v; if (ctx) master.gain.setTargetAtTime(on ? .75 : 0, ctx.currentTime, .06); },
    click: function () { if (!ok()) return; tone("triangle", 760, ctx.currentTime, .003, .08, .06); },
    flip: function () { if (!ok()) return; nz(ctx.currentTime, .45, "bandpass", 900, 3500, .35, .8); },
    scratch: function (dur) {
      if (!ok()) return; var t = ctx.currentTime;
      for (var i = 0; i < dur * 6; i++) nz(t + i / 6 + Math.random() * .05, .12 + Math.random() * .08, "bandpass", 3000 + Math.random() * 1500, 4500, .05, 3);
    },
    clack: function () { if (!ok()) return; var t = ctx.currentTime; tone("sine", 900, t, .001, .25, .05); tone("sine", 1450, t + .012, .001, .15, .04); nz(t, .04, "highpass", 2000, 4000, .2); },
    tear: function () { if (!ok()) return; var t = ctx.currentTime; for (var i = 0; i < 9; i++) nz(t + i * .08, .1, "bandpass", 1200 + i * 300, 5000, .25, 1.5); },
    beep: function () { if (!ok()) return; var t = ctx.currentTime; tone("square", 988, t, .005, .08, .08); tone("square", 1319, t + .09, .005, .08, .2); },
    levelUp: function () {
      if (!ok()) return; var t = ctx.currentTime, f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 4000; f.connect(master);
      [72, 76, 79, 84, 79, 84, 88].forEach(function (n, i) { tone("square", NOTE(n), t + i * .085, .005, .09, .12, f); });
      tone("square", NOTE(84), t + .65, .01, .1, .6, f); tone("square", NOTE(88), t + .65, .01, .07, .6, f); tone("triangle", NOTE(60), t + .65, .01, .2, .7, f);
    },
    achievement: function () {
      if (!ok()) return; var t = ctx.currentTime;
      [[83, 0], [88, .1], [91, .2], [95, .3]].forEach(function (n) { tone("square", NOTE(n[0]), t + n[1], .004, .07, .18); tone("sine", NOTE(n[0] + 12), t + n[1], .004, .04, .25); });
    },
    /* petit riff 8-bit (~4 s) */
    riff: function () {
      if (!ok()) return 0; var t = ctx.currentTime + .05, f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 3200; f.connect(master);
      var mel = [64, 67, 71, 74, 72, 71, 67, 69, 64, 67, 71, 76, 74, 72, 71, 72], bass = [40, 40, 43, 43, 45, 45, 43, 43];
      mel.forEach(function (n, i) { tone("square", NOTE(n), t + i * .2, .005, .07, .16, f); });
      bass.forEach(function (n, i) { tone("triangle", NOTE(n), t + i * .4, .005, .22, .34, f); });
      for (var i = 0; i < 16; i++) nz(t + i * .2, .04, "highpass", 6000, 8000, i % 2 ? .05 : .12);
      return 3.3;
    },
    pan: function (side) {
      if (!ok()) return; var t = ctx.currentTime, p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      var dest = master; if (p) { p.pan.value = side; p.connect(master); dest = p; }
      [0, .14, .28].forEach(function (d, i) { tone("square", NOTE(side < 0 ? 72 + i * 4 : 79 + i * 4), t + d, .005, .1, .12, dest); });
    }
  };
})();
