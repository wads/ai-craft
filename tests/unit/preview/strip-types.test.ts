import { describe, it, expect } from 'vitest'
import { stripTypeScriptTypes } from '@/lib/preview/strip-types'

describe('stripTypeScriptTypes', () => {
  it('interface宣言を除去する', () => {
    const code = `
interface Props {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4;
  className?: string;
}

function Component(props: Props) {
  return <div>{props.children}</div>
}
`
    const result = stripTypeScriptTypes(code)

    expect(result).not.toContain('interface Props')
    expect(result).not.toContain('columns?: 1 | 2 | 3 | 4')
    expect(result).toContain('function Component')
  })

  it('type宣言を除去する', () => {
    const code = `
type Variant = 'primary' | 'secondary' | 'danger';

function Button({ variant }: { variant: Variant }) {
  return <button>{variant}</button>
}
`
    const result = stripTypeScriptTypes(code)

    expect(result).not.toContain("type Variant")
    expect(result).toContain('function Button')
  })

  it('export付きのinterface/typeも除去する', () => {
    const code = `
export interface CardProps {
  title: string;
  count: number;
}

export type Size = 'sm' | 'md' | 'lg';

function Card({ title }: CardProps) {
  return <div>{title}</div>
}
`
    const result = stripTypeScriptTypes(code)

    expect(result).not.toContain('interface CardProps')
    expect(result).not.toContain("type Size")
    expect(result).toContain('function Card')
  })

  it('ネストした{}を含むinterfaceを除去する', () => {
    const code = `
interface DashboardCardProps {
  icon?: React.ReactNode;
  style?: {
    color: string;
  };
  className?: string;
  variant?: 'default' | 'primary';
}

function DashboardCard({ children }: DashboardCardProps) {
  return <div>{children}</div>
}
`
    const result = stripTypeScriptTypes(code)

    expect(result).not.toContain('interface DashboardCardProps')
    expect(result).not.toContain('className?: string')
    expect(result).not.toContain('color: string')
    expect(result).toContain('function DashboardCard')
  })

  it('通常のコードには影響しない', () => {
    const code = `
function Hello() {
  const name = "World";
  return <div>Hello {name}</div>
}
`
    const result = stripTypeScriptTypes(code)

    expect(result).toContain('function Hello')
    expect(result).toContain('const name = "World"')
  })
})
