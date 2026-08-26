import { toDayNumber } from "./date";

export type Streaks = { current: number; longest: number };

/**
 * スタンプ済みの日付から連続日数を計算する。
 * 今日まだ押していなくても、昨日まで続いていれば現在の連続は途切れていない扱い。
 */
export function computeStreaks(dates: string[], today: string): Streaks {
  const numbers = [...new Set(dates)]
    .map(toDayNumber)
    .filter((n): n is number => n !== null)
    .sort((a, b) => a - b);

  if (numbers.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < numbers.length; i += 1) {
    run = numbers[i] === numbers[i - 1] + 1 ? run + 1 : 1;
    if (run > longest) longest = run;
  }

  const todayNumber = toDayNumber(today);
  let current = 0;
  if (todayNumber !== null) {
    const stamped = new Set(numbers);
    let cursor = stamped.has(todayNumber) ? todayNumber : todayNumber - 1;
    while (stamped.has(cursor)) {
      current += 1;
      cursor -= 1;
    }
  }

  return { current, longest };
}
