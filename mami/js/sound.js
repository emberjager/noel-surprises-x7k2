/* Sons synthétisés, tout en douceur. */
(function () {
  "use strict";
  var ctx = null, master = null, on = true;
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? .7 : 0; master.connect(ctx.destination); return ctx;
  }
  function ok() { return ensure() && on; }
  function env(g, t, a, p, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  function tone(type, f, t, a, p, d) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; env(g, t, a, p, d); o.connect(g); g.connect(master); o.start(t); o.stop(t + a + d + .05); }
  function buf(sec) { var n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (var i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; return b; }
  window.Snd = {
    unlock: function () { ensure(); },
    set: function (v) { on = !!v; if (ctx) master.gain.setTargetAtTime(on ? .7 : 0, ctx.currentTime, .06); },
    click: function () { if (!ok()) return; tone("sine", 880, ctx.currentTime, .003, .06, .08); },
    /* tintement de porcelaine */
    clink: function () { if (!ok()) return; var t = ctx.currentTime; [2637, 3520, 4186].forEach(function (f, i) { tone("sine", f, t + i * .01, .001, .08 / (i + 1), .5); }); },
    /* eau qui coule */
    pour: function (dur) {
      if (!ok()) return; var t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = buf(dur + .3); f.type = "bandpass"; f.Q.value = 1.4; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(500, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .3); g.gain.setValueAtTime(.3, t + dur - .3); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .2);
      for (var i = 0; i < dur * 7; i++) tone("sine", 500 + Math.random() * 700, t + .3 + i / 7 + Math.random() * .05, .005, .03, .06);
    },
    plop: function () { if (!ok()) return; var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(700, t); o.frequency.exponentialRampToValueAtTime(220, t + .12); env(g, t, .005, .2, .15); o.connect(g); g.connect(master); o.start(t); o.stop(t + .2); },
    tick: function () { if (!ok()) return; tone("triangle", 1500, ctx.currentTime, .001, .03, .03); },
    ready: function () { if (!ok()) return; var t = ctx.currentTime; tone("sine", 1568, t, .003, .2, 1.4); tone("sine", 2093, t + .25, .003, .16, 1.6); },
    sparkle: function () { if (!ok()) return; var t = ctx.currentTime; [1047, 1319, 1568, 2093, 2637].forEach(function (f, i) { tone("sine", f, t + i * .09, .004, .1, 1); }); }
  };
})();
