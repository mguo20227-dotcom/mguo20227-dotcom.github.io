function createSoundscape(enabled) {
  let context;
  let master;
  let permitted = enabled;

  function wake() {
    if (!permitted) return;
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) return;
    if (!context) {
      try {
        context = new AudioEngine();
        master = context.createGain();
        master.gain.value = 0.35;
        master.connect(context.destination);

        const noise = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        const rain = context.createBufferSource();
        rain.buffer = noise;
        rain.loop = true;
        const color = context.createBiquadFilter();
        color.type = 'lowpass';
        color.frequency.value = 560;
        const rainfall = context.createGain();
        rainfall.gain.value = 0.14;
        rain.connect(color).connect(rainfall).connect(master);
        rain.start();
      } catch {
        master = undefined;
        return;
      }
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function setEnabled(next) {
    permitted = next;
    if (next) wake();
    if (master) master.gain.setTargetAtTime(next ? 0.35 : 0, context.currentTime, 0.045);
  }

  function tone(frequency, delay = 0, duration = 0.3, type = 'sine', volume = 0.38) {
    if (!permitted || !master) return;
    const start = context.currentTime + delay;
    const voice = context.createOscillator();
    const envelope = context.createGain();
    voice.type = type;
    voice.frequency.value = frequency;
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + 0.02);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    voice.connect(envelope).connect(master);
    voice.start(start);
    voice.stop(start + duration + 0.01);
  }

  return {
    wake,
    setEnabled,
    tone,
    tap() { tone(105, 0, 0.085, 'triangle', 0.18); },
    success() { [196, 261.63, 329.63, 392].forEach((frequency, index) => tone(frequency, index * 0.085, 0.55)); },
  };
}
