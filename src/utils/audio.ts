function rng(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

let episodeAC: AudioContext | null = null;
let episodeDest: MediaStreamAudioDestinationNode | null = null;
let episodeSchedulerId: number | null = null;
let fxAC: AudioContext | null = null;

function getFxContext(): AudioContext | null {
  try {
    if (!fxAC || fxAC.state === 'closed') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      fxAC = new Ctx();
    }
    if (fxAC.state === 'suspended') {
      void fxAC.resume();
    }
    return fxAC;
  } catch {
    return null;
  }
}

export interface AudioSceneTiming {
  seed: number;
  strandCount: number;
  startOffset: number;
  T0: number;
  D: number;
  tEnd: number;
  total: number;
}

interface ScheduledNote {
  at: number;
  kind: 'melody' | 'bass' | 'plop' | 'sparkle';
  freq: number;
  dur: number;
  type: OscillatorType;
  vol: number;
}

export function startEpisodeAudio(
  scenes: AudioSceneTiming[],
  grandTotal: number
): MediaStreamAudioDestinationNode | null {
  stopEpisodeAudio();
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    episodeAC = new Ctx();
    const master = episodeAC.createGain();
    master.gain.value = 0.55;
    episodeDest = episodeAC.createMediaStreamDestination();
    master.connect(episodeAC.destination);
    master.connect(episodeDest);

    const ac = episodeAC;
    const t0 = ac.currentTime + 0.08;
    const baseSeed = scenes[0]?.seed ?? 7;
    const r = rng(baseSeed * 5 + 1);

    // Precompute lightweight note timeline (supports up to 30+ scenes cleanly)
    const events: ScheduledNote[] = [];
    const sc = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
    let idx = 3;
    for (let k = 0; k * 0.25 < grandTotal; k++) {
      if (k % 2 === 0 || r() > 0.45) {
        idx = clamp(idx + Math.round((r() - 0.5) * 4), 0, 7);
        events.push({
          at: k * 0.25,
          kind: 'melody',
          freq: sc[idx],
          dur: 0.22,
          type: 'triangle',
          vol: 0.15,
        });
      }
      if (k % 2 === 0) {
        events.push({
          at: k * 0.25,
          kind: 'bass',
          freq: k % 4 === 0 ? 130.8 : 196,
          dur: 0.3,
          type: 'sine',
          vol: 0.2,
        });
      }
    }

    scenes.forEach((scTiming) => {
      for (let i = 0; i < scTiming.strandCount; i++) {
        events.push({
          at: scTiming.startOffset + scTiming.T0 + i * scTiming.D + 0.8 * scTiming.D,
          kind: 'plop',
          freq: 450,
          dur: 0.14,
          type: 'sine',
          vol: 0.26,
        });
      }
      [523, 659, 784, 1046, 1318].forEach((f, i) => {
        events.push({
          at: scTiming.startOffset + scTiming.tEnd + i * 0.11,
          kind: 'sparkle',
          freq: f,
          dur: 0.38,
          type: 'triangle',
          vol: 0.22,
        });
      });
    });

    events.sort((a, b) => a.at - b.at);

    let cursor = 0;
    const LOOKAHEAD_SEC = 2.0;

    const scheduleBatch = () => {
      if (!episodeAC || episodeAC.state === 'closed') return;
      const elapsed = Math.max(0, episodeAC.currentTime - t0);
      const horizon = elapsed + LOOKAHEAD_SEC;

      while (cursor < events.length && events[cursor].at <= horizon) {
        const ev = events[cursor++];
        const startAt = t0 + ev.at;
        if (startAt < episodeAC.currentTime - 0.05) continue;

        const o = episodeAC.createOscillator();
        const g = episodeAC.createGain();
        o.type = ev.type;

        if (ev.kind === 'plop') {
          o.frequency.setValueAtTime(450, startAt);
          o.frequency.exponentialRampToValueAtTime(1100, startAt + 0.1);
          o.connect(g);
          g.connect(master);
          g.gain.setValueAtTime(0.26, startAt);
          g.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.14);
          o.start(startAt);
          o.stop(startAt + 0.2);
        } else {
          o.frequency.value = ev.freq;
          o.connect(g);
          g.connect(master);
          g.gain.setValueAtTime(0.0001, startAt);
          g.gain.exponentialRampToValueAtTime(ev.vol, startAt + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, startAt + ev.dur);
          o.start(startAt);
          o.stop(startAt + ev.dur + 0.05);
        }
      }
    };

    scheduleBatch();
    episodeSchedulerId = window.setInterval(scheduleBatch, 500);

    return episodeDest;
  } catch {
    return null;
  }
}

export function stopEpisodeAudio() {
  if (episodeSchedulerId !== null) {
    window.clearInterval(episodeSchedulerId);
    episodeSchedulerId = null;
  }
  try {
    if (episodeAC) {
      void episodeAC.close();
    }
  } catch {
    // ignore close errors
  }
  episodeAC = null;
  episodeDest = null;
}

export function playPopSound(enabled: boolean, pitchMultiplier = 1) {
  if (!enabled) return;
  const ac = getFxContext();
  if (!ac) return;
  const now = ac.currentTime;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(380 * pitchMultiplier, now);
  o.frequency.exponentialRampToValueAtTime(880 * pitchMultiplier, now + 0.09);
  g.gain.setValueAtTime(0.22, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
  o.connect(g);
  g.connect(ac.destination);
  o.start(now);
  o.stop(now + 0.14);
}

export function playGiggleSound(enabled: boolean) {
  if (!enabled) return;
  const ac = getFxContext();
  if (!ac) return;
  const now = ac.currentTime;
  const freqs = [523, 659, 587, 784, 880];
  freqs.forEach((f, idx) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f, now + idx * 0.07);
    o.frequency.exponentialRampToValueAtTime(f * 1.15, now + idx * 0.07 + 0.05);
    g.gain.setValueAtTime(0.001, now + idx * 0.07);
    g.gain.exponentialRampToValueAtTime(0.2, now + idx * 0.07 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.08);
    o.connect(g);
    g.connect(ac.destination);
    o.start(now + idx * 0.07);
    o.stop(now + idx * 0.07 + 0.09);
  });
}

export function playRewardFanfare(enabled: boolean) {
  if (!enabled) return;
  const ac = getFxContext();
  if (!ac) return;
  const now = ac.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f, now + i * 0.09);
    g.gain.setValueAtTime(0.001, now + i * 0.09);
    g.gain.exponentialRampToValueAtTime(0.22, now + i * 0.09 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.35);
    o.connect(g);
    g.connect(ac.destination);
    o.start(now + i * 0.09);
    o.stop(now + i * 0.09 + 0.38);
  });
}

export function speakScript(text: string, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const cleanText = text.replace(/\[.*?\]/g, '').replace(/TÍTULO:/g, '');
  const utter = new SpeechSynthesisUtterance(cleanText);
  utter.lang = 'pt-BR';
  utter.rate = 0.98;
  utter.pitch = 1.15;
  if (onEnd) {
    utter.onend = onEnd;
    utter.onerror = onEnd;
  }
  window.speechSynthesis.speak(utter);
  return true;
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
