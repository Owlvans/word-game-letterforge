// audio.js — one job: small procedural WebAudio sounds, no audio files.
let ctx = null;
function ac(){ if(!ctx){ try{ ctx = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } return ctx; }
function tone(freq, dur, type, gain, when=0){ const c=ac(); if(!c) return; const o=c.createOscillator(); const g=c.createGain(); o.type=type; o.frequency.value=freq; g.gain.setValueAtTime(gain, c.currentTime+when); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime+when+dur); o.connect(g).connect(c.destination); o.start(c.currentTime+when); o.stop(c.currentTime+when+dur); }
export const sfx = {
  click(){ tone(660, .06, 'triangle', .12); },
  forge(){ tone(523,.12,'triangle',.18); tone(784,.16,'triangle',.18,.07); tone(1046,.22,'sine',.16,.14); },
  error(){ tone(140,.18,'sawtooth',.12); },
  bank(){ tone(392,.1,'triangle',.15); tone(587,.18,'triangle',.15,.08); },
};
