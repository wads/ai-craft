import { describe, it, expect } from 'vitest'
import { analyzeComponents } from '@/lib/guide/analyzer'

describe('analyzeComponents', () => {
  it('コンポーネントの依存関係を解析する', () => {
    const files = new Map<string, string>([
      [
        '/Button.tsx',
        `import React from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps {
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
  onClick?: () => void
}

export function Button({ variant = 'primary', size = 'md', children, onClick }: ButtonProps) {
  return <button className={cn('btn', variant, size)} onClick={onClick}>{children}</button>
}`,
      ],
      [
        '/Card.tsx',
        `import React from 'react'
import { Button } from './Button'

interface CardProps {
  title: string
  description?: string
}

export function Card({ title, description }: CardProps) {
  return (
    <div className="card">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      <Button>Action</Button>
    </div>
  )
}`,
      ],
    ])

    const result = analyzeComponents(files)

    expect(result).toHaveLength(2)

    const button = result.find((c) => c.name === 'Button')
    expect(button).toBeDefined()
    expect(button!.props).toHaveLength(4)
    expect(button!.dependencies).toContain('@/lib/utils')

    const card = result.find((c) => c.name === 'Card')
    expect(card).toBeDefined()
    expect(card!.dependencies).toContain('./Button')
  })

  it('空のファイルマップで空配列を返す', () => {
    const result = analyzeComponents(new Map())
    expect(result).toEqual([])
  })

  it('非コンポーネントファイルをスキップする', () => {
    const files = new Map<string, string>([
      ['/utils.ts', 'export function cn(...args: string[]) { return args.join(" ") }'],
      ['/types.ts', 'export interface Config { debug: boolean }'],
    ])

    const result = analyzeComponents(files)
    expect(result).toEqual([])
  })
})
