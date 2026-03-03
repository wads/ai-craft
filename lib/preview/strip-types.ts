/**
 * TypeScriptの型定義（interface, type）を除去する
 * Babelのtypescriptプリセットが解析できない複雑な型構文への対策
 */
export function stripTypeScriptTypes(code: string): string {
  let result = code

  // interface宣言を除去（ネストした{}にも対応）
  result = stripBraceBlock(result, /(?:export\s+)?interface\s+\w+(?:\s+extends\s+[^{]+)?\s*\{/g)

  // enum宣言をJSオブジェクトに変換
  result = convertEnumsToObjects(result)

  // type宣言を除去（セミコロン終端の1行type）
  result = result.replace(/(?:export\s+)?type\s+\w+\s*=\s*[^;{]+;/g, '')

  // type宣言を除去（ブレース付き複数行type）
  result = stripBraceBlock(result, /(?:export\s+)?type\s+\w+\s*=\s*\{/g)

  // declare文を除去
  result = result.replace(/(?:export\s+)?declare\s+(?:module|const|function|class|enum|type|interface)\s+[^;\n]*;/g, '')

  return result
}

/**
 * 正規表現パターンにマッチするブレース付きブロックを除去する
 * interfaceやenum等のネストした{}を含む宣言に対応
 */
function stripBraceBlock(code: string, pattern: RegExp): string {
  let result = ''
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(code)) !== null) {
    result += code.slice(lastIndex, match.index)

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

/**
 * enum宣言をJSオブジェクトに変換する
 * enum Status { Active = 'active' } → var Status = { Active: 'active' };
 */
function convertEnumsToObjects(code: string): string {
  const enumPattern = /(?:export\s+)?(?:const\s+)?enum\s+(\w+)\s*\{/g
  let result = ''
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = enumPattern.exec(code)) !== null) {
    result += code.slice(lastIndex, match.index)
    const enumName = match[1]

    // 閉じ}を探す
    let depth = 1
    let i = match.index + match[0].length
    while (i < code.length && depth > 0) {
      if (code[i] === '{') depth++
      if (code[i] === '}') depth--
      i++
    }

    // ブレース内のボディを取得
    const body = code.slice(match.index + match[0].length, i - 1)

    // メンバーをパースしてJSオブジェクトに変換
    const members = body.split(',').map(m => m.trim()).filter(Boolean)
    const entries: string[] = []
    let autoValue = 0

    for (const member of members) {
      const eqIndex = member.indexOf('=')
      if (eqIndex !== -1) {
        const key = member.slice(0, eqIndex).trim()
        const val = member.slice(eqIndex + 1).trim()
        if (!key) continue
        entries.push(`${key}: ${val}`)
        const numVal = Number(val)
        if (!isNaN(numVal)) autoValue = numVal + 1
      } else {
        if (!member) continue
        entries.push(`${member}: ${autoValue}`)
        autoValue++
      }
    }

    result += `var ${enumName} = { ${entries.join(', ')} };`
    lastIndex = i
  }

  result += code.slice(lastIndex)
  return result
}
