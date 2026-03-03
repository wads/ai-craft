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

// よく使うCSS変数のフォールバック値
const V = {
  border: 'hsl(var(--border, 20 5.9% 90%))',
  card: 'hsl(var(--card, 0 0% 100%))',
  primary: 'hsl(var(--primary, 24.6 95% 53.1%))',
  primaryFg: 'hsl(var(--primary-foreground, 60 9.1% 97.8%))',
  destructive: 'hsl(var(--destructive, 0 84.2% 60.2%))',
  destructiveFg: 'hsl(var(--destructive-foreground, 60 9.1% 97.8%))',
  muted: 'hsl(var(--muted, 60 4.8% 95.9%))',
  mutedFg: 'hsl(var(--muted-foreground, 25 5.3% 44.7%))',
  input: 'hsl(var(--input, 20 5.9% 90%))',
  radius: 'var(--radius, 0.5rem)',
} as const

/**
 * スタブ用ヘルパー: createElement呼び出しのJS文字列を生成する
 */
function stub(
  name: string,
  tag: string,
  style: Record<string, string>,
  opts?: {
    extraProps?: string
    children?: string
  }
): string {
  const styleStr = Object.entries(style)
    .map(([k, v]) => `'${k}': '${v}'`)
    .join(', ')
  const extraProps = opts?.extraProps ? `, ${opts.extraProps}` : ''
  const children = opts?.children ?? 'props.children'
  return [
    `function ${name}(props) {`,
    `  return createElement('${tag}', {`,
    `    'data-component': '${name}',`,
    `    style: { ${styleStr} },`,
    `    className: props.className || ''${extraProps}`,
    `  }, ${children});`,
    `}`,
  ].join(' ')
}

// 既知のshadcn/uiコンポーネントのスタブ定義
const KNOWN_COMPONENTS: Record<string, string> = {
  // Card系
  Card: stub('Card', 'div', {
    border: `1px solid ${V.border}`,
    borderRadius: V.radius,
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    backgroundColor: V.card,
    overflow: 'hidden',
  }),
  CardHeader: stub('CardHeader', 'div', {
    padding: '24px 24px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  }),
  CardContent: stub('CardContent', 'div', {
    padding: '24px',
  }),
  CardTitle: stub('CardTitle', 'h3', {
    fontSize: '18px',
    fontWeight: '600',
    lineHeight: '1.2',
  }),
  CardDescription: stub('CardDescription', 'p', {
    fontSize: '14px',
    color: V.mutedFg,
  }),
  CardFooter: stub('CardFooter', 'div', {
    padding: '0 24px 24px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  }),

  // Button（variant対応のため手書き）
  Button: [
    `function Button(props) {`,
    `  var v = props.variant || 'default';`,
    `  var styles = {`,
    `    default: { backgroundColor: '${V.primary}', color: '${V.primaryFg}' },`,
    `    outline: { border: '1px solid ${V.border}', backgroundColor: 'transparent' },`,
    `    ghost: { backgroundColor: 'transparent' },`,
    `    destructive: { backgroundColor: '${V.destructive}', color: '${V.destructiveFg}' }`,
    `  };`,
    `  var base = {`,
    `    padding: '8px 16px', borderRadius: '${V.radius}', fontSize: '14px',`,
    `    fontWeight: '500', cursor: 'pointer', border: 'none',`,
    `    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px'`,
    `  };`,
    `  return createElement('button', {`,
    `    'data-component': 'Button',`,
    `    style: Object.assign({}, base, styles[v] || styles['default']),`,
    `    className: props.className || '',`,
    `    disabled: props.disabled, onClick: props.onClick`,
    `  }, props.children || 'Button');`,
    `}`,
  ].join(' '),

  // Badge
  Badge: stub('Badge', 'span', {
    display: 'inline-flex',
    alignItems: 'center',
    borderRadius: '9999px',
    padding: '2px 10px',
    fontSize: '12px',
    fontWeight: '600',
    backgroundColor: V.primary,
    color: V.primaryFg,
  }),

  // Input
  Input: [
    `function Input(props) {`,
    `  return createElement('input', {`,
    `    'data-component': 'Input',`,
    `    style: {`,
    `      width: '100%', padding: '8px 12px', borderRadius: '${V.radius}',`,
    `      border: '1px solid ${V.input}', fontSize: '14px',`,
    `      backgroundColor: 'transparent', outline: 'none'`,
    `    },`,
    `    className: props.className || '',`,
    `    placeholder: props.placeholder, type: props.type || 'text',`,
    `    value: props.value, disabled: props.disabled`,
    `  });`,
    `}`,
  ].join(' '),

  // Label
  Label: stub('Label', 'label', {
    fontSize: '14px',
    fontWeight: '500',
    lineHeight: '1',
  }),

  // Separator
  Separator: stub('Separator', 'hr', {
    border: 'none',
    borderTop: `1px solid ${V.border}`,
    margin: '8px 0',
  }, { children: 'undefined' }),

  // Avatar系
  Avatar: stub('Avatar', 'div', {
    width: '40px',
    height: '40px',
    borderRadius: '9999px',
    overflow: 'hidden',
    backgroundColor: V.muted,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  }, {
    children: `props.children || createElement('span', { style: { fontSize: '14px', color: '${V.mutedFg}' } }, 'A')`,
  }),

  AvatarImage: [
    `function AvatarImage(props) {`,
    `  return createElement('img', {`,
    `    'data-component': 'AvatarImage',`,
    `    src: props.src, alt: props.alt || '',`,
    `    style: { width: '100%', height: '100%', objectFit: 'cover' }`,
    `  });`,
    `}`,
  ].join(' '),

  AvatarFallback: stub('AvatarFallback', 'span', {
    fontSize: '14px',
    color: V.mutedFg,
  }, {
    children: `props.children || 'A'`,
  }),
}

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
    } else if (KNOWN_COMPONENTS[name]) {
      // 既知のshadcn/uiコンポーネント
      stubs.push(KNOWN_COMPONENTS[name])
    } else if (name[0] === name[0].toUpperCase()) {
      // 未登録PascalCase → 汎用スタブ（solid thin border）
      stubs.push(
        `function ${name}(props) { return createElement('div', { 'data-component': '${name}', style: { border: '1px solid hsl(var(--border, 20 5.9% 90%))', borderRadius: '6px', padding: '8px', margin: '2px' }, className: props.className || '' }, props.children || createElement('span', { style: { color: '#9ca3af', fontSize: '12px' } }, '[${name}]')); }`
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
