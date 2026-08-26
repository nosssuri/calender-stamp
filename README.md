# スタンプカレンダー

カレンダーの日付をタップして 1 日 1 個スタンプを押す、習慣記録アプリ。
もう一度タップすれば取り消せます。連続日数（現在／最長）も表示します。

- **フロント / サーバー**: Next.js 16 (App Router) + React 19 + TypeScript
- **UI**: Tailwind CSS v4 + shadcn/ui
- **DB / 認証**: Supabase（Postgres + Row Level Security + Google OAuth）
- **ホスティング**: Vercel

## セットアップ

### 1. 依存関係

```bash
npm install
```

### 2. 環境変数

Vercel の Supabase インテグレーションを使っている場合:

```bash
vercel link
vercel env pull
```

手動の場合は `.env.local.example` をコピーして `.env.local` を作り、
Supabase Dashboard → Project Settings → API の値を入れる。

| 変数 | 用途 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase プロジェクトの URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 公開用の anon キー |

`SUPABASE_SERVICE_ROLE_KEY` はこのアプリでは使いません（すべて RLS 経由でアクセスします）。

### 3. データベース

`supabase/schema.sql` を Supabase Dashboard の SQL Editor で実行する。
`stamps` テーブルと RLS ポリシーが作られます。

### 4. Google ログインの設定

1. **Google Cloud Console** → 「API とサービス」→「認証情報」→ OAuth 2.0 クライアント ID（ウェブアプリケーション）を作成
   - 承認済みのリダイレクト URI: `https://<project-ref>.supabase.co/auth/v1/callback`
2. **Supabase Dashboard** → Authentication → Sign In / Providers → Google を有効化し、Client ID と Client Secret を貼る
3. **Supabase Dashboard** → Authentication → URL Configuration
   - Site URL: 本番の URL
   - Redirect URLs: `http://localhost:3000/**` と `https://<本番ドメイン>/**`

### 5. 起動

```bash
npm run dev
```

## デプロイ

```bash
vercel deploy --prod
```

## 構成

```
app/
  page.tsx                カレンダー本体（Server Component）
  actions.ts              toggleStamp Server Action
  login/page.tsx          ログイン画面
  auth/callback/route.ts  OAuth コールバック
  auth/signout/route.ts   ログアウト
components/
  calendar-board.tsx      月グリッド + 楽観的更新 + 統計
  google-sign-in-button.tsx
lib/
  date.ts                 Asia/Tokyo 基準の日付ユーティリティ
  streak.ts               連続日数の計算
  supabase/               ブラウザ / サーバー / proxy 用クライアント
proxy.ts                  リクエストごとのセッション更新
supabase/schema.sql       テーブルと RLS ポリシー
```

## 仕様メモ

- 「今日」は常に **Asia/Tokyo** 基準で判定する。サーバーの TZ に影響されない。
- 1 日 1 個は `unique (user_id, stamped_on)` で DB 側でも保証している。
- 未来の日付にはスタンプできない（UI で無効化し、Server Action 側でも弾く）。
- 月の移動は `?m=YYYY-MM` クエリ。URL を共有・リロードしてもその月が開く。
