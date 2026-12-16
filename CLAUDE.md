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
│   ├── ui/             # shadcn/ui のコンポーネント（CLIで追加: button / card / badge / input / textarea / label / native-select / alert）
│   ├── KanbanBoard.tsx # 3列カンバン本体（画面構成・削除確認）
│   ├── KanbanColumn.tsx # 1列分（見出し・件数・空状態・カード一覧）
│   ├── TaskCard.tsx    # タスクカード（表示/編集切替）
│   ├── TaskView.tsx    # カードの表示モード
│   ├── TaskForm.tsx    # 追加・編集共用フォーム
│   └── TaskStatusSelect.tsx # ステータス選択
├── hooks/
│   └── useTasks.ts     # タスク一覧の状態管理・CRUD
├── lib/
│   ├── supabase.ts     # Supabaseクライアント生成・環境変数取得
│   ├── tasks.ts        # tasksテーブルのCRUD（fetch/create/update/delete）
│   ├── taskStatus.ts   # ステータスの定義（statusOptions / statusDotClass）
│   └── utils.ts        # cn()（shadcn/ui 用のクラス結合。clsx + tailwind-merge）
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

## shadcn/ui

- `components.json` で設定済み（style `base-nova`、baseColor `neutral`、アイコンは `lucide-react`、CSS 変数方式）。コンポーネント基盤は **Base UI**（`@base-ui/react`）で、Radix ではない。Radix 系の知識・コードをそのまま流用しない。
- コンポーネント追加は CLI で行う: `npx shadcn@latest add <name>`（`src/components/ui/` に生成される）。手書きでコピーしない。使い方・API は Context7 MCP（`/websites/ui_shadcn`）で最新を確認する。
- 生成された `src/components/ui/*` は直接編集しない方針（スタイル調整は `className` で行う）。更新は `add` の再実行で行う。
- クラスの結合は `@/lib/utils` の `cn()` を使う。
- テーマ（色・角丸）は `src/app/globals.css` の CSS 変数（`--background` `--primary` など）で管理する。ダークモードは `.dark` クラス（`@custom-variant dark`）。
- **注意:** `shadcn init` / `add` は `globals.css` を書き換える。`@theme inline` の `--font-sans` は `var(--font-geist-sans)` を指す必要がある（`var(--font-sans)` になると自己参照でフォントが効かない）。実行後は差分を確認する。
- カンバン画面（`src/components/` 直下）は shadcn/ui のコンポーネントで構成済み。ステータス選択は既存テストが `fireEvent.change` で操作するため `NativeSelect`（ネイティブ select）を使う。アクセシビリティ上の名前（テストが依存）は「画面・コンポーネントの規約」を参照し、変えないこと。
- **注意:** `shadcn add` が生成する `ui/*` は `import { cn } from "cn"`（npm の `cn` パッケージ）になることがある。生成後は `@/lib/utils` に直す。

## Supabase

- 接続には `@supabase/supabase-js` を使う。Supabase クライアントは `src/lib/supabase.ts` の `createSupabaseClient()` で生成する（環境変数の読み取りは `getSupabaseEnv()`、未設定時は例外を投げる）。
- 環境変数のキーは `.env.example` に記載（`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`）。実際の値は `.env.local` に置く（`.gitignore` で除外済み、`.env.example` のみコミット対象）。新しい環境変数を追加したら `.env.example` にもキーを追記する。
- `src/instrumentation.ts` の `register()` で、サーバー起動時に一度だけ Supabase（`/auth/v1/health`）への接続を確認する。成功時はログを出さず、失敗時のみ `console.error` で `[supabase] 接続失敗: ...` を出す。環境変数を変更した場合は `npm run dev` の再起動が必要。
- Supabase プロジェクト（`task-kanban`、リージョン ap-northeast-1）の情報・テーブル操作は Supabase MCP（`.mcp.json`）で確認する。
- テストでは Supabase など外部依存のみモック化する（テストルール参照）。
- `tasks` テーブル（`public`）: `id uuid`(PK) / `title text`(空白のみ不可) / `description text` / `status text`(`todo` | `in_progress` | `done`、既定 `todo`) / `created_at timestamptz`。スキーマ変更は Supabase MCP の `apply_migration` で行う。
- 認証なし運用のため RLS は有効だが `anon` に全操作を許可している。**新規テーブルは RLS ポリシーに加えて `grant ... to anon` も必要**（無いと `permission denied` になる）。認証を導入する際はポリシーと権限を見直す。
- データ取得・更新は `src/lib/tasks.ts` 経由で`useTasks`（`KanbanBoard` が利用）から行う。API成功後に state を更新して一覧へ即時反映する。UIテストは `@/lib/tasks` をモックし、`tasks.ts` のテストは `@/lib/supabase` をモックする。
- `@testing-library/jest-dom` は未導入。アサーションは `toBeTruthy()` / `toBeNull()` / `textContent` など標準のマッチャーで書く。

## 画面・コンポーネントの規約

- カンバン画面は Client Component（`"use client"`）。データ取得は `KanbanBoard` が使う `useTasks` が `useEffect` で `fetchTasks()` を呼ぶ。`app/page.tsx` は同期の Server Component のまま `<KanbanBoard />` を置くだけにする（async にするとユニットテスト不可）。
- 状態更新は「API成功後に state へ反映」。失敗時は `role="alert"` でエラー表示し、一覧は変更しない。エラー文言は `タスクの取得/追加/更新/削除に失敗しました`、タイトル未入力は `タイトルを入力してください`（`tasks.ts` と `TaskForm` の両方で検証）。
- 削除は `window.confirm` で確認してから実行する（キャンセル時は何もしない）。
- アクセシビリティ上の名前はテストが依存している: 各列は `<section aria-label="Todo|In Progress|Done">`、カードは `<article aria-label={title}>`、フォームは `<form aria-label="タスクを追加">` / `「{title}を編集」`、ボタンは `追加` `編集` `保存` `キャンセル` `削除`。変更する場合はテストも同時に更新する。
- ステータスの選択肢は `lib/taskStatus.ts` の `statusOptions` が唯一の定義元（列の見出しにも使用）。ステータスを増やす場合は DB の check 制約（`apply_migration`）、`types/task.ts`、`statusOptions` を揃えて変更する。
- ドラッグ&ドロップ、認証、並び替えは未実装（一覧は `created_at` 昇順）。

## デザインルール

- **部品は shadcn/ui を使う**: ボタン・入力・カード・バッジ・アラートなどは `src/components/ui/` のコンポーネントを使い、素の `<button>` / `<input>` に Tailwind を直書きしない。必要な部品は `npx shadcn@latest add` で追加する。
- **色は意味のあるテーマ変数で指定する**: `bg-background` `bg-muted` `text-muted-foreground` `text-destructive` `border-border` など。`zinc-*` などの固定色は使わない。例外はステータス色のみ（`lib/taskStatus.ts` の `statusDotClass`: Todo=slate / In Progress=amber / Done=emerald）。ステータスを増やしたら色も追加する。
- **ボタンの使い分け**: 主操作（追加・保存）は `default`、キャンセル・編集は `outline`、削除は `destructive`。カード内は `size="sm"`。
- **アイコン**: `lucide-react` のみ。ボタン内は `data-icon="inline-start"` + `aria-hidden="true"` を付け、ボタンのアクセシブル名（テキスト）は変えない。アイコンのみのボタンは作らない。
- **カード・列**: カードは `Card`（一覧内は `size="sm"`、`shadow-sm`、hover で `shadow-md`）。列は `rounded-2xl bg-muted/60` の面に、ステータス色のドット・見出し・件数 `Badge` を並べる。空状態は破線ボーダー + `text-muted-foreground`。
- **フォーム**: `Label` の `htmlFor` と入力の `id`（`useId()` で生成）を対応させる。エラーは `role="alert"` で表示し、入力には `aria-invalid` を付ける。ステータス選択はネイティブ select（`NativeSelect`）。
- **レイアウト**: コンテンツ幅は `max-w-6xl`、余白は Tailwind のスペーシング（`gap-3` `gap-4` `gap-8` など）、列は `md:grid-cols-3`、モバイルは縦積み。画面側の余白は `px-4 sm:px-6`。
- **ダークモード**: テーマ変数を使えば自動で追従するため、`dark:` の個別指定は原則書かない。
- **確認**: デザインを変更したら Playwright MCP でデスクトップ幅とモバイル幅（375px）のスクリーンショットを撮って確認する。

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