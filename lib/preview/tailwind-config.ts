/**
 * shadcn/ui CSS変数とTailwind CDN設定を生成する
 * プレビューiframe内でshadcn/uiのカラークラス（bg-primary等）を有効にする
 */

import type { DesignSystem } from '@/types/scanner'

// app/globals.css の :root 変数のデフォルト値
const DEFAULT_CSS_VARIABLES: Record<string, string> = {
  background: '0 0% 100%',
  foreground: '20 14.3% 4.1%',
  card: '0 0% 100%',
  'card-foreground': '20 14.3% 4.1%',
  popover: '0 0% 100%',
  'popover-foreground': '20 14.3% 4.1%',
  primary: '24.6 95% 53.1%',
  'primary-foreground': '60 9.1% 97.8%',
  secondary: '60 4.8% 95.9%',
  'secondary-foreground': '24 9.8% 10%',
  muted: '60 4.8% 95.9%',
  'muted-foreground': '25 5.3% 44.7%',
  accent: '60 4.8% 95.9%',
  'accent-foreground': '24 9.8% 10%',
  destructive: '0 84.2% 60.2%',
  'destructive-foreground': '60 9.1% 97.8%',
  border: '20 5.9% 90%',
  input: '20 5.9% 90%',
  ring: '24.6 95% 53.1%',
  radius: '0.5rem',
}

/**
 * CSS変数を生成する
 * designSystemが渡された場合、colorsをデフォルトにマージする
 */
export function generateCSSVariables(designSystem?: DesignSystem): string {
  const vars = { ...DEFAULT_CSS_VARIABLES }

  // designSystem.colors があればマージ
  if (designSystem?.colors) {
    for (const [key, value] of Object.entries(designSystem.colors)) {
      if (value) {
        vars[key] = value
      }
    }
  }

  const lines = Object.entries(vars)
    .map(([key, value]) => `    --${key}: ${value};`)
    .join('\n')

  return `:root {\n${lines}\n}`
}

// Tailwind CDN設定で使うカラーキー
const COLOR_KEYS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-foreground',
  'border',
  'input',
  'ring',
]

/**
 * Tailwind CDN用のconfig scriptコンテンツを生成する
 */
export function generateTailwindConfig(): string {
  const colorEntries = COLOR_KEYS.map((key) => {
    // card-foreground → card: { foreground: ... } ではなく、フラットに
    const jsKey = key.includes('-')
      ? `'${key}'`
      : key
    return `        ${jsKey}: 'hsl(var(--${key}))',`
  }).join('\n')

  return `tailwind.config = {
  theme: {
    extend: {
      colors: {
${colorEntries}
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
}`
}
