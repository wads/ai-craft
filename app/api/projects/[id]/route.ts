import { prisma } from '@/lib/db/prisma'

export const runtime = 'nodejs'

type RouteContext = {
  params: Promise<{ id: string }>
}

/**
 * プロジェクト個別取得
 * GET /api/projects/[id]
 */
export async function GET(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params

    const project = await prisma.project.findUnique({
      where: { id },
    })

    if (!project) {
      return new Response(
        JSON.stringify({ error: 'Project not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    return new Response(JSON.stringify({ project }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Project GET error:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

/**
 * プロジェクト更新
 * PUT /api/projects/[id]
 */
export async function PUT(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params
    const body = await req.json()
    const { name, messages, data } = body

    const project = await prisma.project.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(messages !== undefined && { messages }),
        ...(data !== undefined && { data }),
      },
    })

    return new Response(JSON.stringify({ project }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Project PUT error:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

/**
 * プロジェクト削除
 * DELETE /api/projects/[id]
 */
export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params

    await prisma.project.delete({
      where: { id },
    })

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Project DELETE error:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
