# 次回の作業内容

最終更新: 2026-02-28

---

## 現在の状況

### 完了済み
- ✅ Phase 1: 基本セットアップ
- ✅ Phase 2: 仮想ファイルシステム
- ✅ Phase 3: プロジェクトスキャナー

### 次回開始位置
**Phase 4: AI統合** から開始

---

## Phase 4: AI統合（次回実施）

### 目標
Claude APIと統合し、既存プロジェクトのコンテキストを理解したコンポーネント生成を実現

### タスク一覧

#### タスク#14: Claude APIクライアント実装
**ファイル**: `lib/ai/client.ts`

**機能**:
- Vercel AI SDKを使用したClaude API連携
- ストリーミング対応
- エラーハンドリング

**実装例**:
```typescript
import { anthropic } from '@ai-sdk/anthropic'
import { streamText } from 'ai'

export async function generateComponent(prompt: string) {
  const result = await streamText({
    model: anthropic('claude-sonnet-4-5-20250929'),
    messages: [{ role: 'user', content: prompt }],
  })

  return result
}
```

#### タスク#15: コンテキストビルダー実装
**ファイル**: `lib/ai/context-builder.ts`

**機能**:
- ProjectContextからAIプロンプトを生成
- 既存デザインシステムの情報を含める
- 既存コンポーネントの情報を含める

**実装例**:
```typescript
export function buildAIContext(projectContext: ProjectContext): string {
  return `
あなたはこのプロジェクトのUIを生成します。

【既存のデザインシステム】
${formatDesignSystem(projectContext.designSystem)}

【利用可能なコンポーネント】
${formatComponents(projectContext.components)}

【参考ページ】
${formatPages(projectContext.pages)}

既存のスタイルとコンポーネントを使用して、新しいUIを生成してください。
  `
}
```

#### タスク#16: AIツール定義
**ファイル**: `lib/ai/tools/`

**必要なツール**:
1. **file-manager**: ファイル作成・編集・削除
2. **str-replace**: 文字列置換

**実装例**:
```typescript
import { tool } from 'ai'
import { z } from 'zod'

export const fileManagerTool = tool({
  description: 'Create, update, or delete files',
  parameters: z.object({
    action: z.enum(['create', 'update', 'delete']),
    path: z.string(),
    content: z.string().optional(),
  }),
  execute: async ({ action, path, content }) => {
    // VirtualFileSystemを操作
  },
})
```

#### タスク#17: チャットAPIエンドポイント実装
**ファイル**: `app/api/chat/route.ts`

**機能**:
- POSTリクエストでメッセージ受信
- AIとの対話
- ツール実行
- ストリーミングレスポンス

**実装例**:
```typescript
export async function POST(req: Request) {
  const { messages, projectContext } = await req.json()

  const systemPrompt = buildAIContext(projectContext)

  const result = await streamText({
    model: anthropic('claude-sonnet-4-5-20250929'),
    system: systemPrompt,
    messages,
    tools: {
      fileManager: fileManagerTool,
      strReplace: strReplaceTool,
    },
  })

  return result.toDataStreamResponse()
}
```

#### タスク#18: チャットUIの実装
**ファイル**: `components/chat/`

**必要なコンポーネント**:
- `chat-panel.tsx`: チャットパネル全体
- `message-list.tsx`: メッセージ一覧
- `message-item.tsx`: 個別メッセージ
- `input-area.tsx`: 入力エリア

**機能**:
- useChat フックを使用
- メッセージ送信
- ストリーミング表示
- ツール実行結果の表示

#### タスク#19: AI統合のテスト
**ファイル**: `tests/unit/ai/`

**テスト内容**:
- コンテキストビルダーのテスト
- ツール定義のテスト
- モックを使用したAPI呼び出しテスト

### 実装の順序
1. タスク#14: Claude APIクライアント
2. タスク#15: コンテキストビルダー
3. タスク#16: AIツール定義
4. タスク#17: チャットAPIエンドポイント
5. タスク#18: チャットUI
6. タスク#19: テスト

### 必要な準備
1. **環境変数設定**
   ```bash
   # .env
   ANTHROPIC_API_KEY=your-api-key-here
   ```

2. **依存関係確認**
   - `@ai-sdk/anthropic`: インストール済み
   - `ai`: インストール済み

3. **開発サーバー起動**
   ```bash
   npm run dev
   ```

---

## Phase 5: 実装ガイド生成（Phase 4後に実施）

### 目標
プロトタイプから本番実装への橋渡しとなるガイドを自動生成

### タスク一覧

#### タスク#20: プロトタイプ解析
**ファイル**: `lib/guide/analyzer.ts`

**機能**:
- VirtualFileSystemからファイル一覧取得
- モックデータの検出
  - ハードコードされた配列
  - 固定値
  - `const mockXxx = ...`
- API連携箇所の特定
  - `fetch()`, `axios.get()` 等
- 外部依存の検出
  - import文の解析
  - 使用しているライブラリの特定

#### タスク#21: タスク生成
**ファイル**: `lib/guide/task-generator.ts`

**機能**:
- プロトタイプ解析結果からタスクリストを生成
- タスクの優先順位付け
- タスク間の依存関係の特定

#### タスク#22: プロンプト生成
**ファイル**: `lib/guide/prompt-generator.ts`

**機能**:
- 各タスクに対するAIプロンプトを生成
- 既存プロジェクトのパターンを参考にする指示を含める

#### タスク#23: Markdown生成
**ファイル**: `lib/guide/generator.ts`

**機能**:
- 実装ガイドのMarkdownを生成
- テンプレートを使用
- 全ての情報を構造化して出力

**出力フォーマット**:
```markdown
# 実装ガイド: [画面名]

## 1. 概要
[ユーザーストーリー、目的]

## 2. 技術仕様
[使用コンポーネント、ライブラリ]

## 3. データ要件
[型定義、APIエンドポイント、モックデータ]

## 4. 実装タスクリスト
### タスク1: [タスク名]
**実装プロンプト**:
[AIへの具体的な指示]

**受け入れ条件**:
- [ ] 条件1
- [ ] 条件2

## 5. テスト要件
[テストケース]

## 6. 非機能要件
[アクセシビリティ、パフォーマンス等]
```

#### タスク#24: 実装ガイドのテスト
**ファイル**: `tests/unit/guide/`

**テスト内容**:
- アナライザーのテスト
- タスク生成のテスト
- プロンプト生成のテスト
- Markdown生成のテスト

### 実装の順序
1. タスク#20: プロトタイプ解析
2. タスク#21: タスク生成
3. タスク#22: プロンプト生成
4. タスク#23: Markdown生成
5. タスク#24: テスト

---

## Phase 6: CLIツール（Phase 5後に実施）

### 目標
コマンドラインからプロジェクトをスキャンし、UIGenを起動できるようにする

### タスク一覧

#### タスク#25: CLIフレームワークセットアップ
**新規パッケージ**: `@uigen/cli`

**必要なライブラリ**:
- `commander`: CLIフレームワーク
- `chalk`: カラー出力
- `ora`: スピナー

#### タスク#26: プロジェクトスキャンコマンド
```bash
npx @uigen/cli dev
```

**機能**:
- カレントディレクトリをスキャン
- Webサーバー起動（ポート3001）
- ブラウザ自動オープン

#### タスク#27: モノレポ化
**構成**:
```
packages/
  ├── core/      # lib/ を移行
  ├── web/       # 既存のNext.jsアプリ
  └── cli/       # CLIツール
```

---

## 未実装の機能（優先度低）

### UI機能
1. **プロジェクト一覧**
   - プロジェクト一覧表示
   - プロジェクト作成/削除

2. **認証機能**
   - ユーザー登録
   - ログイン
   - JWT認証

3. **ファイルツリー表示**
   - 仮想ファイルシステムの可視化
   - ファイル選択
   - ファイル編集

4. **Monacoエディタ統合**
   - コードエディタ
   - シンタックスハイライト
   - オートコンプリート

### 高度な機能
1. **Storybook MCP連携**
   - MCPサーバー実装
   - Storybookコンポーネント情報取得

2. **バージョン管理**
   - プロトタイプのバージョン管理
   - 変更履歴

3. **コラボレーション機能**
   - リアルタイム共同編集
   - コメント機能

---

## 次回開始時の手順

### 1. プロジェクトの確認
```bash
cd /Users/yoshitakawada/project/clachic/aiproto/uigen-v2

# 依存関係が最新か確認
npm install

# テストが通るか確認
npm test

# 開発サーバー起動確認
npm run dev
# → http://localhost:3001
```

### 2. ドキュメントの確認
以下のファイルを読む：
1. `PROJECT_SPEC.md` - プロジェクト仕様
2. `IMPLEMENTATION_LOG.md` - 実装記録
3. `NEXT_STEPS.md` - このファイル

### 3. 環境変数の設定
```bash
# .envファイルを作成
cp .env.example .env

# APIキーを設定
# ANTHROPIC_API_KEY=your-api-key-here
```

### 4. Git初期化（推奨）
```bash
git init
git add .
git commit -m "feat: Phase 1-3 implementation

- Phase 1: Basic setup (Next.js, Tailwind, shadcn/ui, Prisma)
- Phase 2: Virtual file system (25 tests)
- Phase 3: Project scanner (21 tests)

Total: 46 tests passing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

### 5. Phase 4開始
`NEXT_STEPS.md` の「Phase 4: AI統合」セクションに従って実装開始

---

## 質問・不明点

次回開始時に確認すべき事項：

1. **APIキーの準備**
   - Anthropic API keyは用意できているか？
   - テスト用のAPIキー制限はあるか？

2. **Phase 4の範囲**
   - 基本的なチャット機能のみか？
   - プレビュー統合まで実装するか？

3. **優先順位**
   - Phase 4を完全に実装してからPhase 5へ進むか？
   - 並行して進めるか？

---

## 参考情報

### 関連ドキュメント
- Vercel AI SDK: https://sdk.vercel.ai/docs
- Anthropic API: https://docs.anthropic.com/
- shadcn/ui: https://ui.shadcn.com/

### 参考にした元プロジェクト
- uigen (Anthropic学習教材)
- ライセンス: 不明（学習・参考のみ）
- URL: https://anthropic.skilljar.com/claude-code-in-action

---

**次回もTDDアプローチで進めましょう！**

1. テスト作成（Red）
2. 実装（Green）
3. リファクタリング（Refactor）

頑張ってください！🚀
