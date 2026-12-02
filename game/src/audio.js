export function createAudio() {
  let context = null;
  let muted = false;
  const resume = () => {
    if (!context) context = new AudioContext();
    if (context.state === 'suspended') context.resume();
  };
  const tone = (frequency, duration, type = 'sine', volume = 0.05, slide = 0) => {
    if (muted || !context) return;
    const start = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, start);
    if (slide) oscillator.frequency.exponentialRampToValueAtTime(frequency + slide, start + duration);
    gain.gain.setValueAtTime(volume, start); gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain).connect(context.destination); oscillator.start(start); oscillator.stop(start + duration);
  };
  return {
    resume,
    setMuted(value) { muted = value; },
    catch(combo) { tone(520 + combo * 100, 0.13, 'triangle', 0.055, 260); },
    graze() { tone(980, 0.07, 'sine', 0.035, -180); },
    shield() { tone(720, 0.16, 'triangle', 0.05, 320); },
    hit() { tone(150, 0.28, 'sawtooth', 0.08, -90); },
    clear() { [660, 830, 1040].forEach((hz, i) => setTimeout(() => tone(hz, 0.2, 'triangle', 0.045), i * 110)); },
    over() { [440, 330, 220].forEach((hz, i) => setTimeout(() => tone(hz, 0.32, 'sine', 0.045), i * 210)); },
  };
}
