import { describe, it, expect } from 'vitest'
import { extractPropNames, generateSampleProps } from '@/lib/preview/sample-props'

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
})
