import { describe, it, expect, beforeEach } from 'vitest'
import { createStrReplaceTool } from '@/lib/ai/tools/str-replace'
import { VirtualFileSystem } from '@/lib/fs/virtual-fs'

describe('StrReplaceTool', () => {
  let vfs: VirtualFileSystem

  beforeEach(() => {
    vfs = new VirtualFileSystem()
  })

  it('文字列を置換できる', async () => {
    vfs.createFile('/test.txt', 'Hello World')

    const tool = createStrReplaceTool(vfs)
    const result = await tool.execute({
      path: '/test.txt',
      oldStr: 'World',
      newStr: 'Claude',
    })

    expect(result.success).toBe(true)
    expect(vfs.readFile('/test.txt')).toBe('Hello Claude')
  })

  it('複数箇所を置換できる', async () => {
    vfs.createFile('/test.txt', 'foo bar foo baz')

    const tool = createStrReplaceTool(vfs)
    const result = await tool.execute({
      path: '/test.txt',
      oldStr: 'foo',
      newStr: 'qux',
    })

    expect(result.success).toBe(true)
    expect(vfs.readFile('/test.txt')).toBe('qux bar qux baz')
  })

  it('改行を含む置換ができる', async () => {
    vfs.createFile(
      '/test.tsx',
      'export function Button() {\n  return <button>Old</button>\n}'
    )

    const tool = createStrReplaceTool(vfs)
    const result = await tool.execute({
      path: '/test.tsx',
      oldStr: 'return <button>Old</button>',
      newStr: 'return <button>New</button>',
    })

    expect(result.success).toBe(true)
    expect(vfs.readFile('/test.tsx')).toContain('return <button>New</button>')
  })

  it('存在しないファイルの場合はエラーを返す', async () => {
    const tool = createStrReplaceTool(vfs)
    const result = await tool.execute({
      path: '/nonexistent.txt',
      oldStr: 'foo',
      newStr: 'bar',
    })

    expect(result.success).toBe(false)
    expect(result.error).toContain('not found')
  })

  it('置換対象が見つからない場合はエラーを返す', async () => {
    vfs.createFile('/test.txt', 'Hello World')

    const tool = createStrReplaceTool(vfs)
    const result = await tool.execute({
      path: '/test.txt',
      oldStr: 'NotFound',
      newStr: 'Replaced',
    })

    expect(result.success).toBe(false)
    expect(result.error).toContain('not found')
  })
})
