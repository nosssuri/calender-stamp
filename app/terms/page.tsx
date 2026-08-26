import type { Metadata } from "next";

import { LegalLayout, List, Section } from "@/components/legal-layout";

export const metadata: Metadata = {
  title: "利用規約 | スタンプカレンダー",
  description: "スタンプカレンダーを利用するうえでの条件",
};

const CONTACT_URL = "https://github.com/nosssuri/calender-stamp/issues";

export default function TermsPage() {
  return (
    <LegalLayout title="利用規約" updatedAt="2026年8月26日">
      <p className="text-muted-foreground">
        この利用規約（以下「本規約」）は、スタンプカレンダー（以下「本サービス」）の利用条件を定めるものです。
        本サービスを利用した時点で、本規約に同意したものとみなします。
      </p>

      <Section heading="1. 本サービスについて">
        <p>
          本サービスは、カレンダーに 1 日 1 個スタンプを押して習慣を記録するためのアプリです。
          個人が趣味で運営しており、無償で提供しています。
        </p>
      </Section>

      <Section heading="2. アカウント">
        <p>
          本サービスの利用には Google アカウントによるログインが必要です。
          アカウントの管理はご自身の責任で行ってください。
        </p>
      </Section>

      <Section heading="3. 禁止事項">
        <p>本サービスの利用にあたり、次の行為を禁止します。</p>
        <List
          items={[
            "法令または公序良俗に反する行為",
            "本サービスの運営を妨害する行為、過度な負荷をかける行為",
            "他の利用者のデータへ不正にアクセスしようとする行為",
            "本サービスを解析・改変して不正に利用する行為",
          ]}
        />
      </Section>

      <Section heading="4. 免責事項">
        <p>
          本サービスは現状有姿で提供されます。運営者は、本サービスの完全性、正確性、
          継続性について保証せず、利用によって生じた損害について責任を負いません。
        </p>
        <p>
          障害や設定変更によって記録が失われる可能性があります。重要な記録は別途控えを取ってください。
        </p>
      </Section>

      <Section heading="5. サービスの変更・終了">
        <p>
          運営者は、事前の予告なく本サービスの内容を変更し、または提供を終了することがあります。
        </p>
      </Section>

      <Section heading="6. 本規約の変更">
        <p>
          本規約を変更する場合は、このページを更新し、最終更新日を改めます。
        </p>
      </Section>

      <Section heading="7. 準拠法">
        <p>本規約は日本法に準拠して解釈されます。</p>
      </Section>

      <Section heading="8. お問い合わせ">
        <p>
          本サービスに関するお問い合わせは、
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
