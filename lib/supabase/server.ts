import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

import { SUPABASE_PUBLIC_KEY, SUPABASE_URL, assertSupabaseEnv } from "./env";

export async function createClient() {
  // cookies() を先に await して動的レンダリングを確定させる（ビルド時のプリレンダーを避ける）
  const cookieStore = await cookies();
  assertSupabaseEnv();

  return createServerClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Component からは Cookie を書けない。
          // セッションの更新は middleware 側で行うため無視してよい。
        }
      },
    },
  });
}
