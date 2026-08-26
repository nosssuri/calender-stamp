import type { Metadata } from "next";

import { LegalLayout, List, Section } from "@/components/legal-layout";

export const metadata: Metadata = {
  title: "プライバシーポリシー | スタンプカレンダー",
  description: "スタンプカレンダーが取り扱う情報とその利用方法について",
};

const CONTACT_URL = "https://github.com/nosssuri/calender-stamp/issues";

export default function PrivacyPage() {
  return (
    <LegalLayout title="プライバシーポリシー" updatedAt="2026年8月26日">
      <p className="text-muted-foreground">
        スタンプカレンダー（以下「本サービス」）は、個人が趣味で運営する習慣記録アプリです。
        本サービスが取り扱う情報と、その利用方法について説明します。
      </p>

      <Section heading="1. 取得する情報">
        <p>本サービスは、次の情報のみを取得します。</p>
        <List
          items={[
            "Google アカウントの情報（メールアドレス、表示名、プロフィール画像の URL）— Google ログインを選択したときに取得します",
            "あなたがスタンプを押した日付",
            "ログイン状態を保持するための Cookie",
          ]}
        />
        <p>
          位置情報、連絡先、閲覧履歴などは取得しません。アクセス解析ツールや広告用のトラッキングも導入していません。
        </p>
      </Section>

      <Section heading="2. 利用目的">
        <p>
          取得した情報は、あなた自身の記録を保存し、あなたに表示するためだけに使用します。
          広告配信、プロファイリング、外部への販売や提供は一切行いません。
        </p>
      </Section>

      <Section heading="3. 保存場所と委託先">
        <p>データは次のサービス上に保存・処理されます。</p>
        <List
          items={[
            "Supabase（データベース。東京リージョン）— スタンプの日付とアカウント情報",
            "Vercel（ホスティング）— アプリケーションの配信",
            "Google（認証）— ログイン処理",
          ]}
        />
        <p>
          これらは本サービスを動かすために必要な委託先であり、各社のプライバシーポリシーに従って取り扱われます。
        </p>
      </Section>

      <Section heading="4. 第三者提供">
        <p>
          法令に基づく開示請求を受けた場合を除き、あなたの情報を第三者に提供することはありません。
        </p>
      </Section>

      <Section heading="5. アクセス制御">
        <p>
          データベースには行レベルセキュリティを設定しており、各ユーザーは自分のスタンプのみ読み書きできます。
          他の利用者があなたの記録を閲覧することはできません。
        </p>
      </Section>

      <Section heading="6. データの削除">
        <p>
          スタンプは、カレンダー上で日付をもう一度タップすればいつでも削除できます。
          アカウントごと削除したい場合は、下記の窓口からご連絡ください。速やかに削除します。
        </p>
      </Section>

      <Section heading="7. 未成年の利用">
        <p>
          未成年の方が利用する場合は、保護者の同意を得たうえでご利用ください。
        </p>
      </Section>

      <Section heading="8. 本ポリシーの変更">
        <p>
          内容を変更する場合は、このページを更新し、最終更新日を改めます。
        </p>
      </Section>

      <Section heading="9. お問い合わせ">
        <p>
          本サービスに関するお問い合わせやデータ削除のご依頼は、
          <a
            href={CONTACT_URL}
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline underline-offset-4"
          >
            GitHub リポジトリの Issues
          </a>
          までお願いします。
        </p>
      </Section>
    </LegalLayout>
  );
}
