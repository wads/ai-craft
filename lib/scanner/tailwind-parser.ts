import type { DesignSystem } from '@/types/scanner'

/**
 * Tailwind設定ファイルをパースしてデザインシステム情報を抽出
 * 注: セキュリティのため、evalは使用せず正規表現で抽出
 */
export async function parseTailwindConfig(
  content: string,
  format: 'js' | 'ts'
): Promise<DesignSystem> {
  if (!content || content.trim().length === 0) {
    return {}
  }

  try {
    const designSystem: DesignSystem = {}

    // theme.extend または theme を抽出
    const themeMatch = content.match(
      /theme:\s*\{[^}]*extend:\s*\{([^}]+(?:\{[^}]*\}[^}]*)*)\}/s
    ) || content.match(/theme:\s*\{([^}]+(?:\{[^}]*\}[^}]*)*)\}/s)

    if (!themeMatch) {
      return designSystem
    }

    const themeContent = themeMatch[1]

    // Colors を抽出（ネストした括弧に対応）
    const colorsMatch = extractNestedObject(themeContent, 'colors')
    if (colorsMatch) {
      designSystem.colors = extractKeyValuePairs(colorsMatch)
    }

    // Font family を抽出
    const fontFamilyContent = extractNestedObject(themeContent, 'fontFamily')
    if (fontFamilyContent) {
      designSystem.fontFamily = {}

      // 配列形式のフォントファミリーを抽出
      const fontMatches = fontFamilyContent.matchAll(
        /(\w+):\s*\[([^\]]+)\]/g
      )
      for (const match of fontMatches) {
        const key = match[1]
        const values = match[2]
          .split(',')
          .map(v => v.trim().replace(/['"]/g, ''))
        designSystem.fontFamily[key] = values
      }
    }

    // Spacing を抽出
    const spacingContent = extractNestedObject(themeContent, 'spacing')
    if (spacingContent) {
      designSystem.spacing = extractKeyValuePairs(spacingContent)
    }

    // Border radius を抽出
    const borderRadiusContent = extractNestedObject(themeContent, 'borderRadius')
    if (borderRadiusContent) {
      designSystem.borderRadius = extractKeyValuePairs(borderRadiusContent)
    }

    // Font size を抽出
    const fontSizeContent = extractNestedObject(themeContent, 'fontSize')
    if (fontSizeContent) {
      designSystem.fontSize = extractKeyValuePairs(fontSizeContent)
    }

    return designSystem
  } catch (error) {
    console.warn('Failed to parse Tailwind config:', error)
    return {}
  }
}

/**
 * ネストしたオブジェクトを抽出
 */
function extractNestedObject(content: string, key: string): string | null {
  const regex = new RegExp(`${key}:\\s*\\{`, 'g')
  const match = regex.exec(content)

  if (!match) return null

  let depth = 1
  let i = match.index + match[0].length
  let extracted = ''

  while (i < content.length && depth > 0) {
    const char = content[i]
    if (char === '{') depth++
    if (char === '}') depth--

    if (depth > 0) {
      extracted += char
    }
    i++
  }

  return extracted
}

/**
 * キーバリューペアを抽出
 * 例: "primary: '#3B82F6', secondary: '#10B981'"
 */
function extractKeyValuePairs(content: string): Record<string, string> {
  const result: Record<string, string> = {}

  // より包括的なパターンマッチング
  // キー: 値 の形式（キーはクォートあり/なし、数値含む）
  const patterns = [
    // 'key': 'value' or "key": "value"
    /(['"])([^'"]+)\1\s*:\s*(['"])([^'"]+)\3/g,
    // key: 'value' or key: "value"
    /(\w+(?:-\w+)*)\s*:\s*(['"])([^'"]+)\2/g,
    // 'key': value or "key": value (no quotes on value)
    /(['"])([^'"]+)\1\s*:\s*([^,}\n]+)/g,
  ]

  for (const pattern of patterns) {
    const matches = content.matchAll(pattern)
    for (const match of matches) {
      let key: string
      let value: string

      if (match[0].startsWith("'") || match[0].startsWith('"')) {
        // クォート付きキー
        key = match[2]
        value = match[4] || match[3]
      } else {
        // クォートなしキー
        key = match[1]
        value = match[3] || match[2]
      }

      if (value) {
        // 末尾のコメントやカンマを削除
        value = value.replace(/\/\/.*$/, '').replace(/,$/, '').trim()
        // クォートを削除
        value = value.replace(/^['"`]|['"`]$/g, '')

        if (value && !result[key]) {
          result[key] = value
        }
      }
    }
  }

  return result
}
