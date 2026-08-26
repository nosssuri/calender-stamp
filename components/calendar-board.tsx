"use client";

import { useMemo, useOptimistic, useRef, useState, useTransition } from "react";
import Link from "next/link";

import { toggleStamp } from "@/app/actions";
import { ClickSpark, type ClickSparkHandle } from "@/components/click-spark";
import { CountUp } from "@/components/count-up";
import { SoundToggle } from "@/components/sound-toggle";
import { Button } from "@/components/ui/button";
import { celebrate, isMilestone } from "@/lib/celebrate";
import { addMonths, buildMonthGrid, monthLabel, monthOf, WEEKDAY_LABELS } from "@/lib/date";
import { playStampSound, playUnstampSound, vibrate } from "@/lib/feedback";
import { computeStreaks } from "@/lib/streak";
import { cn } from "@/lib/utils";

type Props = {
  month: string;
  today: string;
  stamps: string[];
};

export function CalendarBoard({ month, today, stamps }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [justStamped, setJustStamped] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const sparkRef = useRef<ClickSparkHandle>(null);
  const [optimisticStamps, toggleOptimistic] = useOptimistic(
    stamps,
    (current: string[], date: string) =>
      current.includes(date) ? current.filter((d) => d !== date) : [...current, date],
  );

  const stampedSet = useMemo(() => new Set(optimisticStamps), [optimisticStamps]);
  const streaks = useMemo(() => computeStreaks(optimisticStamps, today), [optimisticStamps, today]);
  const monthCount = useMemo(
    () => optimisticStamps.filter((d) => monthOf(d) === month).length,
    [optimisticStamps, month],
  );
  const cells = useMemo(() => buildMonthGrid(month), [month]);

  const currentMonth = monthOf(today);

  function onToggle(date: string, clientX: number, clientY: number) {
    const willStamp = !stampedSet.has(date);
    setError(null);

    if (willStamp) {
      sparkRef.current?.sparkAt(clientX, clientY);
      setJustStamped(date);
      playStampSound();
      vibrate(12);

      // 楽観的な結果から次の連続日数を先に求め、節目なら紙吹雪を出す
      const nextStreak = computeStreaks([...optimisticStamps, date], today).current;
      if (isMilestone(nextStreak)) void celebrate();
    } else {
      setJustStamped(null);
      playUnstampSound();
      vibrate(6);
    }

    startTransition(async () => {
      toggleOptimistic(date);
      const result = await toggleStamp(date);
      if (!result.ok) {
        setError(result.error);
        setJustStamped(null);
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-3">
        <Stat label="今月" value={monthCount} unit="個" />
        <Stat label="連続" value={streaks.current} unit="日" highlight />
        <Stat label="最長" value={streaks.longest} unit="日" />
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <Button variant="ghost" size="icon-sm" asChild aria-label="前の月">
            <Link href={`/?m=${addMonths(month, -1)}`}>‹</Link>
          </Button>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tabular-nums">{monthLabel(month)}</h2>
            {month !== currentMonth && (
              <Link
                href="/"
                className="text-xs text-muted-foreground underline-offset-4 hover:underline"
              >
                今月へ
              </Link>
            )}
          </div>
          <Button variant="ghost" size="icon-sm" asChild aria-label="次の月">
            <Link href={`/?m=${addMonths(month, 1)}`}>›</Link>
          </Button>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2">
          {WEEKDAY_LABELS.map((label, index) => (
            <div
              key={label}
              className={cn(
                "py-1 text-center text-[11px] font-medium",
                index === 5 && "text-sky-600 dark:text-sky-400",
                index === 6 && "text-rose-600 dark:text-rose-400",
                index < 5 && "text-muted-foreground",
              )}
            >
              {label}
            </div>
          ))}
        </div>

        <ClickSpark ref={sparkRef}>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {cells.map((cell, index) => {
              if (!cell) return <div key={`pad-${index}`} aria-hidden />;

              const stamped = stampedSet.has(cell.date);
              const isToday = cell.date === today;
              const isFuture = cell.date > today;
              const isFresh = justStamped === cell.date;

              return (
                <button
                  key={cell.date}
                  type="button"
                  disabled={isFuture}
                  onClick={(event) => onToggle(cell.date, event.clientX, event.clientY)}
                  aria-pressed={stamped}
                  aria-label={`${cell.day}日${stamped ? "（スタンプ済み）" : ""}`}
                  className={cn(
                    "relative flex aspect-square items-center justify-center rounded-xl border text-sm transition-all",
                    "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                    isFuture
                      ? "cursor-not-allowed border-transparent text-muted-foreground/40"
                      : "cursor-pointer border-border/70 hover:border-foreground/30 hover:bg-muted active:scale-95",
                    isToday && !stamped && "border-primary/60 ring-2 ring-primary/20",
                    stamped && "border-transparent hover:bg-transparent",
                  )}
                >
                  {stamped ? (
                    <>
                      {isFresh && (
                        <span
                          aria-hidden
                          className="animate-stamp-ring pointer-events-none absolute inset-0 rounded-full border-2 border-rose-500/70"
                          onAnimationEnd={() => setJustStamped(null)}
                        />
                      )}
                      <span
                        className={cn(
                          "flex size-full -rotate-6 items-center justify-center rounded-full",
                          "bg-rose-500/15 text-rose-600 dark:bg-rose-400/20 dark:text-rose-300",
                          "border-2 border-rose-500/70 dark:border-rose-400/70",
                          "text-[10px] font-bold tracking-tight sm:text-xs",
                          isFresh && "animate-stamp-in",
                        )}
                      >
                        <span className="tabular-nums">{cell.day}</span>
                      </span>
                    </>
                  ) : (
                    <span className="tabular-nums">{cell.day}</span>
                  )}
                </button>
              );
            })}
          </div>
        </ClickSpark>
      </div>

      {error && (
        <p role="alert" className="text-center text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-col items-center gap-2">
        <p className="text-center text-xs text-muted-foreground">
          日付をタップするとスタンプ。もう一度タップで取り消せます。
        </p>
        <SoundToggle />
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  unit,
  highlight,
}: {
  label: string;
  value: number;
  unit: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card px-3 py-3 text-center shadow-sm",
        highlight && "border-rose-500/30 bg-rose-500/5",
      )}
    >
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-xl font-semibold tabular-nums">
        <CountUp value={value} />
        <span className="ml-0.5 text-xs font-normal text-muted-foreground">{unit}</span>
      </div>
    </div>
  );
}
