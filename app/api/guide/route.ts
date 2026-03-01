import { generateGuide } from '@/lib/guide/generator'
import type { ProjectContext } from '@/types/scanner'

export const runtime = 'nodejs'

/**
 * 実装ガイド生成エンドポイント
 * POST /api/guide
 */
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { files, projectContext } = body as {
      files: Record<string, any>
      projectContext?: ProjectContext
    }

    if (!files || Object.keys(files).length === 0) {
      return new Response(
        JSON.stringify({ error: 'Files are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // filesオブジェクトをMap<string, string>に変換
    const fileMap = new Map<string, string>()
    for (const [path, value] of Object.entries(files)) {
      if (typeof value === 'string') {
        fileMap.set(path, value)
      } else if (value && typeof value === 'object' && 'content' in value) {
        fileMap.set(path, value.content)
      }
    }

    const guide = generateGuide({
      files: fileMap,
      projectContext,
    })

    return new Response(JSON.stringify({ guide }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Guide API error:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
