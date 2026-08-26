"use client";

import { useSyncExternalStore } from "react";

import { isMuted, setMuted, subscribeMuted } from "@/lib/feedback";

export function SoundToggle() {
  // localStorage はサーバーで読めないので、サーバー側スナップショットは常に「音オン」
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => false);

  return (
    <button
      type="button"
      onClick={() => setMuted(!muted)}
      aria-pressed={muted}
      className="cursor-pointer text-xs text-muted-foreground underline-offset-4 hover:underline"
    >
      {muted ? "🔇 音オフ" : "🔊 音オン"}
    </button>
  );
}
