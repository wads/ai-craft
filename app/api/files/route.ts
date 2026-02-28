import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

// 一時的なグローバルストレージ（本来はデータベースやセッションで管理）
const filesStorage = new Map<string, { path: string; content: string }>()

/**
 * GET /api/files - ファイル一覧を取得
 */
export async function GET(req: NextRequest) {
  try {
    const files = Array.from(filesStorage.values()).map((file) => ({
      path: file.path,
    }))

    return NextResponse.json({ files })
  } catch (error) {
    console.error('Files API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch files' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/files - ファイルを保存（チャットAPIから呼ばれる）
 */
export async function POST(req: NextRequest) {
  try {
    const { path, content } = await req.json()

    if (!path) {
      return NextResponse.json({ error: 'Path is required' }, { status: 400 })
    }

    filesStorage.set(path, { path, content: content || '' })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Files API error:', error)
    return NextResponse.json(
      { error: 'Failed to save file' },
      { status: 500 }
    )
  }
}

/**
 * ファイルの内容を取得する関数（他のAPIから使用）
 */
export function getFileContent(path: string): string | null {
  const file = filesStorage.get(path)
  return file ? file.content : null
}

export { filesStorage }
