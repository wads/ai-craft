import { describe, it, expect, vi, beforeEach } from 'vitest'

// Prismaをモック
const mockPrisma = {
  project: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}

vi.mock('@/lib/db/prisma', () => ({
  prisma: mockPrisma,
}))

describe('Projects API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET /api/projects', () => {
    it('プロジェクト一覧を返す', async () => {
      const mockProjects = [
        {
          id: '1',
          name: 'Test Project',
          messages: '[]',
          data: '{}',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]
      mockPrisma.project.findMany.mockResolvedValue(mockProjects)

      const { GET } = await import('@/app/api/projects/route')
      const request = new Request('http://localhost:3001/api/projects')
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.projects).toHaveLength(1)
      expect(data.projects[0].name).toBe('Test Project')
    })
  })

  describe('POST /api/projects', () => {
    it('新規プロジェクトを作成する', async () => {
      const mockProject = {
        id: '1',
        name: 'New Project',
        messages: '[]',
        data: '{}',
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      mockPrisma.project.create.mockResolvedValue(mockProject)

      const { POST } = await import('@/app/api/projects/route')
      const request = new Request('http://localhost:3001/api/projects', {
        method: 'POST',
        body: JSON.stringify({ name: 'New Project' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.project.name).toBe('New Project')
      expect(mockPrisma.project.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ name: 'New Project' }),
        })
      )
    })

    it('名前なしで400エラーを返す', async () => {
      const { POST } = await import('@/app/api/projects/route')
      const request = new Request('http://localhost:3001/api/projects', {
        method: 'POST',
        body: JSON.stringify({}),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      expect(response.status).toBe(400)
    })
  })
})

describe('Projects [id] API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET /api/projects/[id]', () => {
    it('プロジェクトを取得する', async () => {
      const mockProject = {
        id: '1',
        name: 'Test',
        messages: '[]',
        data: '{"files":{}}',
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      mockPrisma.project.findUnique.mockResolvedValue(mockProject)

      const { GET } = await import('@/app/api/projects/[id]/route')
      const request = new Request('http://localhost:3001/api/projects/1')
      const response = await GET(request, { params: Promise.resolve({ id: '1' }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.project.name).toBe('Test')
    })

    it('存在しないプロジェクトで404を返す', async () => {
      mockPrisma.project.findUnique.mockResolvedValue(null)

      const { GET } = await import('@/app/api/projects/[id]/route')
      const request = new Request('http://localhost:3001/api/projects/999')
      const response = await GET(request, { params: Promise.resolve({ id: '999' }) })

      expect(response.status).toBe(404)
    })
  })

  describe('PUT /api/projects/[id]', () => {
    it('プロジェクトを更新する', async () => {
      const mockProject = {
        id: '1',
        name: 'Updated',
        messages: '[]',
        data: '{}',
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      mockPrisma.project.update.mockResolvedValue(mockProject)

      const { PUT } = await import('@/app/api/projects/[id]/route')
      const request = new Request('http://localhost:3001/api/projects/1', {
        method: 'PUT',
        body: JSON.stringify({ name: 'Updated', messages: '[]', data: '{}' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await PUT(request, { params: Promise.resolve({ id: '1' }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.project.name).toBe('Updated')
    })
  })

  describe('DELETE /api/projects/[id]', () => {
    it('プロジェクトを削除する', async () => {
      mockPrisma.project.delete.mockResolvedValue({ id: '1' })

      const { DELETE } = await import('@/app/api/projects/[id]/route')
      const request = new Request('http://localhost:3001/api/projects/1', {
        method: 'DELETE',
      })

      const response = await DELETE(request, { params: Promise.resolve({ id: '1' }) })

      expect(response.status).toBe(200)
      expect(mockPrisma.project.delete).toHaveBeenCalledWith({
        where: { id: '1' },
      })
    })
  })
})
