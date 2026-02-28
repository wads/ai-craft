import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/chat/route'
import type { ProjectContext } from '@/types/scanner'

// モック
vi.mock('@ai-sdk/anthropic', () => ({
  anthropic: vi.fn(() => 'mocked-model'),
}))

vi.mock('ai', () => ({
  streamText: vi.fn(async () => ({
    toDataStreamResponse: vi.fn(() => new Response('mocked stream')),
  })),
  tool: vi.fn((config) => config),
}))

describe('Chat API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('POSTリクエストを受け付ける', async () => {
    const mockRequest = new Request('http://localhost:3001/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Hello' }],
      }),
    })

    const response = await POST(mockRequest)

    expect(response).toBeDefined()
    expect(response instanceof Response).toBe(true)
  })

  it('プロジェクトコンテキストを受け取る', async () => {
    const { streamText } = await import('ai')

    const mockProjectContext: ProjectContext = {
      framework: 'nextjs',
      designSystem: {
        colors: { primary: '#000' },
      },
      components: [],
      pages: [],
    }

    const mockRequest = new Request('http://localhost:3001/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Create a button' }],
        projectContext: mockProjectContext,
      }),
    })

    await POST(mockRequest)

    expect(streamText).toHaveBeenCalledWith(
      expect.objectContaining({
        system: expect.stringContaining('Next.js'),
      })
    )
  })

  it('ツールを含める', async () => {
    const { streamText } = await import('ai')

    const mockRequest = new Request('http://localhost:3001/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Create a button' }],
      }),
    })

    await POST(mockRequest)

    expect(streamText).toHaveBeenCalledWith(
      expect.objectContaining({
        tools: expect.objectContaining({
          fileManager: expect.any(Object),
          strReplace: expect.any(Object),
        }),
      })
    )
  })

  it('VFSデータを受け取る', async () => {
    const mockRequest = new Request('http://localhost:3001/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Create a file' }],
        vfsData: { '/test.txt': { type: 'file', content: 'test' } },
      }),
    })

    const response = await POST(mockRequest)

    // リクエストが成功することを確認
    expect(response).toBeDefined()
  })
})
