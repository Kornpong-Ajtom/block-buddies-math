// Web Audio API Synthesizer + Thai Web Speech API Helper
// Zero external audio files required — works completely offline!

const SoundFX = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let voiceEnabled = true;

  // Pleasant major pentatonic frequencies for tap-to-count notes
  const COUNT_NOTES = [
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.00, // A5
    1046.50, // C6
    1174.66, // D6
    1318.51, // E6
    1567.98, // G6
    1760.00  // A6
  ];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 0.14, type = 'sine', volume = 0.22, delay = 0) {
    if (!sfxEnabled) return;
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPop(stepIndex = 0) {
    const note = COUNT_NOTES[Math.max(0, stepIndex) % COUNT_NOTES.length];
    playTone(note, 0.16, 'triangle', 0.28, 0);
    playTone(note * 2, 0.09, 'sine', 0.09, 0.01);
  }

  function playCross() {
    if (!sfxEnabled) return;
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.14);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  function playClick() {
    playTone(620, 0.06, 'sine', 0.14, 0);
  }

  function playCorrect() {
    playTone(523.25, 0.13, 'triangle', 0.26, 0.00);
    playTone(659.25, 0.13, 'triangle', 0.26, 0.09);
    playTone(783.99, 0.14, 'triangle', 0.28, 0.18);
    playTone(1046.50, 0.34, 'triangle', 0.32, 0.27);
    playTone(1318.51, 0.28, 'sine', 0.16, 0.31);
  }

  function playWrong() {
    playTone(320, 0.14, 'sine', 0.2, 0.00);
    playTone(255, 0.22, 'sine', 0.2, 0.11);
  }

  function playUnlock() {
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((n, idx) => {
      playTone(n, 0.22, 'triangle', 0.24, idx * 0.08);
    });
  }

  function speakThai(text) {
    if (!voiceEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'th-TH';
      utter.rate = 0.94;
      utter.pitch = 1.12;

      const voices = window.speechSynthesis.getVoices();
      const thaiVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('th'));
      if (thaiVoice) {
        utter.voice = thaiVoice;
      }
      window.speechSynthesis.speak(utter);
    } catch (_) {
      // Ignore speech synthesis errors on unsupported browsers
    }
  }

  return {
    playPop,
    playCross,
    playClick,
    playCorrect,
    playWrong,
    playUnlock,
    speakThai,
    setSfxEnabled(val) { sfxEnabled = Boolean(val); },
    setVoiceEnabled(val) {
      voiceEnabled = Boolean(val);
      if (!voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    },
    isSfxEnabled() { return sfxEnabled; },
    isVoiceEnabled() { return voiceEnabled; }
  };
})();
