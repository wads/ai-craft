import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { ProjectContext } from '@/types/scanner'

// fetchをモック
const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

describe('ProjectContext logic', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('uploadProjectがProjectContextを返す', async () => {
    const { uploadProject } = await import(
      '@/lib/contexts/project-context-logic'
    )

    const mockContext: ProjectContext = {
      framework: 'nextjs',
      designSystem: { colors: { primary: '#000' } },
      components: [{ name: 'Button', path: '/components/Button.tsx' }],
      pages: [],
    }

    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ projectContext: mockContext }),
    })

    const file = new File([new Uint8Array([80, 75, 3, 4])], 'project.zip', {
      type: 'application/zip',
    })

    const result = await uploadProject(file)

    expect(result).toEqual(mockContext)
    expect(mockFetch).toHaveBeenCalledTimes(1)

    // FormDataが正しく構成されていることを確認
    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/upload')
    expect(options.method).toBe('POST')
    expect(options.body).toBeInstanceOf(FormData)
  })

  it('APIエラー時にエラーをthrowする', async () => {
    const { uploadProject } = await import(
      '@/lib/contexts/project-context-logic'
    )

    mockFetch.mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Invalid file' }),
    })

    const file = new File([new Uint8Array([0])], 'bad.zip', {
      type: 'application/zip',
    })

    await expect(uploadProject(file)).rejects.toThrow()
  })
})
