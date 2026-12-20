/* Sons synthétisés, volontairement doux. */
(function () {
  "use strict";
  var ctx = null, master = null, on = true;
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? .75 : 0; master.connect(ctx.destination); return ctx;
  }
  function ok() { return ensure() && on; }
  function env(g, t, a, p, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  function tone(type, f, t, a, p, d) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; env(g, t, a, p, d); o.connect(g); g.connect(master); o.start(t); o.stop(t + a + d + .05); }
  function noiseHit(t, f, p, d) {
    var n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (var i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; fl.type = "bandpass"; fl.frequency.value = f; fl.Q.value = 2;
    env(g, t, .002, p, d); s.connect(fl); fl.connect(g); g.connect(master); s.start(t);
  }
  window.Snd = {
    unlock: function () { ensure(); },
    set: function (v) { on = !!v; if (ctx) master.gain.setTargetAtTime(on ? .75 : 0, ctx.currentTime, .06); },
    click: function () { if (!ok()) return; tone("sine", 700, ctx.currentTime, .003, .08, .07); },
    right: function () { if (!ok()) return; var t = ctx.currentTime; tone("sine", 659, t, .005, .18, .35); tone("sine", 988, t + .14, .005, .18, .6); },
    wrong: function () { if (!ok()) return; var t = ctx.currentTime; tone("triangle", 220, t, .01, .15, .3); tone("triangle", 196, t + .18, .01, .13, .35); },
    unlock1: function () { if (!ok()) return; var t = ctx.currentTime; noiseHit(t, 3200, .3, .05); noiseHit(t + .09, 2200, .35, .07); tone("sine", 1760, t + .1, .002, .06, .2); },
    open: function () {
      if (!ok()) return; var t = ctx.currentTime;
      for (var i = 0; i < 10; i++) noiseHit(t + i * .05, 500 + i * 40, .08, .06);
      [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone("sine", f, t + .5 + i * .12, .01, .14, 1.4); });
    }
  };
})();
