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
├── app/                # ページとレイアウト
│   ├── globals.css     # グローバルスタイル
│   ├── layout.tsx      # 共通レイアウト
│   └── page.tsx        # トップページ
├── components/
│   ├── KanbanBoard.tsx # 3列カンバン本体（状態管理・CRUD・削除確認）
│   ├── TaskCard.tsx    # タスクカード（表示/編集切替）
│   └── TaskForm.tsx    # 追加・編集共用フォーム
├── lib/
│   ├── supabase.ts     # Supabaseクライアント生成・環境変数取得
│   └── tasks.ts        # tasksテーブルのCRUD（fetch/create/update/delete）
├── types/
│   └── task.ts         # Task / TaskInput / TaskStatus
└── instrumentation.ts  # サーバー起動時のSupabase接続確認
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

## Supabase

- 接続には `@supabase/supabase-js` を使う。Supabase クライアントは `src/lib/supabase.ts` の `createSupabaseClient()` で生成する（環境変数の読み取りは `getSupabaseEnv()`、未設定時は例外を投げる）。
- 環境変数のキーは `.env.example` に記載（`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`）。実際の値は `.env.local` に置く（`.gitignore` で除外済み、`.env.example` のみコミット対象）。新しい環境変数を追加したら `.env.example` にもキーを追記する。
- `src/instrumentation.ts` の `register()` で、サーバー起動時に一度だけ Supabase（`/auth/v1/health`）への接続を確認する。成功時はログを出さず、失敗時のみ `console.error` で `[supabase] 接続失敗: ...` を出す。環境変数を変更した場合は `npm run dev` の再起動が必要。
- Supabase プロジェクト（`task-kanban`、リージョン ap-northeast-1）の情報・テーブル操作は Supabase MCP（`.mcp.json`）で確認する。
- テストでは Supabase など外部依存のみモック化する（テストルール参照）。
- `tasks` テーブル（`public`）: `id uuid`(PK) / `title text`(空白のみ不可) / `description text` / `status text`(`todo` | `in_progress` | `done`、既定 `todo`) / `created_at timestamptz`。スキーマ変更は Supabase MCP の `apply_migration` で行う。
- 認証なし運用のため RLS は有効だが `anon` に全操作を許可している。**新規テーブルは RLS ポリシーに加えて `grant ... to anon` も必要**（無いと `permission denied` になる）。認証を導入する際はポリシーと権限を見直す。
- データ取得・更新は `src/lib/tasks.ts` 経由でクライアントコンポーネント（`KanbanBoard`）から行う。API成功後に state を更新して一覧へ即時反映する。UIテストは `@/lib/tasks` をモックし、`tasks.ts` のテストは `@/lib/supabase` をモックする。
- `@testing-library/jest-dom` は未導入。アサーションは `toBeTruthy()` / `toBeNull()` / `textContent` など標準のマッチャーで書く。

## 画面・コンポーネントの規約

- カンバン画面は Client Component（`"use client"`）。データ取得は `KanbanBoard` が `useEffect` で `fetchTasks()` を呼ぶ。`app/page.tsx` は同期の Server Component のまま `<KanbanBoard />` を置くだけにする（async にするとユニットテスト不可）。
- 状態更新は「API成功後に state へ反映」。失敗時は `role="alert"` でエラー表示し、一覧は変更しない。エラー文言は `タスクの取得/追加/更新/削除に失敗しました`、タイトル未入力は `タイトルを入力してください`（`tasks.ts` と `TaskForm` の両方で検証）。
- 削除は `window.confirm` で確認してから実行する（キャンセル時は何もしない）。
- アクセシビリティ上の名前はテストが依存している: 各列は `<section aria-label="Todo|In Progress|Done">`、カードは `<article aria-label={title}>`、フォームは `<form aria-label="タスクを追加">` / `「{title}を編集」`、ボタンは `追加` `編集` `保存` `キャンセル` `削除`。変更する場合はテストも同時に更新する。
- ステータスの選択肢は `TaskForm.tsx` の `statusOptions` が唯一の定義元（列の見出しにも使用）。ステータスを増やす場合は DB の check 制約（`apply_migration`）、`types/task.ts`、`statusOptions` を揃えて変更する。
- ドラッグ&ドロップ、認証、並び替えは未実装（一覧は `created_at` 昇順）。

## テスト

- Vitest + React Testing Library + jsdom。各テストの先頭で `cleanup()` と `vi.resetAllMocks()` を行い、テスト間で状態を共有しない（モックのデフォルト実装は `beforeEach` で再設定する）。設定は `vitest.config.mts`（`vite-tsconfig-paths` により `@/` エイリアスが使える）。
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