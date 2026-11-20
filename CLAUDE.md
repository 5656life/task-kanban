# task-kanban

## プロジェクト概要
タスク管理カンバン。タスクの追加・編集・削除・一覧表示とステータス管理（Todo / In Progress / Done）ができる。
Next.js + Supabaseで構築し、Vercelにデプロイする

## 技術スタック
- Next.js（App Router）
- TypeScript
- Supabase（データベース）
- Vitest + Testing Library（テスト）
- Vercel（デプロイ）

## ディレクトリ構成
```
src/
└── app/            # ページとレイアウト
    ├── globals.css # グローバルスタイル
    ├── layout.tsx  # 共通レイアウト
    └── page.tsx    # トップページ
```

## 重要: Next.js のバージョンについて

`AGENTS.md` にある通り、このプロジェクトの Next.js (16.4.6) は学習済みの知識と異なる破壊的変更を含む。コードを書く前に `node_modules/next/dist/docs/` 内の該当ガイド（App Router は `01-app/`）を読み、非推奨の警告に従うこと。

## コマンド

- `npm run dev` — 開発サーバー起動 (http://localhost:3000)
- `npm run build` / `npm start` — 本番ビルド / 起動
- `npm run lint` — ESLint (`eslint-config-next` の core-web-vitals + typescript)
- `npm test` — Vitest を watch モードで実行
- `npm run test:run` — Vitest を1回だけ実行
- 単一テスト: `npx vitest run __tests__/page.test.tsx`、テスト名で絞る場合は `npx vitest run -t "テスト名"`

## アーキテクチャ・設定の要点

- `next.config.ts` で `cacheComponents` と `partialPrefetching` を有効化している。キャッシュ・データ取得の挙動は従来の Next.js と異なるため、関連ドキュメントを確認してから実装する。
- Tailwind CSS v4 を Turbopack ローダー (`@tailwindcss/turbopack`) 経由で `*.css` に適用している（`next.config.ts` の `turbopack.rules`）。PostCSS 設定ファイルはない。
- パスエイリアス: `@/*` → `src/*` (`tsconfig.json`)。

## テスト

- Vitest + React Testing Library + jsdom。設定は `vitest.config.mts`（`vite-tsconfig-paths` により `@/` エイリアスが使える）。
- テストの対象は `src/**/*.test.{ts,tsx}` と `__tests__/**/*.test.{ts,tsx}`。
- Vitest は `async` Server Component をサポートしない。そのようなコンポーネントは E2E テストで検証する（同期コンポーネントのみユニットテスト可能）。

## コーディングルール
- 変更後は必ず `npm test` でテストが通ることを確認してください
- 変更は1つの関心ごとに絞り、小さい単位で行って下さい
- 提示された範囲以外のコードを変更しないでください

## コーディング規約
- コンポーネントは関数コンポーネントで記述してください
- 変数名・関数名はキャメルケースで書いてください
- コミットメッセージは日本語で書いてください

## テストルール
- 網羅性: 正常系・異常系・境界値を検討してください
- 可読性: テスト名に条件と期待する結果を明示してください
- 保守性: 実装の内部構造ではなくユーザーから見た振る舞いをテストしてください
- 独立性: テスト間で状態を共有しないでください
- 状態遷移: 画面遷移の順方向・逆方法を検証してください
- モック方針: 外部依存のみモック化してください

## 禁止事項
- console.logを本番コードに残さないでください
- 既存のテストを削除しないでください
- any型を使用しないでください

## MCP活用ルール
- Next.js・Supabase・Vitestなどの最新仕様はContext7 MCPを使って公式ドキュメントを確認してください