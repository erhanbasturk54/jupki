export type SfxName =
  | 'click'
  | 'jump'
  | 'score'
  | 'pop'
  | 'laser'
  | 'hit'
  | 'merge'
  | 'stack'
  | 'win'
  | 'over';

let ctx: AudioContext | null = null;
let muted = false;

function ensureCtx(): AudioContext | null {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType = 'sine',
  vol = 0.12,
  slideTo: number | null = null,
  delay = 0
) {
  const c = ensureCtx();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const SFX = {
  isMuted: () => muted,
  toggle(): boolean {
    muted = !muted;
    if (!muted) this.play('click');
    return muted;
  },
  play(name: SfxName, extra = 0): void {
    if (muted) return;
    switch (name) {
      case 'click':  tone(520, 0.06, 'triangle', 0.09, 680); break;
      case 'jump':   tone(260, 0.14, 'triangle', 0.13, 580); break;
      case 'score':  tone(587, 0.09, 'sine', 0.11, 880); tone(880, 0.12, 'sine', 0.1, 1175, 0.07); break;
      case 'pop':    tone(340 + extra * 35, 0.09, 'sine', 0.14, 720 + extra * 40); break;
      case 'laser':  tone(780, 0.07, 'square', 0.05, 220); break;
      case 'hit':    tone(180, 0.11, 'sawtooth', 0.1, 70); break;
      case 'merge':  tone(420 + Math.min(extra, 10) * 55, 0.11, 'triangle', 0.12, 620 + Math.min(extra, 10) * 60); break;
      case 'stack':  tone(300 + (extra % 14) * 42, 0.13, 'triangle', 0.13, 360 + (extra % 14) * 48); break;
      case 'win':
        tone(523, 0.12, 'triangle', 0.12, null, 0);
        tone(659, 0.12, 'triangle', 0.12, null, 0.1);
        tone(784, 0.14, 'triangle', 0.13, null, 0.2);
        tone(1046, 0.25, 'triangle', 0.14, null, 0.32);
        break;
      case 'over':
        tone(330, 0.16, 'sawtooth', 0.09, 260, 0);
        tone(240, 0.28, 'sawtooth', 0.09, 110, 0.15);
        break;
    }
  },
};
