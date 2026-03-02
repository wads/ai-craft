import type { AnalyzedComponent } from '../analyzer'

export function renderTestRequirements(
  components: AnalyzedComponent[]
): string {
  if (components.length === 0) return ''

  const lines: string[] = ['## テスト要件', '']

  for (const comp of components) {
    lines.push(`### ${comp.name}`, '')
    lines.push('- [ ] レンダリングテスト')

    for (const prop of comp.props) {
      if (prop.required) {
        lines.push(`- [ ] 必須prop \`${prop.name}\` のテスト`)
      }
    }

    if (comp.props.some((p) => !p.required)) {
      lines.push('- [ ] オプショナルpropのデフォルト動作テスト')
    }

    lines.push('')
  }

  return lines.join('\n')
}
