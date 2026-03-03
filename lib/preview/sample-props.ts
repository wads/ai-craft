/**
 * コンポーネントのpropsからサンプル値を生成する
 */

// boolean系のprop名に対するサンプル値
const BOOLEAN_PROPS: Record<string, string> = {
  disabled: 'false',
  checked: 'true',
  selected: 'false',
  open: 'false',
  visible: 'true',
  loading: 'false',
  isActive: 'true',
  isLoading: 'false',
  isOpen: 'false',
  isDisabled: 'false',
  isSelected: 'false',
  isVisible: 'true',
  hasError: 'false',
  required: 'false',
  readonly: 'false',
}

// callback系のprop名に対するサンプル値
const CALLBACK_PROPS: Record<string, string> = {
  onClick: 'function() {}',
  onChange: 'function() {}',
  onSubmit: 'function() {}',
  onClose: 'function() {}',
  onOpen: 'function() {}',
  onDelete: 'function() {}',
  onSelect: 'function() {}',
  onFocus: 'function() {}',
  onBlur: 'function() {}',
}

// array系のprop名に対するサンプル値
// 文字列配列を使用: オブジェクト配列だと直接レンダリング時にReact error #31になる
const ARRAY_PROPS: Record<string, string> = {
  items: '["Item 1", "Item 2", "Item 3"]',
  options: '["Option A", "Option B", "Option C"]',
  data: '["Data 1", "Data 2", "Data 3"]',
  columns: '["Name", "Value", "Status"]',
  tags: '["Tag 1", "Tag 2"]',
  list: '["Item 1", "Item 2", "Item 3"]',
}

// よくあるprop名に対するサンプル値
const SAMPLE_VALUES: Record<string, string> = {
  title: '"Sample Title"',
  name: '"Sample Name"',
  label: '"Label"',
  description: '"This is a sample description"',
  text: '"Sample text"',
  content: '"Sample content"',
  message: '"Sample message"',
  placeholder: '"Enter value..."',
  value: '"42"',
  count: '7',
  total: '100',
  percentage: '75',
  price: '"$99.00"',
  amount: '"1,234"',
  icon: 'null',
  src: '"https://via.placeholder.com/150"',
  alt: '"Sample image"',
  href: '"#"',
  className: '""',
  variant: '"default"',
  size: '"md"',
  color: '"blue"',
  status: '"active"',
  priority: '"medium"',
  type: '"default"',
  role: '"user"',
  level: '"info"',
  severity: '"info"',
  theme: '"light"',
  mode: '"default"',
  category: '"general"',
  trend: '"up"',
  trendValue: '"+12%"',
  subtitle: '"Subtitle"',
  heading: '"Heading"',
  footer: '"Footer text"',
  header: '"Header text"',
  id: '"1"',
  email: '"user@example.com"',
  username: '"user123"',
  date: '"2024-01-01"',
  time: '"12:00"',
  avatar: '"https://via.placeholder.com/40"',
  image: '"https://via.placeholder.com/150"',
  children: 'createElement("span", null, "Content")',
}

/**
 * コードから関数コンポーネントのprops名を抽出する
 * 例: function Card({ title, value, className }: Props) → ['title', 'value', 'className']
 */
export function extractPropNames(code: string, componentName: string): string[] {
  // function ComponentName({ prop1, prop2 }: Type) パターン
  const patterns = [
    new RegExp(`function\\s+${componentName}\\s*\\(\\s*\\{([^}]*)\\}`),
    new RegExp(`const\\s+${componentName}\\s*=\\s*(?:React\\.memo\\s*\\(\\s*)?(?:forwardRef\\s*\\(\\s*)?\\(?\\s*\\{([^}]*)\\}`),
  ]

  for (const pattern of patterns) {
    const match = code.match(pattern)
    if (match?.[1]) {
      return match[1]
        .split(',')
        .map(p => p.trim().split(/[=:]/)[0].trim())
        .filter(p => p && !p.startsWith('...'))
    }
  }

  return []
}

/**
 * props名からサンプルpropsオブジェクトのJSコードを生成する
 * enumDefaultsが渡された場合、enum値を最優先で使用する
 */
export function generateSampleProps(propNames: string[], enumDefaults?: Record<string, string>): string {
  if (propNames.length === 0) return '{}'

  const entries: string[] = []
  for (const name of propNames) {
    const lowerName = name.toLowerCase()
    // 検索順: enumDefaults → SAMPLE_VALUES → BOOLEAN → CALLBACK → ARRAY → パターンマッチ
    const sampleValue =
      enumDefaults?.[name] ||
      SAMPLE_VALUES[lowerName] || SAMPLE_VALUES[name] ||
      BOOLEAN_PROPS[name] ||
      CALLBACK_PROPS[name] ||
      ARRAY_PROPS[name] ||
      matchByPattern(name)
    if (sampleValue) {
      entries.push(`${name}: ${sampleValue}`)
    }
  }

  if (entries.length === 0) return '{}'
  return `{ ${entries.join(', ')} }`
}

/**
 * コードからenum定義を抽出し、prop名にマッチするenum値を返す
 * 例: enum OrderStatus { Pending, ... } + prop "status" → { status: "OrderStatus.Pending" }
 */
export function extractEnumDefaults(code: string, propNames: string[]): Record<string, string> {
  const result: Record<string, string> = {}
  const enumRegex = /enum\s+(\w+)\s*\{([^}]*)\}/g

  let match: RegExpExecArray | null
  while ((match = enumRegex.exec(code)) !== null) {
    const enumName = match[1]
    const body = match[2]

    // 最初のメンバー名を取得
    const firstMember = body.split(',')[0]?.trim()
    if (!firstMember) continue
    const memberName = firstMember.split('=')[0].trim()
    if (!memberName) continue

    // prop名とenum名をマッチング
    // "status" ↔ "OrderStatus", "Status"
    // "priority" ↔ "Priority", "TaskPriority"
    const enumLower = enumName.toLowerCase()
    for (const prop of propNames) {
      if (result[prop]) continue // 既にマッチ済み
      const propLower = prop.toLowerCase()
      if (enumLower.endsWith(propLower) || enumLower === propLower) {
        result[prop] = `${enumName}.${memberName}`
      }
    }
  }

  return result
}

/**
 * prop名のパターンから型を推測してサンプル値を返す
 */
function matchByPattern(name: string): string | null {
  // on[A-Z]* → callback
  if (/^on[A-Z]/.test(name)) return 'function() {}'
  // is[A-Z]* / has[A-Z]* → boolean
  if (/^(is|has)[A-Z]/.test(name)) return 'false'
  return null
}
