/**
 * TypeScriptの型定義（interface, type）を除去する
 * Babelのtypescriptプリセットが解析できない複雑な型構文への対策
 */
export function stripTypeScriptTypes(code: string): string {
  let result = code

  // interface宣言を除去（ネストした{}にも対応）
  result = stripInterfaceDeclarations(result)

  // type宣言を除去（export付きも対応）
  result = result.replace(/(?:export\s+)?type\s+\w+\s*=\s*[^;]+;/g, '')

  return result
}

/**
 * interface宣言をブレース深度を追跡して除去する
 */
function stripInterfaceDeclarations(code: string): string {
  const interfacePattern = /(?:export\s+)?interface\s+\w+(?:\s+extends\s+[^{]+)?\s*\{/g
  let result = ''
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = interfacePattern.exec(code)) !== null) {
    // interface開始位置の前までをresultに追加
    result += code.slice(lastIndex, match.index)

    // 開き{の位置から、対応する閉じ}を探す
    let depth = 1
    let i = match.index + match[0].length
    while (i < code.length && depth > 0) {
      if (code[i] === '{') depth++
      if (code[i] === '}') depth--
      i++
    }

    lastIndex = i
  }

  result += code.slice(lastIndex)
  return result
}
