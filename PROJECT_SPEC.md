# UIGen v2 - プロジェクト仕様書

最終更新: 2026-02-28

## プロジェクト概要

### 目的
AI駆動でのコンポーネント生成/UI改善を実現するツール。プロトタイプ駆動の仕様開発を支援し、要件定義段階でPMとUIを確認しながら開発を進められるようにする。

### コアコンセプト
- **プロトタイピング重視**: テキストだけでは認識の齟齬が生じるため、早い段階でビジュアル確認
- **既存プロジェクト統合**: 既存のデザインシステム/コンポーネントを理解し、それに沿った生成
- **実装ガイド生成**: プロトタイプから本番実装へのブリッジとなるガイドを自動生成

---

## ターゲットユースケース

### 初期段階（PSF/SPF前）
プロトタイプ開発でアイデア検証

### 成長段階（PMF以降）
1. 既存プロジェクトを読み込み
2. ユーザーストーリー入力
3. AIが既存デザインシステム/コンポーネントを理解して画面生成
4. プレビューでPMと確認（対面）
5. フィードバック → 修正（イテレーション）
6. 確定 → 実装ガイド生成
7. コンポーネントコードをコピペ
8. 実装ガイドを見ながらAIと本番実装

---

## 主要機能

### 1. 既存プロジェクト読み込み（Phase 3完了）
- Zipファイルアップロード
- プロジェクトスキャン
- デザインシステム解析（Tailwind設定）
- コンポーネント解析
- ページ解析

### 2. AI駆動UI生成（Phase 4 - 未実装）
- Claude APIとの統合
- 既存コンテキストを理解したコンポーネント生成
- 対話的な改善

### 3. リアルタイムプレビュー（Phase 1完了）
- 3ペインレイアウト（チャット、プレビュー、コード）
- タブ切り替え

### 4. 実装ガイド生成（Phase 5 - 未実装）★重要
プロトタイプから本番実装へのブリッジ：

**出力内容**:
- コンポーネントコード（コピペ用）
- 実装ガイド（Markdownファイル）
  - 概要（ユーザーストーリー、画面の目的）
  - 技術仕様（使用コンポーネント、必要なライブラリ）
  - データ要件（型定義、APIエンドポイント、モックデータ）
  - 実装タスクリスト（ステップバイステップ）
  - 各タスクのAIプロンプト（AIが何も知らない状態でも作業可能）
  - テスト要件
  - 非機能要件

**ガイドの目的**: AIが実装ガイドだけを読んで本番実装を進められる内容

### 5. プロジェクト管理（Phase 1完了）
- Prisma + SQLite
- User/Projectモデル
- 認証（将来実装）

---

## 技術スタック

### フロントエンド
- **Next.js 15** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS v3**
- **shadcn/ui** (MIT License)

### AI統合
- **Anthropic Claude API**
- **Vercel AI SDK** (Apache 2.0)

### データベース
- **Prisma** (Apache 2.0)
- **SQLite**

### その他
- **JSZip**: Zipファイル処理
- **Vitest**: テスト

---

## アーキテクチャ

### プロジェクト構成
オプション1（シンプルスタート）を採用 - 単一Next.jsアプリ

将来的にPhase 6でモノレポ化を検討：
```
packages/
  ├── core/      # コアロジック
  ├── web/       # Webアプリ
  └── cli/       # CLIツール
```

### ディレクトリ構造
```
uigen-v2/
├── app/                    # Next.js App Router
│   ├── api/
│   │   ├── chat/           # AI チャットエンドポイント
│   │   ├── projects/       # プロジェクト管理
│   │   └── upload/         # Zipアップロード
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                 # shadcn/ui
│   ├── layout/             # レイアウト
│   ├── chat/               # チャットUI
│   ├── preview/            # プレビュー
│   ├── editor/             # コードエディタ
│   └── project-loader/     # プロジェクト読み込み
├── lib/
│   ├── scanner/            # プロジェクトスキャナー
│   │   ├── zip-extractor.ts
│   │   ├── tailwind-parser.ts
│   │   ├── component-parser.ts
│   │   └── index.ts
│   ├── ai/                 # AI統合
│   │   ├── client.ts
│   │   ├── context-builder.ts
│   │   ├── tools/
│   │   └── prompts/
│   ├── fs/                 # 仮想ファイルシステム
│   │   └── virtual-fs.ts
│   ├── guide/              # 実装ガイド生成
│   │   ├── generator.ts
│   │   ├── analyzer.ts
│   │   ├── task-generator.ts
│   │   └── templates/
│   └── db/
│       └── prisma.ts
├── types/
│   └── scanner.ts
├── tests/
│   └── unit/
├── prisma/
│   └── schema.prisma
└── [設定ファイル]
```

---

## 重要な設計決定

### 1. ライセンスの扱い
**元のuigenについて**:
- Anthropic公式のClaude Code学習コース教材
- 明示的なライセンスなし
- 学習・参考にするのは問題なし
- **決定**: アーキテクチャを参考にしつつ、独自実装

### 2. プロジェクト読み込み方式
**ハイブリッドアプローチ**を採用:
- Phase 1-5: スタンドアロン（Zipアップロード）
- Phase 6: CLIツール（`npx @uigen/cli dev`）
- 将来: Next.jsプラグイン、VSCode拡張

### 3. Storybookとの差別化
**UIGenの独自価値**:
- AI駆動のコンポーネント生成・編集
- 既存プロジェクトのコンテキスト理解
- 実装ガイド生成（プロトタイプ→本番の橋渡し）

**Storybookとの関係**: 競合ではなく補完
- Storybook: 表示・テスト・ドキュメント
- UIGen: 生成・編集・実装支援

### 4. 開発アプローチ
- **TDD（テスト駆動開発）**: Red-Green-Refactorサイクル
- **段階的実装**: Phase 1→2→3→4→5→6
- **実用性重視**: 完璧より実用的な機能を優先

---

## v0.devとの差別化

### v0.devの課題
- ゼロから生成（既存プロジェクトのスタイルと合わない）
- 既存コンポーネントを再利用しない
- 毎回スタイルを指示する必要がある

### UIGenの強み
- ✅ 既存プロジェクトのコンテキストを理解
- ✅ 既存スタイル/コンポーネントに沿った生成
- ✅ プロジェクト固有のデザインシステムを踏襲
- ✅ 実装ガイド生成（v0.devにはない）

---

## データモデル

### User
```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  projects  Project[]
}
```

### Project
```prisma
model Project {
  id        String   @id @default(cuid())
  name      String
  userId    String?
  messages  String   @default("[]")  // JSON: チャットメッセージ履歴
  data      String   @default("{}")  // JSON: ファイルシステム、プロジェクトコンテキスト
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user      User?    @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

---

## 開発環境

### 必須
- Node.js 18+
- npm

### セットアップ
```bash
cd uigen-v2
npm run setup  # install + prisma generate + migrate
npm run dev    # 開発サーバー起動（http://localhost:3001）
npm test       # テスト実行
```

### 環境変数
```bash
# .env
ANTHROPIC_API_KEY=your-api-key-here  # オプション
```

---

## 次回の作業

Phase 4（AI統合）から開始
詳細は `NEXT_STEPS.md` を参照
