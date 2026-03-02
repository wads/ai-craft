/**
 * import文から名前を抽出し、プレビュー用のスタブコードを生成する
 */

// iframe内で既に提供されているため、スタブ不要な名前
const GLOBAL_NAMES = new Set([
  'React', 'ReactDOM',
  'createElement', 'useState', 'useEffect', 'useCallback',
  'useMemo', 'useRef', 'useReducer', 'useContext', 'Fragment',
  'createRoot',
])

// クラス結合ユーティリティ
const CLASS_UTILS = new Set(['cn', 'clsx', 'twMerge'])

/**
 * コードからimportされた名前を抽出する
 * type importは無視する
 */
export function extractImportedNames(code: string): string[] {
  const names: string[] = []

  // `import type { ... }` は丸ごとスキップ
  // `import { type Foo, bar }` の type Foo はスキップ、bar は抽出
  const importRegex = /import\s+(?:type\s+)?(?:(\w+)(?:\s*,\s*)?)?(?:\{([^}]*)\})?\s*from\s+['"][^'"]+['"]/g

  let match: RegExpExecArray | null
  while ((match = importRegex.exec(code)) !== null) {
    // import type { ... } は全体スキップ
    if (match[0].match(/^import\s+type\s+\{/)) continue

    // デフォルトimport
    if (match[1]) {
      names.push(match[1])
    }

    // 名前付きimport
    if (match[2]) {
      const namedImports = match[2].split(',')
      for (const item of namedImports) {
        const trimmed = item.trim()
        if (!trimmed) continue

        // `type Foo` はスキップ
        if (trimmed.startsWith('type ')) continue

        // `Foo as Bar` → Bar を取得
        const asMatch = trimmed.match(/\w+\s+as\s+(\w+)/)
        if (asMatch) {
          names.push(asMatch[1])
        } else {
          names.push(trimmed)
        }
      }
    }
  }

  return names
}

/**
 * 名前のリストからプレビュー用スタブコードを生成する
 */
export function generateStubs(names: string[]): string {
  const stubs: string[] = []

  for (const name of names) {
    // グローバルに既に存在する名前はスキップ
    if (GLOBAL_NAMES.has(name)) continue

    if (CLASS_UTILS.has(name)) {
      stubs.push(
        `function ${name}() { return [].slice.call(arguments).flat().filter(Boolean).join(' '); }`
      )
    } else if (name === 'cva') {
      stubs.push(
        `function cva(base) { return function() { return base || ''; }; }`
      )
    } else if (name[0] === name[0].toUpperCase()) {
      // PascalCase → コンポーネントスタブ（子要素をパススルー、空なら名前表示）
      stubs.push(
        `function ${name}(props) { return createElement('div', { 'data-component': '${name}', style: { border: '1px dashed #e5e7eb', borderRadius: '6px', padding: '8px', margin: '2px' }, className: props.className || '' }, props.children || createElement('span', { style: { color: '#9ca3af', fontSize: '12px' } }, '[${name}]')); }`
      )
    } else {
      // camelCase → ユーティリティスタブ（何もしない）
      stubs.push(
        `function ${name}() { return ''; }`
      )
    }
  }

  return stubs.join('\n')
}
