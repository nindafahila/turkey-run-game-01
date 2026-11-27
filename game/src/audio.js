// All sound is synthesized with WebAudio: no audio files, nothing over the network.
// A tiny plucked melody loops under the game; effects are short oscillator/noise bursts.
export function createAudio() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let step = 0;

  // A cheerful farm jig in A minor, one pluck per eighth note at 132 bpm.
  const MELODY = [
    440, 523, 659, 523, 587, 659, 784, 659,
    587, 523, 440, 523, 440, 330, 392, 440,
    440, 523, 659, 784, 880, 784, 659, 523,
    587, 659, 587, 523, 440, 392, 330, 0,
  ];
  const BASS = [110, 110, 165, 110, 131, 110, 165, 196];

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.16;
      musicGain.connect(master);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, lowpass) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  function pluck(freq, when, vol) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(t0);
    osc.stop(t0 + 0.4);
  }

  function scheduleMusic() {
    if (!ctx || muted) return;
    const eighth = 60 / 132 / 2;
    const note = MELODY[step % MELODY.length];
    if (note) pluck(note, 0, 0.5);
    if (step % 4 === 0) pluck(BASS[(step / 4 | 0) % BASS.length] / 2, 0, 0.35);
    step += 1;
    musicTimer = window.setTimeout(scheduleMusic, eighth * 1000);
  }

  return {
    /** Call from a user gesture so the browser lets audio start. */
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    startMusic() {
      if (!ensure() || musicTimer !== null) return;
      step = 0;
      scheduleMusic();
    },
    stopMusic() {
      if (musicTimer !== null) {
        window.clearTimeout(musicTimer);
        musicTimer = null;
      }
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      if (muted) this.stopMusic();
      else this.startMusic();
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      if (!ensure()) return;
      tone(300, 0.18, 'sine', 0.25, 0, 620);
    },
    gobble() {
      if (!ensure()) return;
      tone(520, 0.09, 'square', 0.16, 0, 320);
      tone(480, 0.09, 'square', 0.16, 0.1, 300);
      tone(560, 0.12, 'square', 0.16, 0.2, 340);
    },
    corn() {
      if (!ensure()) return;
      tone(880, 0.1, 'sine', 0.22);
      tone(1318, 0.14, 'sine', 0.2, 0.07);
    },
    feather() {
      if (!ensure()) return;
      tone(659, 0.1, 'sine', 0.22);
      tone(880, 0.1, 'sine', 0.22, 0.08);
      tone(1318, 0.2, 'sine', 0.22, 0.16);
    },
    thud() {
      if (!ensure()) return;
      noise(0.18, 0.5, 500);
      tone(120, 0.2, 'sine', 0.4, 0, 60);
    },
    knife() {
      if (!ensure()) return;
      tone(1800, 0.35, 'sine', 0.12, 0, 700);
    },
    alarm() {
      if (!ensure()) return;
      tone(740, 0.12, 'square', 0.18);
      tone(740, 0.12, 'square', 0.18, 0.16);
    },
    hide() {
      if (!ensure()) return;
      noise(0.25, 0.25, 900);
    },
    fanfare() {
      if (!ensure()) return;
      const seq = [523, 659, 784, 1047];
      seq.forEach((f, i) => tone(f, 0.28, 'triangle', 0.3, i * 0.13));
      tone(1318, 0.5, 'triangle', 0.3, 0.55);
    },
    caught() {
      if (!ensure()) return;
      const seq = [392, 370, 349, 311];
      seq.forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.16, i * 0.18));
    },
  };
}
