"use client";

import { useEffect, useRef, useState } from "react";

import { prefersReducedMotion } from "@/lib/feedback";
import { cn } from "@/lib/utils";

const DURATION = 420;

/** 値が変わったときに数字が弾みながら追いつく表示。 */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const [display, setDisplay] = useState(value);
  // アニメーションの開始値。描画中は触らず、フレーム内でだけ更新する
  const displayRef = useRef(value);

  useEffect(() => {
    const from = displayRef.current;
    if (from === value) return;

    const duration = prefersReducedMotion() ? 0 : DURATION;
    let animationId = 0;
    let startTime: number | null = null;

    const step = (timestamp: number) => {
      startTime ??= timestamp;
      const progress = duration === 0 ? 1 : Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const next = Math.round(from + (value - from) * eased);
      displayRef.current = next;
      setDisplay(next);
      if (progress < 1) animationId = requestAnimationFrame(step);
    };

    animationId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationId);
  }, [value]);

  return (
    // key を目標値にすることで、値が変わるたびに pop アニメーションが再生される
    <span key={value} className={cn("animate-count-pop inline-block tabular-nums", className)}>
      {display}
    </span>
  );
}
