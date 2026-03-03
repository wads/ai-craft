import { describe, it, expect } from 'vitest'
import { extractImportedNames, generateStubs } from '@/lib/preview/import-stubs'

describe('extractImportedNames', () => {
  it('名前付きimportを抽出する', () => {
    const code = `import { Card, CardContent, CardHeader } from '@/components/ui/card'`
    const names = extractImportedNames(code)
    expect(names).toContain('Card')
    expect(names).toContain('CardContent')
    expect(names).toContain('CardHeader')
  })

  it('デフォルトimportを抽出する', () => {
    const code = `import React from 'react'`
    const names = extractImportedNames(code)
    expect(names).toContain('React')
  })

  it('リネームimportを抽出する', () => {
    const code = `import { ArrowUp as UpIcon } from 'lucide-react'`
    const names = extractImportedNames(code)
    expect(names).toContain('UpIcon')
    expect(names).not.toContain('ArrowUp')
  })

  it('複数のimport文を処理する', () => {
    const code = `
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowUp, TrendingUp } from 'lucide-react'
`
    const names = extractImportedNames(code)
    expect(names).toEqual(expect.arrayContaining(['cn', 'Card', 'CardContent', 'ArrowUp', 'TrendingUp']))
  })

  it('type importは無視する', () => {
    const code = `
import type { ReactNode } from 'react'
import { type VariantProps, cva } from 'class-variance-authority'
`
    const names = extractImportedNames(code)
    expect(names).not.toContain('ReactNode')
    expect(names).not.toContain('VariantProps')
    expect(names).toContain('cva')
  })
})

describe('generateStubs', () => {
  it('PascalCaseの名前をコンポーネントスタブにする', () => {
    const stubs = generateStubs(['Card', 'Badge'])
    expect(stubs).toContain('function Card')
    expect(stubs).toContain('function Badge')
    expect(stubs).toContain('children')
  })

  it('camelCaseの名前をユーティリティスタブにする', () => {
    const stubs = generateStubs(['someUtil'])
    expect(stubs).toContain('function someUtil')
  })

  it('cn/clsx/twMergeはクラス結合スタブにする', () => {
    const stubs = generateStubs(['cn', 'clsx', 'twMerge'])
    // 実行可能か検証
    const fn = new Function('React', stubs + '\nreturn cn("a", "b");')
    expect(fn({})).toBe('a b')
  })

  it('React等の既知グローバルはスタブしない', () => {
    const stubs = generateStubs(['React', 'ReactDOM', 'useState', 'createElement'])
    expect(stubs).not.toContain('function React')
    expect(stubs).not.toContain('function useState')
  })

  it('既知コンポーネント（Card系）がセマンティックなスタイルで生成される', () => {
    const stubs = generateStubs(['Card', 'CardHeader', 'CardContent', 'CardTitle', 'CardDescription', 'CardFooter'])
    // dashedスタイルを含まない
    expect(stubs).not.toContain('dashed')
    // 各コンポーネントのスタブが存在する
    expect(stubs).toContain('function Card')
    expect(stubs).toContain('function CardHeader')
    expect(stubs).toContain('function CardContent')
    expect(stubs).toContain('function CardTitle')
    expect(stubs).toContain('function CardFooter')
  })

  it('既知コンポーネント（Button）がvariant対応のスタイルで生成される', () => {
    const stubs = generateStubs(['Button'])
    expect(stubs).toContain('function Button')
    expect(stubs).not.toContain('dashed')
    // buttonタグを使用
    expect(stubs).toContain("'button'")
  })

  it('既知コンポーネント（Badge）がスタイル付きで生成される', () => {
    const stubs = generateStubs(['Badge'])
    expect(stubs).toContain('function Badge')
    expect(stubs).not.toContain('dashed')
  })

  it('既知コンポーネント（Input/Label）がフォーム要素として生成される', () => {
    const stubs = generateStubs(['Input', 'Label'])
    expect(stubs).toContain('function Input')
    expect(stubs).toContain('function Label')
    expect(stubs).toContain("'input'")
    expect(stubs).toContain("'label'")
  })

  it('未登録のPascalCase名はsolid thin borderスタブになる', () => {
    const stubs = generateStubs(['UnknownWidget'])
    expect(stubs).toContain('function UnknownWidget')
    // dashedではなくsolidボーダー
    expect(stubs).not.toContain('dashed')
    expect(stubs).toContain('solid')
  })
})
