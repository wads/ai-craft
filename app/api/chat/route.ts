import { anthropic } from '@ai-sdk/anthropic'
import { streamText, type CoreMessage } from 'ai'
import { createFileManagerTool, createStrReplaceTool } from '@/lib/ai/tools'
import { VirtualFileSystem } from '@/lib/fs/virtual-fs'
import { buildSystemPrompt } from '@/lib/ai/prompts/system-prompt'
import type { ProjectContext } from '@/types/scanner'

export const runtime = 'edge'

/**
 * チャットAPIエンドポイント
 * POST /api/chat
 */
export async function POST(req: Request) {
  try {
    console.log('=== Chat API called ===')
    const body = await req.json()
    const { messages, files, projectContext } = body as {
      messages: CoreMessage[]
      files?: Record<string, any>
      projectContext?: ProjectContext
    }

    console.log('Messages:', messages.length)
    console.log('Files:', files ? Object.keys(files).length : 0)
    console.log('ProjectContext:', projectContext ? 'provided' : 'none')
    console.log('API Key exists:', !!process.env.ANTHROPIC_API_KEY)

    // VirtualFileSystemの初期化
    const vfs = new VirtualFileSystem()
    if (files) {
      vfs.deserialize(files)
    }

    // システムプロンプト（ProjectContextがあれば既存プロジェクト情報を含む）
    const systemPrompt = buildSystemPrompt(projectContext)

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
