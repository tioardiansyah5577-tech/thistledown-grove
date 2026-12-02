// Thistledown Grove — sound: every effect is synthesised with the Web Audio API at the moment it
// plays (no audio files). Each action gets its own short blip: a soft plonk to plant, a watery
// slosh to water, a bright chime to harvest, a low thud to clear, and a lullaby arpeggio for night.
(function (G) {
  'use strict';
  var ctx = null;
  var master = null;

  function ensure() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    return true;
  }

  // Resume on the first user gesture (browser autoplay policy).
  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ensure()) return;
    var t0 = ctx.currentTime + (when || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.5, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  // A short burst of filtered noise (water, digging).
  function noise(dur, vol, freq, when) {
    if (!ensure()) return;
    var t0 = ctx.currentTime + (when || 0);
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var filt = ctx.createBiquadFilter(); filt.type = 'bandpass'; filt.frequency.value = freq || 900; filt.Q.value = 0.8;
    var gain = ctx.createGain(); gain.gain.value = vol || 0.4;
    src.connect(filt); filt.connect(gain); gain.connect(master);
    src.start(t0);
  }

  var SOUNDS = {
    plant: function () { tone(300, 0.12, 'sine', 0.5, 0, 180); noise(0.08, 0.25, 500); },
    water: function () { noise(0.28, 0.35, 1400); tone(620, 0.18, 'sine', 0.18, 0.02, 900); },
    harvest: function () { tone(660, 0.12, 'triangle', 0.4); tone(880, 0.16, 'triangle', 0.35, 0.07); tone(1320, 0.2, 'sine', 0.25, 0.14); },
    clear: function () { tone(160, 0.2, 'sawtooth', 0.22, 0, 70); noise(0.16, 0.3, 300); },
    refill: function () { noise(0.4, 0.3, 700); tone(440, 0.25, 'sine', 0.2, 0.05, 660); },
    buy: function () { tone(520, 0.1, 'square', 0.18); tone(780, 0.12, 'square', 0.16, 0.08); },
    sell: function () { tone(784, 0.1, 'triangle', 0.3); tone(988, 0.1, 'triangle', 0.3, 0.07); tone(1175, 0.18, 'triangle', 0.3, 0.14); },
    deny: function () { tone(180, 0.16, 'square', 0.16, 0, 140); },
    night: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.5, 'sine', 0.22, i * 0.16); }); },
    click: function () { tone(900, 0.05, 'square', 0.1); },
  };

  function play(name) {
    var fn = SOUNDS[name];
    if (fn) { unlock(); fn(); }
  }

  G.AUDIO = { play: play, unlock: unlock };
})(window.G);
