import { describe, it, expect } from 'vitest'
import JSZip from 'jszip'
import { extractZip } from '@/lib/scanner/zip-extractor'

describe('ZipExtractor', () => {
  async function createTestZip(): Promise<Buffer> {
    const zip = new JSZip()

    // Add files
    zip.file('package.json', '{"name": "test-project"}')
    zip.file('src/App.tsx', 'export default function App() {}')
    zip.file('src/components/Button.tsx', 'export function Button() {}')
    zip.file('tailwind.config.js', 'module.exports = {}')

    // Add empty directory
    zip.folder('public')

    return await zip.generateAsync({ type: 'nodebuffer' })
  }

  it('Zipファイルからファイルを抽出できる', async () => {
    const zipBuffer = await createTestZip()
    const result = await extractZip(zipBuffer)

    expect(result.files.size).toBeGreaterThan(0)
    expect(result.files.has('package.json')).toBe(true)
    expect(result.files.has('src/App.tsx')).toBe(true)
    expect(result.files.has('src/components/Button.tsx')).toBe(true)
  })

  it('ファイルの内容を正しく読み取れる', async () => {
    const zipBuffer = await createTestZip()
    const result = await extractZip(zipBuffer)

    const packageJson = result.files.get('package.json')
    expect(packageJson).toContain('test-project')
  })

  it('ディレクトリ構造を把握できる', async () => {
    const zipBuffer = await createTestZip()
    const result = await extractZip(zipBuffer)

    expect(result.directories.has('src')).toBe(true)
    expect(result.directories.has('src/components')).toBe(true)
    expect(result.directories.has('public')).toBe(true)
  })

  it('node_modulesを除外する', async () => {
    const zip = new JSZip()
    zip.file('src/App.tsx', 'content')
    zip.file('node_modules/package/index.js', 'content')

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' })
    const result = await extractZip(zipBuffer)

    expect(result.files.has('src/App.tsx')).toBe(true)
    expect(result.files.has('node_modules/package/index.js')).toBe(false)
  })

  it('共通ルートフォルダのプレフィックスを除去する', async () => {
    const zip = new JSZip()
    zip.file('my-project/package.json', '{"name": "test"}')
    zip.file('my-project/src/App.tsx', 'export default function App() {}')
    zip.file('my-project/src/components/Button.tsx', 'export function Button() {}')

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' })
    const result = await extractZip(zipBuffer)

    expect(result.files.has('package.json')).toBe(true)
    expect(result.files.has('src/App.tsx')).toBe(true)
    expect(result.files.has('src/components/Button.tsx')).toBe(true)
    expect(result.files.has('my-project/package.json')).toBe(false)
  })

  it('プレフィックス除去後もnode_modulesを除外する', async () => {
    const zip = new JSZip()
    zip.file('my-project/src/App.tsx', 'content')
    zip.file('my-project/node_modules/pkg/index.js', 'content')

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' })
    const result = await extractZip(zipBuffer)

    expect(result.files.has('src/App.tsx')).toBe(true)
    expect(result.files.has('node_modules/pkg/index.js')).toBe(false)
  })

  it('__MACOSXメタデータを除外する', async () => {
    const zip = new JSZip()
    zip.file('src/App.tsx', 'content')
    zip.file('__MACOSX/src/._App.tsx', 'metadata')
    zip.file('__MACOSX/._src', 'metadata')

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' })
    const result = await extractZip(zipBuffer)

    expect(result.files.has('src/App.tsx')).toBe(true)
    expect(result.files.has('__MACOSX/src/._App.tsx')).toBe(false)
    expect(result.files.has('__MACOSX/._src')).toBe(false)
  })

  it('__MACOSXがあってもプレフィックス除去が正しく動作する', async () => {
    const zip = new JSZip()
    zip.file('remosys/package.json', '{"name": "test", "dependencies": {"next": "14"}}')
    zip.file('remosys/src/App.tsx', 'content')
    zip.file('remosys/components/Button.tsx', 'content')
    zip.file('__MACOSX/remosys/._package.json', 'metadata')
    zip.file('__MACOSX/remosys/src/._App.tsx', 'metadata')

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' })
    const result = await extractZip(zipBuffer)

    // __MACOSXは除外されている
    expect(result.files.has('__MACOSX/remosys/._package.json')).toBe(false)
    // プレフィックス remosys/ が除去されている
    expect(result.files.has('package.json')).toBe(true)
    expect(result.files.has('src/App.tsx')).toBe(true)
    expect(result.files.has('components/Button.tsx')).toBe(true)
  })

  it('.nextや.gitを除外する', async () => {
    const zip = new JSZip()
    zip.file('src/App.tsx', 'content')
    zip.file('.next/cache/file.js', 'content')
    zip.file('.git/config', 'content')

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' })
    const result = await extractZip(zipBuffer)

    expect(result.files.has('src/App.tsx')).toBe(true)
    expect(result.files.has('.next/cache/file.js')).toBe(false)
    expect(result.files.has('.git/config')).toBe(false)
  })
})
