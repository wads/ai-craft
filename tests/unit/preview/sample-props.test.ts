import { describe, it, expect } from 'vitest'
import { extractPropNames, generateSampleProps, extractEnumDefaults } from '@/lib/preview/sample-props'

describe('extractPropNames', () => {
  it('関数コンポーネントのpropsを抽出する', () => {
    const code = `function StatCard({ title, value, trend, className }: StatCardProps) {
  return <div>{title}</div>
}`
    const names = extractPropNames(code, 'StatCard')
    expect(names).toEqual(['title', 'value', 'trend', 'className'])
  })

  it('デフォルト値付きpropsを抽出する', () => {
    const code = `function Button({ variant = "default", size = "md", children }: Props) {
  return <button>{children}</button>
}`
    const names = extractPropNames(code, 'Button')
    expect(names).toEqual(['variant', 'size', 'children'])
  })

  it('スプレッド演算子は除外する', () => {
    const code = `function Card({ title, ...rest }: Props) {
  return <div>{title}</div>
}`
    const names = extractPropNames(code, 'Card')
    expect(names).toEqual(['title'])
  })

  it('constアロー関数コンポーネントのpropsを抽出する', () => {
    const code = `const StatCard = ({ title, value }: StatCardProps) => {
  return <div>{title}</div>
}`
    const names = extractPropNames(code, 'StatCard')
    expect(names).toEqual(['title', 'value'])
  })
})

describe('generateSampleProps', () => {
  it('既知のprop名にサンプル値を割り当てる', () => {
    const result = generateSampleProps(['title', 'value', 'description'])
    expect(result).toContain('title:')
    expect(result).toContain('value:')
    expect(result).toContain('description:')
  })

  it('空のprop名リストでは空オブジェクトを返す', () => {
    expect(generateSampleProps([])).toBe('{}')
  })

  it('未知のprop名は含めない', () => {
    const result = generateSampleProps(['unknownPropXyz'])
    expect(result).toBe('{}')
  })

  it('boolean props（disabled, isActive, isLoading）のサンプル値を生成する', () => {
    const result = generateSampleProps(['disabled', 'isActive', 'isLoading'])
    expect(result).toContain('disabled:')
    expect(result).toContain('isActive:')
    expect(result).toContain('isLoading:')
    // boolean値であること
    expect(result).toMatch(/disabled:\s*(true|false)/)
    expect(result).toMatch(/isActive:\s*(true|false)/)
  })

  it('callback props（onClick, onChange）のno-op関数を生成する', () => {
    const result = generateSampleProps(['onClick', 'onChange'])
    expect(result).toContain('onClick:')
    expect(result).toContain('onChange:')
    expect(result).toMatch(/onClick:\s*function/)
    expect(result).toMatch(/onChange:\s*function/)
  })

  it('array props（items, options）のサンプル配列を生成する', () => {
    const result = generateSampleProps(['items', 'options'])
    expect(result).toContain('items:')
    expect(result).toContain('options:')
    expect(result).toMatch(/items:\s*\[/)
    expect(result).toMatch(/options:\s*\[/)
  })

  it('パターンマッチ: on[A-Z]* → callback', () => {
    const result = generateSampleProps(['onSubmit', 'onDelete'])
    expect(result).toContain('onSubmit:')
    expect(result).toContain('onDelete:')
    expect(result).toMatch(/onSubmit:\s*function/)
    expect(result).toMatch(/onDelete:\s*function/)
  })

  it('パターンマッチ: is[A-Z]*/has[A-Z]* → boolean', () => {
    const result = generateSampleProps(['isVisible', 'hasError'])
    expect(result).toContain('isVisible:')
    expect(result).toContain('hasError:')
    expect(result).toMatch(/isVisible:\s*(true|false)/)
    expect(result).toMatch(/hasError:\s*(true|false)/)
  })

  it('enumDefaultsが渡された場合、enum値を優先する', () => {
    const enumDefaults = { status: 'OrderStatus.Pending' }
    const result = generateSampleProps(['status', 'title'], enumDefaults)
    expect(result).toContain('status: OrderStatus.Pending')
    // 既知のpropはそのまま
    expect(result).toContain('title:')
  })
})

describe('extractEnumDefaults', () => {
  it('enum名がprop名のサフィックスにマッチする場合、最初のenum値を返す', () => {
    const code = `
enum OrderStatus {
  Pending,
  Processing,
  Shipped,
  Delivered,
}
function OrderCard({ status }: Props) { return <div /> }
`
    const defaults = extractEnumDefaults(code, ['status'])
    expect(defaults).toHaveProperty('status')
    expect(defaults.status).toBe('OrderStatus.Pending')
  })

  it('文字列値のenumでも正しく抽出する', () => {
    const code = `
enum Priority {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
}
function Task({ priority }: Props) { return <div /> }
`
    const defaults = extractEnumDefaults(code, ['priority'])
    expect(defaults.priority).toBe('Priority.Low')
  })

  it('enumが存在しない場合は空オブジェクトを返す', () => {
    const code = `function Card({ title }: Props) { return <div /> }`
    const defaults = extractEnumDefaults(code, ['title'])
    expect(defaults).toEqual({})
  })

  it('マッチしないprop名には値を設定しない', () => {
    const code = `
enum Color { Red, Blue }
function Card({ title }: Props) { return <div /> }
`
    const defaults = extractEnumDefaults(code, ['title'])
    expect(defaults).toEqual({})
  })
})
