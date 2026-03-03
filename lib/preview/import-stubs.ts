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

// 既知のshadcn/uiコンポーネントのスタブ定義
const KNOWN_COMPONENTS: Record<string, string> = {
  // Card系
  Card: `function Card(props) { return createElement('div', { 'data-component': 'Card', style: { border: '1px solid hsl(var(--border, 20 5.9% 90%))', borderRadius: 'var(--radius, 0.5rem)', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', backgroundColor: 'hsl(var(--card, 0 0% 100%))', overflow: 'hidden' }, className: props.className || '' }, props.children); }`,
  CardHeader: `function CardHeader(props) { return createElement('div', { 'data-component': 'CardHeader', style: { padding: '24px 24px 0', display: 'flex', flexDirection: 'column', gap: '6px' }, className: props.className || '' }, props.children); }`,
  CardContent: `function CardContent(props) { return createElement('div', { 'data-component': 'CardContent', style: { padding: '24px' }, className: props.className || '' }, props.children); }`,
  CardTitle: `function CardTitle(props) { return createElement('h3', { 'data-component': 'CardTitle', style: { fontSize: '18px', fontWeight: '600', lineHeight: '1.2' }, className: props.className || '' }, props.children); }`,
  CardDescription: `function CardDescription(props) { return createElement('p', { 'data-component': 'CardDescription', style: { fontSize: '14px', color: 'hsl(var(--muted-foreground, 25 5.3% 44.7%))' }, className: props.className || '' }, props.children); }`,
  CardFooter: `function CardFooter(props) { return createElement('div', { 'data-component': 'CardFooter', style: { padding: '0 24px 24px', display: 'flex', alignItems: 'center', gap: '8px' }, className: props.className || '' }, props.children); }`,
  // Button
  Button: `function Button(props) { var v = props.variant || 'default'; var styles = { default: { backgroundColor: 'hsl(var(--primary, 24.6 95% 53.1%))', color: 'hsl(var(--primary-foreground, 60 9.1% 97.8%))' }, outline: { border: '1px solid hsl(var(--border, 20 5.9% 90%))', backgroundColor: 'transparent' }, ghost: { backgroundColor: 'transparent' }, destructive: { backgroundColor: 'hsl(var(--destructive, 0 84.2% 60.2%))', color: 'hsl(var(--destructive-foreground, 60 9.1% 97.8%))' } }; var base = { padding: '8px 16px', borderRadius: 'var(--radius, 0.5rem)', fontSize: '14px', fontWeight: '500', cursor: 'pointer', border: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }; return createElement('button', { 'data-component': 'Button', style: Object.assign({}, base, styles[v] || styles['default']), className: props.className || '', disabled: props.disabled, onClick: props.onClick }, props.children || 'Button'); }`,
  // Badge
  Badge: `function Badge(props) { return createElement('span', { 'data-component': 'Badge', style: { display: 'inline-flex', alignItems: 'center', borderRadius: '9999px', padding: '2px 10px', fontSize: '12px', fontWeight: '600', backgroundColor: 'hsl(var(--primary, 24.6 95% 53.1%))', color: 'hsl(var(--primary-foreground, 60 9.1% 97.8%))' }, className: props.className || '' }, props.children); }`,
  // Input / Label
  Input: `function Input(props) { return createElement('input', { 'data-component': 'Input', style: { width: '100%', padding: '8px 12px', borderRadius: 'var(--radius, 0.5rem)', border: '1px solid hsl(var(--input, 20 5.9% 90%))', fontSize: '14px', backgroundColor: 'transparent', outline: 'none' }, className: props.className || '', placeholder: props.placeholder, type: props.type || 'text', value: props.value, disabled: props.disabled }); }`,
  Label: `function Label(props) { return createElement('label', { 'data-component': 'Label', style: { fontSize: '14px', fontWeight: '500', lineHeight: '1' }, className: props.className || '' }, props.children); }`,
  // Separator
  Separator: `function Separator(props) { return createElement('hr', { 'data-component': 'Separator', style: { border: 'none', borderTop: '1px solid hsl(var(--border, 20 5.9% 90%))', margin: '8px 0' }, className: props.className || '' }); }`,
  // Avatar系
  Avatar: `function Avatar(props) { return createElement('div', { 'data-component': 'Avatar', style: { width: '40px', height: '40px', borderRadius: '9999px', overflow: 'hidden', backgroundColor: 'hsl(var(--muted, 60 4.8% 95.9%))', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }, className: props.className || '' }, props.children || createElement('span', { style: { fontSize: '14px', color: 'hsl(var(--muted-foreground, 25 5.3% 44.7%))' } }, 'A')); }`,
  AvatarImage: `function AvatarImage(props) { return createElement('img', { 'data-component': 'AvatarImage', src: props.src, alt: props.alt || '', style: { width: '100%', height: '100%', objectFit: 'cover' } }); }`,
  AvatarFallback: `function AvatarFallback(props) { return createElement('span', { 'data-component': 'AvatarFallback', style: { fontSize: '14px', color: 'hsl(var(--muted-foreground, 25 5.3% 44.7%))' } }, props.children || 'A'); }`,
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
