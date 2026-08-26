import Image from "next/image";
import { redirect } from "next/navigation";

import { CalendarBoard } from "@/components/calendar-board";
import { Button } from "@/components/ui/button";
import { addDays, isMonthString, monthEnd, monthOf, monthStart, today } from "@/lib/date";
import { createClient } from "@/lib/supabase/server";

// 連続日数の計算に使う過去のさかのぼり日数
const STREAK_WINDOW_DAYS = 400;

export default async function Page({ searchParams }: PageProps<"/">) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const params = await searchParams;
  const requested = typeof params.m === "string" ? params.m : undefined;
  const todayDate = today();
  const month = requested && isMonthString(requested) ? requested : monthOf(todayDate);

  // 表示中の月と、連続日数の計算に必要な直近の期間をまとめて 1 回で取得する
  const windowStart = addDays(todayDate, -STREAK_WINDOW_DAYS);
  const rangeStart = monthStart(month) < windowStart ? monthStart(month) : windowStart;
  const rangeEnd = monthEnd(month) > todayDate ? monthEnd(month) : todayDate;

  const { data, error } = await supabase
    .from("stamps")
    .select("stamped_on")
    .gte("stamped_on", rangeStart)
    .lte("stamped_on", rangeEnd);

  const stamps = (data ?? []).map((row) => row.stamped_on as string);
  const avatarUrl = user.user_metadata?.avatar_url as string | undefined;
  const displayName =
    (user.user_metadata?.full_name as string | undefined) ?? user.email ?? "ユーザー";

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-8">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold">スタンプカレンダー</h1>
          <p className="truncate text-xs text-muted-foreground">{displayName}</p>
        </div>
        <div className="flex items-center gap-2">
          {avatarUrl && (
            <Image
              src={avatarUrl}
              alt=""
              width={32}
              height={32}
              className="size-8 rounded-full border border-border"
              // Google のアバターは Referer 付きだと 403 を返すことがある
              referrerPolicy="no-referrer"
              unoptimized
            />
          )}
          <form action="/auth/signout" method="post">
            <Button type="submit" variant="ghost" size="sm">
              ログアウト
            </Button>
          </form>
        </div>
      </header>

      {error ? (
        <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          スタンプの読み込みに失敗しました。Supabase のテーブル（supabase/schema.sql）が作成されているか確認してください。
        </p>
      ) : (
        <CalendarBoard month={month} today={todayDate} stamps={stamps} />
      )}
    </main>
  );
}
