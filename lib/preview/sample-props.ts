/**
 * コンポーネントのpropsからサンプル値を生成する
 */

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
  trend: '"up"',
  trendValue: '"+12%"',
  subtitle: '"Subtitle"',
  heading: '"Heading"',
  footer: '"Footer text"',
  header: '"Header text"',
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
 */
export function generateSampleProps(propNames: string[]): string {
  if (propNames.length === 0) return '{}'

  const entries: string[] = []
  for (const name of propNames) {
    const lowerName = name.toLowerCase()
    const sampleValue = SAMPLE_VALUES[lowerName] || SAMPLE_VALUES[name]
    if (sampleValue) {
      entries.push(`${name}: ${sampleValue}`)
    }
  }

  if (entries.length === 0) return '{}'
  return `{ ${entries.join(', ')} }`
}
