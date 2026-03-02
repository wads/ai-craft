import { NextRequest, NextResponse } from 'next/server'
import { filesStorage } from '../storage'

export const runtime = 'edge'

/**
 * GET /api/files/[path] - 特定ファイルの内容を取得
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params
    const filePath = '/' + path.join('/')
    const file = filesStorage.get(filePath)

    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    return NextResponse.json({
      path: file.path,
      content: file.content,
    })
  } catch (error) {
    console.error('File API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch file' },
      { status: 500 }
    )
  }
}
