import { describe, it, expect } from 'vitest'
import JSZip from 'jszip'
import { scanProject } from '@/lib/scanner'

describe('ProjectScanner', () => {
  async function createTestProjectZip(): Promise<Buffer> {
    const zip = new JSZip()

    // Tailwind config
    zip.file('tailwind.config.js', `
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#3B82F6',
        secondary: '#10B981',
      },
    },
  },
}
    `)

    // Components
    zip.file('src/components/Button.tsx', `
import { cn } from '@/lib/utils'

export function Button() {
  return <button className={cn()}>Button</button>
}
    `)

    zip.file('src/components/Card.tsx', `
export default function Card() {
  return <div>Card</div>
}
    `)

    // Page
    zip.file('src/app/page.tsx', `
import { Button } from '@/components/Button'

export default function Home() {
  return <Button />
}
    `)

    // Package.json (Next.js detection)
    zip.file('package.json', `
{
  "name": "test-project",
  "dependencies": {
    "next": "15.0.0",
    "react": "19.0.0"
  }
}
    `)

    return await zip.generateAsync({ type: 'nodebuffer' })
  }

  it('プロジェクト全体をスキャンできる', async () => {
    const zipBuffer = await createTestProjectZip()
    const context = await scanProject(zipBuffer)

    expect(context).toBeDefined()
    expect(context.framework).toBe('nextjs')
  })

  it('デザインシステムを抽出できる', async () => {
    const zipBuffer = await createTestProjectZip()
    const context = await scanProject(zipBuffer)

    expect(context.designSystem).toBeDefined()
    expect(context.designSystem?.colors?.primary).toBe('#3B82F6')
    expect(context.designSystem?.colors?.secondary).toBe('#10B981')
  })

  it('コンポーネントを検出できる', async () => {
    const zipBuffer = await createTestProjectZip()
    const context = await scanProject(zipBuffer)

    expect(context.components).toBeDefined()
    expect(context.components.length).toBeGreaterThan(0)

    const button = context.components.find(c => c.name === 'Button')
    expect(button).toBeDefined()
    expect(button?.exports).toContain('Button')

    const card = context.components.find(c => c.name === 'Card')
    expect(card).toBeDefined()
    expect(card?.exports).toContain('default')
  })

  it('ページを検出できる', async () => {
    const zipBuffer = await createTestProjectZip()
    const context = await scanProject(zipBuffer)

    expect(context.pages).toBeDefined()
    expect(context.pages.length).toBeGreaterThan(0)

    const homePage = context.pages.find(p => p.path.includes('page.tsx'))
    expect(homePage).toBeDefined()
  })

  it('macOS ZIPでもフレームワークを検出できる', async () => {
    const zip = new JSZip()
    zip.file('remosys/package.json', '{"dependencies": {"next": "15.0.0"}}')
    zip.file('remosys/src/App.tsx', 'export default function App() {}')
    zip.file('__MACOSX/remosys/._package.json', 'metadata')

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' })
    const context = await scanProject(zipBuffer)

    expect(context.framework).toBe('nextjs')
  })

  it('深い階層にpackage.jsonがあってもフレームワークを検出できる', async () => {
    // プレフィックス除去が失敗するケース（複数ルートフォルダ）でもフォールバックで検出
    const zip = new JSZip()
    zip.file('project/subdir/package.json', '{"dependencies": {"next": "15.0.0"}}')
    zip.file('other/file.txt', 'content')

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' })
    const context = await scanProject(zipBuffer)

    expect(context.framework).toBe('nextjs')
  })

  it('空のZipでもエラーにならない', async () => {
    const zip = new JSZip()
    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' })

    const context = await scanProject(zipBuffer)

    expect(context).toBeDefined()
    expect(context.components).toEqual([])
    expect(context.pages).toEqual([])
  })
})
