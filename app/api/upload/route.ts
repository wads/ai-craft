import { scanProject } from '@/lib/scanner'

export const runtime = 'nodejs'

/**
 * プロジェクトZIPアップロードエンドポイント
 * POST /api/upload
 */
export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      return new Response(
        JSON.stringify({ error: 'ZIPファイルが必要です' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const projectContext = await scanProject(buffer)

    return new Response(
      JSON.stringify({ projectContext }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Upload API error:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
