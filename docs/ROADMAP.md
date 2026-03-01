# AI Craft - ToBe実装ロードマップ

最終更新: 2026-03-02

---

## 進捗状況

- ✅ **Phase A**: 既存プロジェクト統合（スキャナー→Chat接続）
- ✅ **Phase B**: データベース永続化（プロジェクト保存/読込）
- ✅ **Phase C**: 実装ガイド生成
- ⏳ **Phase D**: モノレポ + CLI（未着手）

---

## Context

PROJECT_SPEC.mdの元々の計画に対して、Phase 5（実装ガイド生成）とPhase 6（モノレポ+CLI）が未実装。
さらに、Phase 3で作成したスキャナー基盤がPhase 4のChat APIに接続されておらず、
**「既存プロジェクトを読み込んでAIが理解する」というコア機能が動いていない**。

パーツは揃っているが繋がっていない状態を、段階的に接続・拡張していく。

---

## 実装順序の全体像

```
Phase A: 既存プロジェクト統合（スキャナー→Chat接続）  ✅ 完了
    ↓
Phase B: データベース永続化（プロジェクト保存/読込）  ✅ 完了
    ↓
Phase C: 実装ガイド生成（元Phase 5）  ✅ 完了
    ↓
Phase D: モノレポ + CLI（元Phase 6）← 安定後
```

---

## Phase A: 既存プロジェクト統合

**目的**: ZIPアップロード → スキャン → AIが既存デザインシステム/コンポーネントを理解してコード生成

### A-1: Upload APIエンドポイント（テスト）
- **新規**: `tests/unit/api/upload.test.ts`
- ZIPバッファ受け取り → ProjectContext返却のテスト
- **確認ポイント**: `npm test tests/unit/api/upload.test.ts` でRed確認

### A-2: Upload APIエンドポイント（実装）
- **新規**: `app/api/upload/route.ts`
- `export const runtime = 'nodejs'`（JSZipがBuffer必要）
- FormDataからZIPファイル受け取り → `scanProject(buffer)` → ProjectContext返却
- **既存活用**: `lib/scanner/index.ts`
- **確認ポイント**: テストGreen + curlで手動確認

### A-3: ProjectContext Provider（テスト）
- **新規**: `tests/unit/contexts/project-context.test.ts`
- uploadProject / clearProject の動作テスト
- **確認ポイント**: Red確認

### A-4: ProjectContext Provider（実装）
- **新規**: `lib/contexts/project-context.tsx`
- FileSystemContextとは別のContext（読み取り専用）
- `uploadProject(file)` → POST `/api/upload` → 状態保存
- `clearProject()` でリセット
- **既存参考**: `lib/contexts/file-system-context.tsx`
- **確認ポイント**: テストGreen

### A-5: システムプロンプト モジュール化（テスト）
- **新規**: `tests/unit/ai/prompts/system-prompt.test.ts`
- ProjectContext有無でプロンプトが変わることをテスト
- **確認ポイント**: Red確認

### A-6: システムプロンプト モジュール化（実装）
- **新規**: `lib/ai/prompts/system-prompt.ts`
- `app/api/chat/route.ts` からハードコードのプロンプトを抽出
- `buildSystemPrompt(projectContext?)` 関数
- **既存活用**: `lib/ai/context-builder.ts` の `buildAIContext()`
- **確認ポイント**: テストGreen

### A-7: Chat APIへのProjectContext接続
- **変更**: `app/api/chat/route.ts`
  - bodyに `projectContext` を追加で受け取る
  - `buildSystemPrompt(projectContext)` を使用
- **確認ポイント**: 既存テスト全通過 + 手動確認（ProjectContext無しで従来通り動作）

### A-8: MainLayoutでProjectContextを送信
- **変更**: `components/layout/main-layout.tsx`
  - `ProjectContextProvider` でラップ
  - `useChat`のbodyに `projectContext` を追加
- **確認ポイント**: `npm run dev` でアプリ起動、従来通りチャット可能

### A-9: プロジェクトローダーUI
- **新規**: `components/project-loader/project-loader.tsx`
- ZIP D&Dまたはファイル選択 → アップロード → スキャン結果表示
- **変更**: ヘッダーにアップロードボタン追加
- **確認ポイント**: ZIPアップロード→スキャン結果表示を画面で確認

### A-10: E2E動作確認
- 既存Next.jsプロジェクトのZIPを用意
- アップロード → AIにコンポーネント生成依頼 → 既存デザインシステムが反映されることを確認
- **確認ポイント**: ユーザーと一緒に動作確認

---

## Phase B: データベース永続化

**目的**: プロジェクト（VFS + ProjectContext + チャット履歴）をDB保存

### B-1: Projects API テスト
- **新規**: `tests/unit/api/projects.test.ts`
- CRUD操作のテスト
- **確認ポイント**: Red確認

### B-2: Projects API 実装（POST/GET一覧）
- **新規**: `app/api/projects/route.ts`
- `runtime = 'nodejs'`（Prisma必要）
- **既存活用**: `prisma/schema.prisma`（変更不要）、`lib/db/prisma.ts`
- **確認ポイント**: テストGreen + curlで確認

### B-3: Projects API 実装（GET/PUT/DELETE個別）
- **新規**: `app/api/projects/[id]/route.ts`
- **確認ポイント**: テストGreen

### B-4: 自動保存フック
- **新規**: `lib/hooks/use-auto-save.ts`
- AI応答完了時/定期間隔でPUT
- **確認ポイント**: チャット後にDBにデータ保存されることを確認

### B-5: プロジェクト一覧UI
- **新規**: `components/project-loader/project-list.tsx`
- **新規**: `components/project-loader/new-project-dialog.tsx`
- ヘッダーに「新規」「開く」「保存」ボタン
- **確認ポイント**: プロジェクト作成→保存→再読込で復元を確認

### B-6: E2E動作確認
- プロジェクト作成→コンポーネント生成→ブラウザリロード→復元を確認
- **確認ポイント**: ユーザーと一緒に動作確認

---

## Phase C: 実装ガイド生成（元Phase 5）

**目的**: プロトタイプから本番実装へのブリッジ
**方式**: 専用APIエンドポイント + UIボタン

### C-1: ガイドアナライザー（テスト）
- **新規**: `tests/unit/guide/analyzer.test.ts`
- **確認ポイント**: Red確認

### C-2: ガイドアナライザー（実装）
- **新規**: `lib/guide/analyzer.ts`
- VFS内コンポーネントの依存関係・使用ライブラリ・Props型を解析
- **確認ポイント**: テストGreen

### C-3: タスクジェネレーター（テスト）
- **新規**: `tests/unit/guide/task-generator.test.ts`
- **確認ポイント**: Red確認

### C-4: タスクジェネレーター（実装）
- **新規**: `lib/guide/task-generator.ts`
- 解析結果 → ステップバイステップの実装タスクリスト（各タスクにAIプロンプト付き）
- **確認ポイント**: テストGreen

### C-5: テンプレートシステム
- **新規**: `lib/guide/templates/` 配下
  - `overview.ts`, `technical-specs.ts`, `data-requirements.ts`
  - `task-list.ts`, `test-requirements.ts`
- **確認ポイント**: ユニットテスト通過

### C-6: ガイドジェネレーター + API
- **新規**: `lib/guide/generator.ts`（オーケストレーション）
- **新規**: `app/api/guide/route.ts`
  - POST: `{ files, projectContext?, messages? }` → `{ guide: string }`
- Claude APIでナラティブ部分生成 + プログラムで技術詳細生成 → テンプレート結合
- **確認ポイント**: APIにリクエスト送信→Markdown取得

### C-7: ガイドエクスポートUI
- **新規**: `components/guide/guide-export-button.tsx`
- 生成 → プレビュー → Markdownダウンロード
- **確認ポイント**: ボタン押下→ガイドMarkdownダウンロード

### C-8: E2E動作確認
- コンポーネント生成→ガイド生成→内容がプロトタイプを正確に反映することを確認
- **確認ポイント**: ユーザーと一緒に品質確認

---

## Phase D: モノレポ + CLI（元Phase 6）

**タイミング**: Phase A-Cが安定した後（v1.0.0目標）

### D-1: モノレポセットアップ
- npm workspaces or turborepo
- `packages/core/`, `packages/web/`, `packages/cli/`

### D-2: コアパッケージ抽出
- `lib/fs/`, `lib/scanner/`, `lib/ai/`, `lib/guide/` → `packages/core/src/`

### D-3: CLIツール
- `npx @ai-craft/cli scan <dir>` - ローカルプロジェクト直接スキャン
- `npx @ai-craft/cli dev` - ローカル開発サーバー起動

---

## 技術的制約

| 制約 | 対応 |
|------|------|
| Edge RuntimeではBuffer/Prisma使用不可 | Upload API・Projects APIは `runtime = 'nodejs'` |
| Chat APIはEdge Runtime維持 | ストリーミング性能のため変更しない |
| ProjectContextは読み取り専用 | FileSystemContextとは別Provider |

## 検証方法（各ステップ共通）

1. `npm test` で該当テスト通過
2. `npm run build` でビルド成功（Phase完了時）
3. 手動テスト（各ステップの「確認ポイント」に従う）
