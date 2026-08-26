import { playCelebrationSound, prefersReducedMotion } from "./feedback";

// 節目の連続日数。これ以降は 100 日ごと。
const MILESTONES = [3, 7, 14, 21, 30, 50, 100];

export function isMilestone(streak: number): boolean {
  if (MILESTONES.includes(streak)) return true;
  return streak > 100 && streak % 100 === 0;
}

/** 紙吹雪。canvas-confetti は動的 import して初期バンドルから外す。 */
export async function celebrate() {
  playCelebrationSound();
  if (prefersReducedMotion()) return;

  const confetti = (await import("canvas-confetti")).default;
  const colors = ["#f43f5e", "#fb7185", "#fda4af", "#fbbf24", "#ffffff"];

  confetti({ particleCount: 70, spread: 70, origin: { y: 0.62 }, colors, scalar: 0.9 });
  window.setTimeout(() => {
    confetti({ particleCount: 40, spread: 100, origin: { x: 0.2, y: 0.6 }, colors, scalar: 0.8 });
    confetti({ particleCount: 40, spread: 100, origin: { x: 0.8, y: 0.6 }, colors, scalar: 0.8 });
  }, 140);
}
