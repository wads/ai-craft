import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { ProjectContext } from '@/types/scanner'

// scanProjectをモック
const mockScanProject = vi.fn()
vi.mock('@/lib/scanner', () => ({
  scanProject: (...args: unknown[]) => mockScanProject(...args),
}))

describe('Upload API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('ZIPファイルを受け取りProjectContextを返す', async () => {
    const mockContext: ProjectContext = {
      framework: 'nextjs',
      designSystem: { colors: { primary: '#000' } },
      components: [{ name: 'Button', path: '/components/Button.tsx' }],
      pages: [{ path: '/app/page.tsx', route: '/' }],
    }
    mockScanProject.mockResolvedValue(mockContext)

    const { POST } = await import('@/app/api/upload/route')

    // FormDataでZIPファイルを作成
    const zipContent = new Uint8Array([80, 75, 3, 4]) // ZIP magic bytes
    const file = new File([zipContent], 'project.zip', {
      type: 'application/zip',
    })
    const formData = new FormData()
    formData.append('file', file)

    const request = new Request('http://localhost:3001/api/upload', {
      method: 'POST',
      body: formData,
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.projectContext).toBeDefined()
    expect(data.projectContext.framework).toBe('nextjs')
    expect(data.projectContext.components).toHaveLength(1)
  })

  it('ZIPファイルがない場合400エラーを返す', async () => {
    const { POST } = await import('@/app/api/upload/route')

    const formData = new FormData()
    const request = new Request('http://localhost:3001/api/upload', {
      method: 'POST',
      body: formData,
    })

    const response = await POST(request)

    expect(response.status).toBe(400)
  })

  it('scanProjectにBufferを渡す', async () => {
    const mockContext: ProjectContext = {
      components: [],
      pages: [],
    }
    mockScanProject.mockResolvedValue(mockContext)

    const { POST } = await import('@/app/api/upload/route')

    const zipContent = new Uint8Array([80, 75, 3, 4])
    const file = new File([zipContent], 'test.zip', {
      type: 'application/zip',
    })
    const formData = new FormData()
    formData.append('file', file)

    const request = new Request('http://localhost:3001/api/upload', {
      method: 'POST',
      body: formData,
    })

    await POST(request)

    expect(mockScanProject).toHaveBeenCalledTimes(1)
    const arg = mockScanProject.mock.calls[0][0]
    expect(arg).toBeInstanceOf(Buffer)
  })
})
