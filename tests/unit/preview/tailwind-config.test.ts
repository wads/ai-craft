import { describe, it, expect } from 'vitest'
import { generateCSSVariables, generateTailwindConfig } from '@/lib/preview/tailwind-config'

describe('generateCSSVariables', () => {
  it('デフォルトのshadcn/ui CSS変数を出力する', () => {
    const css = generateCSSVariables()

    // 主要なCSS変数が含まれていること
    expect(css).toContain('--primary:')
    expect(css).toContain('--secondary:')
    expect(css).toContain('--background:')
    expect(css).toContain('--foreground:')
    expect(css).toContain('--border:')
    expect(css).toContain('--muted:')
    expect(css).toContain('--accent:')
    expect(css).toContain('--destructive:')
    expect(css).toContain('--card:')
    expect(css).toContain('--ring:')
    expect(css).toContain('--radius:')
    // :root セレクタで囲まれていること
    expect(css).toContain(':root')
  })

  it('designSystemの色をマージする', () => {
    const designSystem = {
      colors: {
        primary: '210 100% 50%',
        accent: '150 60% 40%',
      },
    }
    const css = generateCSSVariables(designSystem)

    // マージされた値が使われること
    expect(css).toContain('--primary: 210 100% 50%')
    expect(css).toContain('--accent: 150 60% 40%')
    // マージされなかったデフォルト値は残ること
    expect(css).toContain('--secondary:')
    expect(css).toContain('--border:')
  })

  it('designSystemが空でもデフォルト値を出力する', () => {
    const css = generateCSSVariables({})

    expect(css).toContain('--primary:')
    expect(css).toContain('--background:')
  })
})

describe('generateTailwindConfig', () => {
  it('Tailwind CDN用のcolor設定を出力する', () => {
    const config = generateTailwindConfig()

    // tailwind.config の形式であること
    expect(config).toContain('tailwind.config')
    // hsl(var(--xxx)) 形式のカラー設定が含まれること
    expect(config).toContain('hsl(var(--primary))')
    expect(config).toContain('hsl(var(--secondary))')
    expect(config).toContain('hsl(var(--background))')
    expect(config).toContain('hsl(var(--foreground))')
    expect(config).toContain('hsl(var(--border))')
    expect(config).toContain('hsl(var(--muted))')
    expect(config).toContain('hsl(var(--accent))')
    expect(config).toContain('hsl(var(--destructive))')
    expect(config).toContain('hsl(var(--card))')
    expect(config).toContain('hsl(var(--ring))')
    // foreground サブキーも含まれること
    expect(config).toContain('hsl(var(--primary-foreground))')
    expect(config).toContain('hsl(var(--muted-foreground))')
  })

  it('borderRadiusの設定を含む', () => {
    const config = generateTailwindConfig()

    expect(config).toContain('borderRadius')
    expect(config).toContain('var(--radius)')
  })
})
