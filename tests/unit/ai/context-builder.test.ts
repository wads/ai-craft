import { describe, it, expect } from 'vitest'
import { buildAIContext } from '@/lib/ai/context-builder'
import type { ProjectContext } from '@/types/scanner'

describe('ContextBuilder', () => {
  const mockProjectContext: ProjectContext = {
    framework: 'nextjs',
    designSystem: {
      colors: {
        primary: '#3B82F6',
        secondary: '#10B981',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
    components: [
      {
        name: 'Button',
        path: '/components/Button.tsx',
        exports: ['Button'],
        imports: [
          { source: '@/lib/utils', imports: ['cn'] },
        ],
        usage: '<Button />',
      },
    ],
    pages: [
      {
        path: '/app/page.tsx',
        route: '/',
      },
    ],
  }

  it('ProjectContextからAIプロンプトを生成できる', () => {
    const context = buildAIContext(mockProjectContext)

    expect(context).toBeDefined()
    expect(typeof context).toBe('string')
    expect(context.length).toBeGreaterThan(0)
  })

  it('デザインシステム情報を含む', () => {
    const context = buildAIContext(mockProjectContext)

    expect(context).toContain('デザインシステム')
    expect(context).toContain('primary')
    expect(context).toContain('#3B82F6')
  })

  it('既存コンポーネント情報を含む', () => {
    const context = buildAIContext(mockProjectContext)

    expect(context).toContain('コンポーネント')
    expect(context).toContain('Button')
    expect(context).toContain('@/lib/utils')
  })

  it('フレームワーク情報を含む', () => {
    const context = buildAIContext(mockProjectContext)

    expect(context).toContain('Next.js')
  })

  it('デザインシステムがない場合でもエラーにならない', () => {
    const minimalContext: ProjectContext = {
      components: [],
      pages: [],
    }

    const context = buildAIContext(minimalContext)

    expect(context).toBeDefined()
    expect(typeof context).toBe('string')
  })

  it('使用可能なコンポーネント一覧を含む', () => {
    const context = buildAIContext(mockProjectContext)

    expect(context).toContain('利用可能なコンポーネント')
    expect(context).toContain('Button')
  })
})
