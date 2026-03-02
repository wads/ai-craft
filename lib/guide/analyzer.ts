export interface AnalyzedComponent {
  name: string
  path: string
  props: AnalyzedProp[]
  dependencies: string[]
  exports: string[]
}

export interface AnalyzedProp {
  name: string
  type: string
  required: boolean
}

/**
 * VFS内のファイルマップからコンポーネントを解析
 */
export function analyzeComponents(
  files: Map<string, string>
): AnalyzedComponent[] {
  const results: AnalyzedComponent[] = []

  for (const [path, content] of files) {
    if (!isComponentFile(path, content)) continue

    const name = extractComponentName(content, path)
    if (!name) continue

    results.push({
      name,
      path,
      props: extractProps(content),
      dependencies: extractDependencies(content),
      exports: extractExports(content),
    })
  }

  return results
}

function isComponentFile(path: string, content: string): boolean {
  if (!path.match(/\.(tsx|jsx)$/)) return false
  // JSXを含むかチェック
  return /<[A-Z]/.test(content) || /return\s*\(?\s*</.test(content)
}

function extractComponentName(content: string, path: string): string | null {
  // export function ComponentName
  const funcMatch = content.match(
    /export\s+(?:default\s+)?function\s+([A-Z][a-zA-Z0-9]*)/
  )
  if (funcMatch) return funcMatch[1]

  // export const ComponentName
  const constMatch = content.match(
    /export\s+(?:default\s+)?const\s+([A-Z][a-zA-Z0-9]*)/
  )
  if (constMatch) return constMatch[1]

  // ファイル名から推測
  const fileName = path.split('/').pop()?.replace(/\.(tsx|jsx)$/, '')
  if (fileName && /^[A-Z]/.test(fileName)) return fileName

  return null
}

function extractProps(content: string): AnalyzedProp[] {
  const props: AnalyzedProp[] = []

  // interface XxxProps { ... } パターン
  const interfaceMatch = content.match(
    /interface\s+\w*Props\s*\{([^}]+)\}/s
  )
  if (interfaceMatch) {
    const body = interfaceMatch[1]
    const propLines = body.split('\n').filter((l) => l.trim() && !l.trim().startsWith('//'))

    for (const line of propLines) {
      const match = line.match(/^\s*(\w+)(\?)?:\s*(.+?)(?:;|\s*$)/)
      if (match) {
        props.push({
          name: match[1],
          type: match[3].trim().replace(/;$/, ''),
          required: !match[2],
        })
      }
    }
  }

  // type XxxProps = { ... } パターン
  const typeMatch = content.match(
    /type\s+\w*Props\s*=\s*\{([^}]+)\}/s
  )
  if (typeMatch && props.length === 0) {
    const body = typeMatch[1]
    const propLines = body.split('\n').filter((l) => l.trim() && !l.trim().startsWith('//'))

    for (const line of propLines) {
      const match = line.match(/^\s*(\w+)(\?)?:\s*(.+?)(?:;|\s*$)/)
      if (match) {
        props.push({
          name: match[1],
          type: match[3].trim().replace(/;$/, ''),
          required: !match[2],
        })
      }
    }
  }

  return props
}

function extractDependencies(content: string): string[] {
  const deps: string[] = []
  const importRegex = /import\s+(?:.*?)\s+from\s+['"]([^'"]+)['"]/g
  let match

  while ((match = importRegex.exec(content)) !== null) {
    // reactは除外（標準）
    if (match[1] !== 'react') {
      deps.push(match[1])
    }
  }

  return deps
}

function extractExports(content: string): string[] {
  const exports: string[] = []

  // export function/const/class Name
  const namedExports = content.matchAll(
    /export\s+(?:default\s+)?(?:function|const|class)\s+([A-Za-z_]\w*)/g
  )
  for (const m of namedExports) {
    exports.push(m[1])
  }

  return exports
}
