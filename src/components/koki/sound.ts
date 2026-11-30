/** Tiny synthesized beeps (no audio files). Off unless the visitor turns them on from the command menu. */
let ctx: AudioContext | null = null;
const KEY = "koki.sound";

export const soundOn = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
export const setSound = (on: boolean) => { try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* private mode */ } };

type Kind = "tap" | "happy" | "jump" | "star" | "sad" | "talk";
const TUNES: Record<Kind, [number, number, number][]> = {
  // [start Hz, end Hz, ms]
  tap: [[660, 880, 70]],
  happy: [[700, 1000, 80], [900, 1300, 90]],
  jump: [[400, 1100, 160]],
  star: [[880, 880, 70], [1175, 1175, 70], [1568, 1568, 140]],
  sad: [[600, 300, 260]],
  talk: [[900, 760, 40], [820, 980, 40]],
};

export function beep(kind: Kind) {
  if (!soundOn()) return;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    let t = ctx.currentTime;
    for (const [a, b, ms] of TUNES[kind]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "square";
      o.frequency.setValueAtTime(a, t);
      o.frequency.exponentialRampToValueAtTime(b, t + ms / 1000);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.035, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + ms / 1000 + 0.02);
      t += ms / 1000 + 0.015;
    }
  } catch { /* audio not available */ }
}
