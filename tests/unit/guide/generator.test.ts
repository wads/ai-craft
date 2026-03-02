import { describe, it, expect } from 'vitest'
import { generateGuide } from '@/lib/guide/generator'

describe('generateGuide', () => {
  it('ファイルマップからMarkdownガイドを生成する', () => {
    const files = new Map<string, string>([
      [
        '/Button.tsx',
        `import React from 'react'
interface ButtonProps {
  label: string
  onClick?: () => void
}
export function Button({ label, onClick }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>
}`,
      ],
    ])

    const guide = generateGuide({ files })

    expect(guide).toContain('# 実装ガイド')
    expect(guide).toContain('コンポーネント数: **1**')
    expect(guide).toContain('Button')
    expect(guide).toContain('label')
    expect(guide).toContain('実装タスクリスト')
  })

  it('ProjectContextのフレームワーク情報を含める', () => {
    const files = new Map<string, string>([
      ['/App.tsx', 'export function App() { return <div>Hello</div> }'],
    ])

    const guide = generateGuide({
      files,
      projectContext: {
        framework: 'nextjs',
        components: [],
        pages: [],
      },
    })

    expect(guide).toContain('nextjs')
  })

  it('空のファイルマップでも基本構造を持つ', () => {
    const guide = generateGuide({ files: new Map() })

    expect(guide).toContain('# 実装ガイド')
    expect(guide).toContain('コンポーネント数: **0**')
  })
})
