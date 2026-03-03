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

  it('enum宣言をJSオブジェクトに変換する', () => {
    const code = `
enum Status {
  Active = 'active',
  Inactive = 'inactive',
  Pending = 'pending',
}

function StatusBadge({ status }: { status: string }) {
  return <span>{status}</span>
}
`
    const result = stripTypeScriptTypes(code)

    expect(result).not.toContain('enum Status')
    // JSオブジェクトとして残る
    expect(result).toContain('var Status')
    expect(result).toContain("Active: 'active'")
    expect(result).toContain("Inactive: 'inactive'")
    expect(result).toContain("Pending: 'pending'")
    expect(result).toContain('function StatusBadge')
  })

  it('数値enumをJSオブジェクトに変換する', () => {
    const code = `
enum Direction {
  Up,
  Down,
  Left,
  Right,
}

function Move() { return <div>{Direction.Up}</div> }
`
    const result = stripTypeScriptTypes(code)

    expect(result).not.toContain('enum Direction')
    expect(result).toContain('var Direction')
    expect(result).toContain('Up: 0')
    expect(result).toContain('Down: 1')
    expect(result).toContain('Left: 2')
    expect(result).toContain('Right: 3')
  })

  it('export付きenum宣言をJSオブジェクトに変換する', () => {
    const code = `
export enum Direction {
  Up = 'up',
  Down = 'down',
}

function Arrow() { return <div>arrow</div> }
`
    const result = stripTypeScriptTypes(code)

    expect(result).not.toContain('enum Direction')
    expect(result).toContain('var Direction')
    expect(result).toContain("Up: 'up'")
    expect(result).toContain('function Arrow')
  })

  it('複数行type（ブレース付き）を除去する', () => {
    const code = `
type CardProps = {
  title: string
  description: string
  count: number
}

function Card({ title }: { title: string }) {
  return <div>{title}</div>
}
`
    const result = stripTypeScriptTypes(code)

    expect(result).not.toContain('type CardProps')
    expect(result).not.toContain('description: string')
    expect(result).not.toContain('count: number')
    expect(result).toContain('function Card')
  })

  it('declare文を除去する', () => {
    const code = `
declare module 'my-module';
declare const __DEV__: boolean;
declare function log(msg: string): void;

function App() { return <div>App</div> }
`
    const result = stripTypeScriptTypes(code)

    expect(result).not.toContain('declare module')
    expect(result).not.toContain('declare const')
    expect(result).not.toContain('declare function')
    expect(result).toContain('function App')
  })
})
