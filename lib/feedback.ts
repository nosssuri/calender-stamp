// スタンプを押したときの触覚・音のフィードバック。
// すべてブラウザ専用なので、呼び出し側は必ずイベントハンドラ内から使う。

const MUTED_KEY = "stamp-calendar:muted";

let audioContext: AudioContext | null = null;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const mutedListeners = new Set<() => void>();

export function isMuted(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(MUTED_KEY) === "1";
}

export function setMuted(muted: boolean) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MUTED_KEY, muted ? "1" : "0");
  for (const listener of mutedListeners) listener();
}

/** useSyncExternalStore 用。他タブでの変更にも追従する。 */
export function subscribeMuted(onStoreChange: () => void) {
  mutedListeners.add(onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    mutedListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function vibrate(pattern: number | number[]) {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  navigator.vibrate(pattern);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  // ユーザー操作前に生成された場合はここで復帰させる
  if (audioContext.state === "suspended") {
    void audioContext.resume();
  }
  return audioContext;
}

/** 押印の「トン」。低音のアタックに紙の擦れノイズを重ねている。 */
export function playStampSound() {
  if (isMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const thump = ctx.createOscillator();
  thump.type = "sine";
  thump.frequency.setValueAtTime(240, now);
  thump.frequency.exponentialRampToValueAtTime(60, now + 0.14);

  const thumpGain = ctx.createGain();
  thumpGain.gain.setValueAtTime(0.0001, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.32, now + 0.008);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

  thump.connect(thumpGain).connect(ctx.destination);
  thump.start(now);
  thump.stop(now + 0.22);

  const noiseLength = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < noiseLength; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / noiseLength);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.value = 1800;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.14, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

  noise.connect(bandpass).connect(noiseGain).connect(ctx.destination);
  noise.start(now);
}

/** 取り消しの「ポッ」。押印より軽く、短く。 */
export function playUnstampSound() {
  if (isMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.09);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.12, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.14);
}

/** 節目を達成したときのきらめき。紙吹雪に重ねる。 */
export function playCelebrationSound() {
  if (isMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // C-E-G-C のアルペジオ
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    const start = now + index * 0.07;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.16, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);

    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.32);
  });
}
