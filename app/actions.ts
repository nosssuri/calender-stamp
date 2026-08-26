"use server";

import { revalidatePath } from "next/cache";

import { isDateString, today } from "@/lib/date";
import { createClient } from "@/lib/supabase/server";

export type ToggleResult = { ok: true; stamped: boolean } | { ok: false; error: string };

/** 指定日のスタンプをトグルする。押されていなければ押し、押してあれば取り消す。 */
export async function toggleStamp(date: string): Promise<ToggleResult> {
  if (!isDateString(date)) {
    return { ok: false, error: "日付が不正です" };
  }
  if (date > today()) {
    return { ok: false, error: "未来の日付にはスタンプできません" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "ログインが必要です" };
  }

  const { data: existing, error: selectError } = await supabase
    .from("stamps")
    .select("id")
    .eq("user_id", user.id)
    .eq("stamped_on", date)
    .maybeSingle();

  if (selectError) {
    return { ok: false, error: "スタンプの取得に失敗しました" };
  }

  if (existing) {
    const { error } = await supabase.from("stamps").delete().eq("id", existing.id);
    if (error) return { ok: false, error: "スタンプの取り消しに失敗しました" };
    revalidatePath("/");
    return { ok: true, stamped: false };
  }

  const { error } = await supabase
    .from("stamps")
    .insert({ user_id: user.id, stamped_on: date });

  // 23505 = unique 制約違反。二重送信なので押された状態として扱う。
  if (error && error.code !== "23505") {
    return { ok: false, error: "スタンプの保存に失敗しました" };
  }

  revalidatePath("/");
  return { ok: true, stamped: true };
}
