import { prisma } from '@/lib/db/prisma'

export const runtime = 'nodejs'

/**
 * プロジェクト一覧取得
 * GET /api/projects
 */
export async function GET(_req: Request) {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { updatedAt: 'desc' },
    })

    return new Response(JSON.stringify({ projects }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Projects GET error:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

/**
 * プロジェクト新規作成
 * POST /api/projects
 */
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, messages, data } = body

    if (!name) {
      return new Response(
        JSON.stringify({ error: 'Project name is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const project = await prisma.project.create({
      data: {
        name,
        messages: messages || '[]',
        data: data || '{}',
      },
    })

    return new Response(JSON.stringify({ project }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Projects POST error:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
