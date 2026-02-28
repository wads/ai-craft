import { describe, it, expect, beforeEach } from 'vitest'
import { createFileManagerTool } from '@/lib/ai/tools/file-manager'
import { VirtualFileSystem } from '@/lib/fs/virtual-fs'

describe('FileManagerTool', () => {
  let vfs: VirtualFileSystem

  beforeEach(() => {
    vfs = new VirtualFileSystem()
  })

  it('ファイルを作成できる', async () => {
    const tool = createFileManagerTool(vfs)
    const result = await tool.execute({
      action: 'create',
      path: '/test.txt',
      content: 'Hello World',
    })

    expect(result.success).toBe(true)
    expect(vfs.readFile('/test.txt')).toBe('Hello World')
  })

  it('ネストしたパスにファイルを作成できる', async () => {
    const tool = createFileManagerTool(vfs)
    const result = await tool.execute({
      action: 'create',
      path: '/components/Button.tsx',
      content: 'export const Button = () => {}',
    })

    expect(result.success).toBe(true)
    expect(vfs.readFile('/components/Button.tsx')).toBe('export const Button = () => {}')
  })

  it('ファイルを更新できる', async () => {
    vfs.createFile('/test.txt', 'Old content')

    const tool = createFileManagerTool(vfs)
    const result = await tool.execute({
      action: 'update',
      path: '/test.txt',
      content: 'New content',
    })

    expect(result.success).toBe(true)
    expect(vfs.readFile('/test.txt')).toBe('New content')
  })

  it('ファイルを削除できる', async () => {
    vfs.createFile('/test.txt', 'Content')

    const tool = createFileManagerTool(vfs)
    const result = await tool.execute({
      action: 'delete',
      path: '/test.txt',
    })

    expect(result.success).toBe(true)
    expect(vfs.readFile('/test.txt')).toBeNull()
  })

  it('存在しないファイルの更新時はエラーを返す', async () => {
    const tool = createFileManagerTool(vfs)
    const result = await tool.execute({
      action: 'update',
      path: '/nonexistent.txt',
      content: 'Content',
    })

    expect(result.success).toBe(false)
    expect(result.error).toContain('not found')
  })

  it('削除時にファイルが存在しなくてもエラーにならない', async () => {
    const tool = createFileManagerTool(vfs)
    const result = await tool.execute({
      action: 'delete',
      path: '/nonexistent.txt',
    })

    expect(result.success).toBe(true)
  })

  it('作成時にcontentが必須', async () => {
    const tool = createFileManagerTool(vfs)
    const result = await tool.execute({
      action: 'create',
      path: '/test.txt',
    })

    expect(result.success).toBe(false)
    expect(result.error).toContain('required')
  })
})
