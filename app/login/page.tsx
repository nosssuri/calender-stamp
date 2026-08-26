import Link from "next/link";
import { redirect } from "next/navigation";

import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { createClient } from "@/lib/supabase/server";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/");

  const params = await searchParams;
  const failed = params.error === "auth";

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-8 px-6 py-16 text-center">
      <div className="space-y-3">
        <div className="mx-auto flex size-16 -rotate-6 items-center justify-center rounded-full border-2 border-rose-500/70 bg-rose-500/10 text-2xl">
          ◎
        </div>
        <h1 className="text-2xl font-semibold">スタンプカレンダー</h1>
        <p className="text-sm text-muted-foreground">
          1 日 1 個スタンプを押して、続けた日数を記録しよう。
        </p>
      </div>

      <div className="w-full space-y-3">
        <GoogleSignInButton />
        {failed && (
          <p role="alert" className="text-sm text-destructive">
            ログインに失敗しました。もう一度お試しください。
          </p>
        )}
      </div>

      <footer className="flex items-center gap-4 text-xs text-muted-foreground">
        <Link href="/privacy" className="underline-offset-4 hover:underline">
          プライバシーポリシー
        </Link>
        <Link href="/terms" className="underline-offset-4 hover:underline">
          利用規約
        </Link>
      </footer>
    </main>
  );
}
