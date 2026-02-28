import { describe, it, expect, beforeEach } from 'vitest'
import { VirtualFileSystem } from '@/lib/fs/virtual-fs'

describe('VirtualFileSystem', () => {
  let fs: VirtualFileSystem

  beforeEach(() => {
    fs = new VirtualFileSystem()
  })

  describe('初期化', () => {
    it('ルートディレクトリが存在する', () => {
      const root = fs.getNode('/')
      expect(root).not.toBeNull()
      expect(root?.type).toBe('directory')
      expect(root?.path).toBe('/')
    })
  })

  describe('ファイル作成', () => {
    it('ファイルを作成できる', () => {
      const file = fs.createFile('/test.txt', 'Hello World')
      expect(file).not.toBeNull()
      expect(file?.type).toBe('file')
      expect(file?.name).toBe('test.txt')
      expect(file?.content).toBe('Hello World')
    })

    it('ネストされたファイルを作成できる（親ディレクトリを自動作成）', () => {
      const file = fs.createFile('/foo/bar/test.txt', 'content')
      expect(file).not.toBeNull()
      expect(file?.path).toBe('/foo/bar/test.txt')

      // 親ディレクトリも存在する
      expect(fs.exists('/foo')).toBe(true)
      expect(fs.exists('/foo/bar')).toBe(true)
    })

    it('同じパスのファイルは作成できない', () => {
      fs.createFile('/test.txt', 'content1')
      const file = fs.createFile('/test.txt', 'content2')
      expect(file).toBeNull()
    })
  })

  describe('ディレクトリ作成', () => {
    it('ディレクトリを作成できる', () => {
      const dir = fs.createDirectory('/docs')
      expect(dir).not.toBeNull()
      expect(dir?.type).toBe('directory')
      expect(dir?.name).toBe('docs')
    })

    it('ネストされたディレクトリは親が必要', () => {
      // 親がない場合は失敗
      const dir = fs.createDirectory('/foo/bar')
      expect(dir).toBeNull()

      // 親を作成してから
      fs.createDirectory('/foo')
      const dir2 = fs.createDirectory('/foo/bar')
      expect(dir2).not.toBeNull()
    })
  })

  describe('ファイル読み取り', () => {
    it('ファイルの内容を読み取れる', () => {
      fs.createFile('/test.txt', 'Hello World')
      const content = fs.readFile('/test.txt')
      expect(content).toBe('Hello World')
    })

    it('存在しないファイルはnullを返す', () => {
      const content = fs.readFile('/notfound.txt')
      expect(content).toBeNull()
    })

    it('ディレクトリの読み取りはnullを返す', () => {
      fs.createDirectory('/docs')
      const content = fs.readFile('/docs')
      expect(content).toBeNull()
    })
  })

  describe('ファイル更新', () => {
    it('ファイルの内容を更新できる', () => {
      fs.createFile('/test.txt', 'old content')
      const success = fs.updateFile('/test.txt', 'new content')
      expect(success).toBe(true)
      expect(fs.readFile('/test.txt')).toBe('new content')
    })

    it('存在しないファイルの更新は失敗', () => {
      const success = fs.updateFile('/notfound.txt', 'content')
      expect(success).toBe(false)
    })
  })

  describe('ファイル削除', () => {
    it('ファイルを削除できる', () => {
      fs.createFile('/test.txt', 'content')
      const success = fs.deleteFile('/test.txt')
      expect(success).toBe(true)
      expect(fs.exists('/test.txt')).toBe(false)
    })

    it('ディレクトリを削除できる（再帰的）', () => {
      fs.createFile('/docs/readme.md', 'content')
      fs.createFile('/docs/guide.md', 'content')

      const success = fs.deleteFile('/docs')
      expect(success).toBe(true)
      expect(fs.exists('/docs')).toBe(false)
      expect(fs.exists('/docs/readme.md')).toBe(false)
    })

    it('ルートは削除できない', () => {
      const success = fs.deleteFile('/')
      expect(success).toBe(false)
    })
  })

  describe('ファイルリネーム・移動', () => {
    it('ファイルをリネームできる', () => {
      fs.createFile('/old.txt', 'content')
      const success = fs.rename('/old.txt', '/new.txt')
      expect(success).toBe(true)
      expect(fs.exists('/old.txt')).toBe(false)
      expect(fs.exists('/new.txt')).toBe(true)
      expect(fs.readFile('/new.txt')).toBe('content')
    })

    it('ファイルを移動できる（親ディレクトリを自動作成）', () => {
      fs.createFile('/test.txt', 'content')
      const success = fs.rename('/test.txt', '/docs/test.txt')
      expect(success).toBe(true)
      expect(fs.exists('/test.txt')).toBe(false)
      expect(fs.exists('/docs/test.txt')).toBe(true)
    })

    it('ルートはリネームできない', () => {
      const success = fs.rename('/', '/root')
      expect(success).toBe(false)
    })
  })

  describe('パス正規化', () => {
    it('スラッシュで始まっていないパスを正規化', () => {
      const file = fs.createFile('test.txt', 'content')
      expect(file?.path).toBe('/test.txt')
    })

    it('末尾のスラッシュを削除', () => {
      const dir = fs.createDirectory('/docs/')
      expect(dir?.path).toBe('/docs')
    })

    it('複数のスラッシュを正規化', () => {
      const file = fs.createFile('//foo///bar//test.txt', 'content')
      expect(file?.path).toBe('/foo/bar/test.txt')
    })
  })

  describe('ディレクトリ一覧', () => {
    it('ディレクトリの子要素を取得できる', () => {
      fs.createFile('/docs/readme.md', 'content1')
      fs.createFile('/docs/guide.md', 'content2')
      fs.createDirectory('/docs/images')

      const children = fs.listDirectory('/docs')
      expect(children).not.toBeNull()
      expect(children?.length).toBe(3)

      const names = children?.map(c => c.name).sort()
      expect(names).toEqual(['guide.md', 'images', 'readme.md'])
    })

    it('空のディレクトリは空の配列を返す', () => {
      fs.createDirectory('/empty')
      const children = fs.listDirectory('/empty')
      expect(children).toEqual([])
    })

    it('ファイルに対してはnullを返す', () => {
      fs.createFile('/test.txt', 'content')
      const children = fs.listDirectory('/test.txt')
      expect(children).toBeNull()
    })
  })

  describe('シリアライズ/デシリアライズ', () => {
    it('ファイルシステムをシリアライズできる', () => {
      fs.createFile('/test.txt', 'content')
      fs.createFile('/docs/readme.md', 'readme')

      const serialized = fs.serialize()
      expect(serialized).toBeDefined()
      expect(serialized['/test.txt']).toBeDefined()
      expect(serialized['/docs/readme.md']).toBeDefined()
    })

    it('シリアライズしたデータをデシリアライズできる', () => {
      fs.createFile('/test.txt', 'content')
      fs.createFile('/docs/readme.md', 'readme')

      const serialized = fs.serialize()

      const fs2 = new VirtualFileSystem()
      fs2.deserialize({ '/test.txt': 'content', '/docs/readme.md': 'readme' })

      expect(fs2.exists('/test.txt')).toBe(true)
      expect(fs2.exists('/docs/readme.md')).toBe(true)
      expect(fs2.readFile('/test.txt')).toBe('content')
      expect(fs2.readFile('/docs/readme.md')).toBe('readme')
    })
  })
})
