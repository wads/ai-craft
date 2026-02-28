# 実装ログ

## 最終更新: 2026-02-28

---

## プロジェクト概要

**AI Craft** - AIによるコンポーネント生成ツール

自然言語でReact/Next.jsコンポーネントを生成・編集できる開発ツール。
リアルタイムプレビュー、Virtual File System、Claude APIを活用。

---

## Phase 1: 基本セットアップ ✅

### 実装内容
- Next.js 15 (App Router) プロジェクト作成
- TypeScript設定
- Tailwind CSS v4セットアップ
- Prisma + SQLite設定
- shadcn/ui コンポーネント導入

### 成果
- 開発環境の完成
- 基本的なプロジェクト構造

---

## Phase 2: 仮想ファイルシステム ✅

### 実装ファイル
- `lib/fs/virtual-fs.ts` - VirtualFileSystemクラス
- `lib/fs/types.ts` - 型定義

### 機能
- ファイル/ディレクトリのCRUD操作
- パス正規化
- serialize/deserialize機能
- `getAllFiles()` メソッド（後に追加）

### テスト
- 全11テストケース合格

---

## Phase 3: プロジェクトスキャナー ✅

### 実装ファイル
- `lib/scanner/component-parser.ts` - Reactコンポーネント解析
- `lib/scanner/tailwind-parser.ts` - Tailwindテーマ解析
- `lib/scanner/zip-extractor.ts` - Zipファイル展開

### 機能
- コンポーネント情報抽出（名前、props、imports、hooks）
- Tailwindカラー設定抽出
- Zipファイルからプロジェクト読み込み

### テスト
- 全テストケース合格
- 実用的な範囲で動作確認

---

## Phase 4: AI統合 ✅

### 4.1 Claude APIクライアント
**ファイル**: `lib/ai/client.ts`
- Vercel AI SDK統合
- Claude Sonnet 4.5使用
- ストリーミング対応

### 4.2 コンテキストビルダー
**ファイル**: `lib/ai/context-builder.ts`
- プロジェクトコンテキストからプロンプト生成
- コンポーネント情報のフォーマット
- Tailwind設定の反映

**テスト**: 全6テストケース合格

### 4.3 AIツール実装
**ファイル**:
- `lib/ai/tools/file-manager.ts` - ファイルCRUD操作
- `lib/ai/tools/str-replace.ts` - 文字列置換

**機能**:
- Factory関数パターンでVFSアクセス
- Zodによるパラメータ検証
- 詳細なエラーハンドリング

**テスト**: 各ツール全テストケース合格

### 4.4 Chat API エンドポイント
**ファイル**: `app/api/chat/route.ts`
- Edge Runtime使用
- VFSのシリアライズ/デシリアライズ
- ツール実行
- ストリーミングレスポンス

### 4.5 チャットUI
**ファイル**:
- `components/chat/chat-panel.tsx` - チャットパネル
- `components/chat/message-list.tsx` - メッセージ一覧
- `components/chat/message-item.tsx` - メッセージ表示
- `components/chat/input-area.tsx` - 入力エリア

**機能**:
- Vercel AI SDK `useChat` フック使用
- ツール実行結果の表示
- Shift+Enter で送信、Enter で改行

### 4.6 Code & Preview タブ
**ファイル**:
- `components/code/code-panel.tsx` - ファイルツリーとコードビューア
- `components/code/code-viewer.tsx` - シンタックスハイライト
- `components/preview/preview-panel.tsx` - ライブプレビュー

**機能**:
- VFSから直接ファイル取得
- Babel変換でJSX実行
- iframeでコンポーネント表示
- リアルタイム更新

---

## Phase 5: FileSystemContext実装と最適化 ✅

### 問題点の発見と解決

#### 5.1 VFS永続化問題
**問題**: strReplaceツールが「File not found」エラー
**原因**: VFSがリクエスト間で永続化されていない

**解決策**:
1. FileSystemContextの作成
2. クライアント側VFSの状態管理
3. `handleToolCall`でサーバーの操作をクライアントで再現
4. `refreshTrigger`による再レンダリング

**ファイル**: `lib/contexts/file-system-context.tsx`

#### 5.2 VFS serialize/deserialize 型不一致
**問題**: `serialize()` が `SerializedFileNode` を返すが、`deserialize()` が `string` を期待

**解決策**: `deserialize()` を両フォーマット対応に修正

**変更**: `lib/fs/virtual-fs.ts`

#### 5.3 Preview更新メカニズム
**問題**: ファイル更新時にPreviewが再生成されない

**解決策**:
1. `previewHtml` の依存配列に `refreshTrigger` を追加
2. VFSから最新のファイル内容を直接読み取る

**変更**: `components/preview/preview-panel.tsx`

#### 5.4 example.tsx ファイル問題
**問題**: AIがexample.tsxを作成し、誤ってそれを編集する

**解決策**:
1. システムプロンプトで example/demo/sample ファイルの作成を禁止
2. Previewからexampleファイルを除外

**変更**:
- `app/api/chat/route.ts` - システムプロンプト更新
- `components/preview/preview-panel.tsx` - フィルタリング追加

#### 5.5 Codeタブスクロール問題
**問題**: 長いファイルをスクロールできない

**解決策**: `min-h-0` を追加してFlexbox高さ制約を解除

**変更**: `components/code/code-viewer.tsx`

---

## Phase 6: プロジェクトリネームと公開準備 ✅

### 6.1 プロジェクト名変更
- `uigen-v2` → `ai-craft`
- package.json 更新
- README 全面刷新

### 6.2 環境設定
- `.env.example` に詳細な手順追加
- `.gitignore` で `.env` 除外確認

### 6.3 ドキュメント整理
- `docs/` フォルダ作成
- IMPLEMENTATION_LOG.md, NEXT_STEPS.md, PROJECT_SPEC.md を移動
- README.md はルートに維持

### 6.4 Git リポジトリ初期化
- `git init`
- 初回コミット（69ファイル、15,282行）
- README更新コミット
- ドキュメント整理コミット

---

## 技術的な成果

### アーキテクチャ
1. **Virtual File System (VFS)**
   - In-memory ファイル管理
   - Serialize/Deserialize 機能
   - クライアント・サーバー間で同期

2. **FileSystemContext**
   - React Context による状態管理
   - `refreshTrigger` パターンで変更検知
   - ツール実行のミラーリング

3. **AI統合**
   - Claude Sonnet 4.5
   - ツール呼び出し（fileManager, strReplace）
   - ストリーミングレスポンス

4. **Preview機能**
   - Babel変換
   - iframe サンドボックス
   - リアルタイム更新

### テスト
- 全Phase でユニットテスト実装
- TDD アプローチ採用
- vitest 使用

---

## 学んだこと

### 1. VFS同期の重要性
- サーバー・クライアント間でVFS状態を同期する必要
- `onToolCall` でクライアント側を更新
- `serialize/deserialize` で永続化

### 2. React依存配列の重要性
- `useMemo` の依存配列に `refreshTrigger` を含める
- VFSから最新データを直接読み取る

### 3. AIプロンプトの明確性
- システムプロンプトで不要なファイル作成を制限
- ユーザーにファイル名の明示を促す

### 4. Flexboxとスクロール
- `min-h-0` で高さ制約を解除
- `overflow-auto` だけでは不十分な場合がある

---

## 次のステップ

### 短期目標
1. ✅ 基本機能完成
2. ✅ Git管理開始
3. ⏭️ GitHub公開
4. ⏭️ デプロイ（Vercel等）

### 中期目標
1. Vue/Svelte対応
2. コンポーネントライブラリ出力
3. TypeScript型定義の自動生成
4. テストコード生成

### 長期目標
1. バックエンドコード生成
2. データベーススキーマ生成
3. API生成
4. フルスタック開発支援

---

## まとめ

**AI Craft v0.1.0** として基本機能が完成。

- 自然言語でReactコンポーネント生成・編集
- リアルタイムプレビュー
- Virtual File System
- フレームワーク非依存の設計

今後は他フレームワーク対応やバックエンド生成に拡張予定。
