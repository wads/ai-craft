import { anthropic } from '@ai-sdk/anthropic'
import { streamText, type CoreMessage } from 'ai'
import { createFileManagerTool, createStrReplaceTool } from '@/lib/ai/tools'
import { VirtualFileSystem } from '@/lib/fs/virtual-fs'

export const runtime = 'edge'

/**
 * チャットAPIエンドポイント
 * POST /api/chat
 */
export async function POST(req: Request) {
  try {
    console.log('=== Chat API called ===')
    const body = await req.json()
    const { messages, files } = body as {
      messages: CoreMessage[]
      files?: Record<string, any>
    }

    console.log('Messages:', messages.length)
    console.log('Files:', files ? Object.keys(files).length : 0)
    console.log('API Key exists:', !!process.env.ANTHROPIC_API_KEY)

    // VirtualFileSystemの初期化
    const vfs = new VirtualFileSystem()
    if (files) {
      vfs.deserialize(files)
    }

    // システムプロンプト
    const systemPrompt = `あなたはReact/Next.jsのUIコンポーネント生成アシスタントです。

重要なルール：
1. コンポーネントファイルのみを作成してください（example.tsx, demo.tsx, sample.tsxなどは作成しない）
2. ユーザーが「コンポーネント」の編集を依頼した場合、必ず本体のコンポーネントファイル（例: Button.tsx）を編集してください
3. READMEファイルは、ユーザーが明示的に要求した場合のみ作成してください
4. ファイルを編集する際は、常にコンポーネント本体を編集してください

ユーザーの要求に応じて、適切なコンポーネントを生成してください。`

    // Claude APIでストリーミング生成
    console.log('Calling streamText...')
    const result = await streamText({
      model: anthropic('claude-sonnet-4-5-20250929'),
      system: systemPrompt,
      messages,
      tools: {
        fileManager: createFileManagerTool(vfs),
        strReplace: createStrReplaceTool(vfs),
      },
      maxTokens: 8000,
      temperature: 0.7,
    })

    console.log('streamText completed, returning response')
    return result.toDataStreamResponse()
  } catch (error) {
    console.error('Chat API error:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}
