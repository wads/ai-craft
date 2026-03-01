import { describe, it, expect } from 'vitest'
import { buildSystemPrompt } from '@/lib/ai/prompts/system-prompt'
import type { ProjectContext } from '@/types/scanner'

describe('buildSystemPrompt', () => {
  it('ProjectContext無しでベースプロンプトを返す', () => {
    const prompt = buildSystemPrompt()

    expect(prompt).toContain('UIコンポーネント生成アシスタント')
    expect(prompt).toContain('example.tsx')
    expect(prompt).not.toContain('デザインシステム')
  })

  it('ProjectContext有りでプロジェクト情報を含める', () => {
    const context: ProjectContext = {
      framework: 'nextjs',
      designSystem: {
        colors: { primary: '#3b82f6', secondary: '#10b981' },
      },
      components: [
        {
          name: 'Button',
          path: '/components/ui/Button.tsx',
          props: [{ name: 'variant', type: 'string', required: false }],
        },
      ],
      pages: [],
    }

    const prompt = buildSystemPrompt(context)

    expect(prompt).toContain('UIコンポーネント生成アシスタント')
    expect(prompt).toContain('Next.js')
    expect(prompt).toContain('デザインシステム')
    expect(prompt).toContain('Button')
  })

  it('ProjectContextのフレームワーク情報が反映される', () => {
    const context: ProjectContext = {
      framework: 'react',
      components: [],
      pages: [],
    }

    const prompt = buildSystemPrompt(context)

    expect(prompt).toContain('React')
  })
})
