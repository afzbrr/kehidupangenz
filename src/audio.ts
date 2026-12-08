let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration = 0.08,
  type: OscillatorType = 'sine',
  gainVal = 0.06,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(gainVal, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export const sfx = {
  click(enabled: boolean) {
    if (!enabled) return;
    playTone(540, 0.05, 'triangle', 0.04);
  },
  message(enabled: boolean) {
    if (!enabled) return;
    playTone(760, 0.07, 'sine', 0.05, 0);
    playTone(980, 0.09, 'sine', 0.05, 0.07);
  },
  money(enabled: boolean) {
    if (!enabled) return;
    playTone(880, 0.07, 'sine', 0.06, 0);
    playTone(1174, 0.09, 'sine', 0.06, 0.07);
    playTone(1567, 0.14, 'sine', 0.06, 0.14);
  },
  heart(enabled: boolean) {
    if (!enabled) return;
    playTone(523, 0.09, 'sine', 0.05, 0);
    playTone(659, 0.13, 'sine', 0.05, 0.08);
  },
  alert(enabled: boolean) {
    if (!enabled) return;
    playTone(320, 0.11, 'sawtooth', 0.04, 0);
    playTone(260, 0.13, 'sawtooth', 0.04, 0.11);
  },
  horn(enabled: boolean) {
    if (!enabled) return;
    playTone(440, 0.09, 'sawtooth', 0.06, 0);
    playTone(554, 0.12, 'sawtooth', 0.05, 0.02);
  },
  purr(enabled: boolean) {
    if (!enabled) return;
    playTone(220, 0.12, 'sine', 0.04, 0);
    playTone(260, 0.15, 'sine', 0.04, 0.1);
  },
  success(enabled: boolean) {
    if (!enabled) return;
    playTone(659, 0.08, 'triangle', 0.05, 0);
    playTone(784, 0.08, 'triangle', 0.05, 0.08);
    playTone(1046, 0.16, 'triangle', 0.06, 0.16);
  },
};
