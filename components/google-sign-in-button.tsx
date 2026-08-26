"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function GoogleSignInButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) throw error;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ログインを開始できませんでした");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button onClick={signIn} disabled={loading} size="lg" className="w-full">
        {loading ? "リダイレクト中…" : "Google でログイン"}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
