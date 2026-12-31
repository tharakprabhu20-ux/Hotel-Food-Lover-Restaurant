// Gentle Web Audio API ambient village tanpura & flute-like melody
let audioCtx = null;
let masterGain = null;
let noteTimer = null;
let droneOscs = [];

const RAGA_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];

export function startVillageSong() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return false;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 1.2);
  masterGain.connect(audioCtx.destination);

  // Warm tanpura-style drone (Sa - Pa)
  [130.81, 196.0].forEach((freq) => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    g.gain.setValueAtTime(0.18, audioCtx.currentTime);
    osc.connect(g);
    g.connect(masterGain);
    osc.start();
    droneOscs.push(osc);
  });

  let idx = 0;
  const playFluteNote = () => {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(RAGA_NOTES[idx % RAGA_NOTES.length], now);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.22, now + 0.45);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

    osc.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(now);
    osc.stop(now + 2.5);
    idx += 1;
  };

  playFluteNote();
  noteTimer = window.setInterval(playFluteNote, 2400);
  return true;
}

export function stopVillageSong() {
  if (noteTimer) {
    clearInterval(noteTimer);
    noteTimer = null;
  }
  droneOscs.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // Ignore already stopped oscillators
    }
  });
  droneOscs = [];
  if (masterGain) {
    try {
      masterGain.disconnect();
    } catch {
      // Ignore
    }
    masterGain = null;
  }
}
