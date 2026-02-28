import type { ComponentInfo, ImportInfo, PropInfo } from '@/types/scanner'

/**
 * React/TypeScriptコンポーネントファイルを解析
 * 注: 簡素化のため正規表現ベース。完全なAST解析ではない。
 */
export function parseComponent(code: string, path: string): ComponentInfo {
  const fileName = path.split('/').pop()?.replace(/\.(tsx?|jsx?)$/, '') || 'unknown'

  const info: ComponentInfo = {
    name: fileName,
    path,
    exports: [],
    imports: [],
    props: [],
  }

  if (!code || code.trim().length === 0) {
    return info
  }

  // Exports を検出
  info.exports = extractExports(code)

  // Imports を検出
  info.imports = extractImports(code)

  // Props を検出（TypeScript interface/type から）
  info.props = extractProps(code)

  // 使用例を生成（簡易版）
  info.usage = generateUsageExample(info)

  return info
}

/**
 * Export文を検出
 */
function extractExports(code: string): string[] {
  const exports: string[] = []

  // export function Name
  const functionExports = code.matchAll(/export\s+function\s+(\w+)/g)
  for (const match of functionExports) {
    exports.push(match[1])
  }

  // export const Name
  const constExports = code.matchAll(/export\s+const\s+(\w+)/g)
  for (const match of constExports) {
    exports.push(match[1])
  }

  // export default
  if (code.includes('export default')) {
    exports.push('default')

    // export default function Name を検出
    const defaultFunctionMatch = code.match(/export\s+default\s+function\s+(\w+)/)
    if (defaultFunctionMatch && !exports.includes(defaultFunctionMatch[1])) {
      exports.push(defaultFunctionMatch[1])
    }
  }

  // export { Name }
  const namedExports = code.matchAll(/export\s*\{\s*([^}]+)\s*\}/g)
  for (const match of namedExports) {
    const names = match[1].split(',').map(n => n.trim())
    exports.push(...names)
  }

  return [...new Set(exports)] // 重複削除
}

/**
 * Import文を検出
 */
function extractImports(code: string): ImportInfo[] {
  const imports: ImportInfo[] = []

  // import { a, b } from 'source'
  const namedImports = code.matchAll(/import\s*\{\s*([^}]+)\s*\}\s*from\s*['"]([^'"]+)['"]/g)
  for (const match of namedImports) {
    const importNames = match[1].split(',').map(n => n.trim().split(/\s+as\s+/)[0])
    imports.push({
      source: match[2],
      imports: importNames,
    })
  }

  // import Name from 'source'
  const defaultImports = code.matchAll(/import\s+(\w+)\s+from\s*['"]([^'"]+)['"]/g)
  for (const match of defaultImports) {
    // 既に同じsourceがあるか確認
    const existing = imports.find(i => i.source === match[2])
    if (existing) {
      existing.imports.push(match[1])
    } else {
      imports.push({
        source: match[2],
        imports: [match[1]],
      })
    }
  }

  // import * as Name from 'source'
  const namespaceImports = code.matchAll(/import\s*\*\s*as\s+(\w+)\s+from\s*['"]([^'"]+)['"]/g)
  for (const match of namespaceImports) {
    imports.push({
      source: match[2],
      imports: [`* as ${match[1]}`],
    })
  }

  return imports
}

/**
 * Props（TypeScript interface/type から）を検出
 */
function extractProps(code: string): PropInfo[] {
  const props: PropInfo[] = []

  // interface XxxProps { ... }
  const interfaceMatches = code.matchAll(
    /interface\s+\w+Props\s*\{([^}]+)\}/gs
  )

  for (const match of interfaceMatches) {
    const propsContent = match[1]
    const propLines = propsContent.split('\n').map(line => line.trim()).filter(Boolean)

    for (const line of propLines) {
      // name?: type or name: type
      const propMatch = line.match(/^(\w+)(\?)?:\s*(.+)/)
      if (propMatch) {
        props.push({
          name: propMatch[1],
          required: !propMatch[2], // ? がなければrequired
          type: propMatch[3].replace(/[;,]$/, '').trim(),
        })
      }
    }
  }

  // type XxxProps = { ... }
  const typeMatches = code.matchAll(
    /type\s+\w+Props\s*=\s*\{([^}]+)\}/gs
  )

  for (const match of typeMatches) {
    const propsContent = match[1]
    const propLines = propsContent.split('\n').map(line => line.trim()).filter(Boolean)

    for (const line of propLines) {
      const propMatch = line.match(/^(\w+)(\?)?:\s*(.+)/)
      if (propMatch) {
        // 重複チェック
        if (!props.find(p => p.name === propMatch[1])) {
          props.push({
            name: propMatch[1],
            required: !propMatch[2],
            type: propMatch[3].replace(/[;,]$/, '').trim(),
          })
        }
      }
    }
  }

  return props
}

/**
 * 使用例を生成
 */
function generateUsageExample(info: ComponentInfo): string {
  const mainExport = info.exports?.find(e => e !== 'default') || info.name

  if (info.props && info.props.length > 0) {
    const requiredProps = info.props
      .filter(p => p.required)
      .map(p => `${p.name}={...}`)
      .join(' ')

    return `<${mainExport} ${requiredProps} />`
  }

  return `<${mainExport} />`
}
