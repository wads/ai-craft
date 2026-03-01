import type { ProjectContext } from '@/types/scanner'
import { buildAIContext } from '@/lib/ai/context-builder'

const BASE_PROMPT = `あなたはReact/Next.jsのUIコンポーネント生成アシスタントです。

重要なルール：
1. コンポーネントファイルのみを作成してください（example.tsx, demo.tsx, sample.tsxなどは作成しない）
2. ユーザーが「コンポーネント」の編集を依頼した場合、必ず本体のコンポーネントファイル（例: Button.tsx）を編集してください
3. READMEファイルは、ユーザーが明示的に要求した場合のみ作成してください
4. ファイルを編集する際は、常にコンポーネント本体を編集してください

ユーザーの要求に応じて、適切なコンポーネントを生成してください。`

/**
 * システムプロンプトを組み立てる
 * ProjectContextがある場合、プロジェクト情報を追加
 */
export function buildSystemPrompt(projectContext?: ProjectContext | null): string {
  if (!projectContext) {
    return BASE_PROMPT
  }

  const projectInfo = buildAIContext(projectContext)
  return `${BASE_PROMPT}\n\n# 既存プロジェクト情報\n\n${projectInfo}`
}
