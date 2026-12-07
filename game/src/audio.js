// Synthesized sound for The Last Light of Gullwick: WebAudio only, no audio
// files, nothing over the network. Every sound is a few oscillators or a
// burst of filtered noise.
let audioCtx = null;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(ac, freq, dur, type, gain, when = 0, slideTo = null) {
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + when);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + when + dur);
  amp.gain.setValueAtTime(0, ac.currentTime + when);
  amp.gain.linearRampToValueAtTime(gain, ac.currentTime + when + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur + 0.05);
}

function noise(ac, dur, filterFreq, gain, when = 0) {
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, ac.currentTime + when);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(ac.destination);
  src.start(ac.currentTime + when);
}

/** Play one named effect; silent when muted or when audio is unavailable. */
export function playSound(name, muted) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  switch (name) {
    case 'blip':
      tone(ac, 660, 0.07, 'sine', 0.12);
      break;
    case 'chime':
      tone(ac, 880, 0.25, 'sine', 0.14);
      tone(ac, 1318, 0.35, 'sine', 0.1, 0.08);
      break;
    case 'pour':
      noise(ac, 0.5, 900, 0.16);
      tone(ac, 300, 0.4, 'sine', 0.05, 0, 180);
      break;
    case 'strike':
      noise(ac, 0.12, 3200, 0.22);
      tone(ac, 220, 0.3, 'triangle', 0.1, 0.05, 440);
      break;
    case 'horn':
      tone(ac, 110, 1.2, 'sawtooth', 0.1, 0, 108);
      tone(ac, 165, 1.2, 'sawtooth', 0.07, 0.05, 164);
      tone(ac, 220, 0.9, 'sine', 0.08, 0.1);
      break;
    default:
      break;
  }
}
