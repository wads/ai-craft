import type { AnalyzedComponent } from '../analyzer'

export function renderTechnicalSpecs(
  components: AnalyzedComponent[]
): string {
  if (components.length === 0) return ''

  const lines: string[] = ['## 技術仕様', '']

  for (const comp of components) {
    lines.push(`### ${comp.name}`, '')
    lines.push(`ファイル: \`${comp.path}\``)

    if (comp.props.length > 0) {
      lines.push('', '**Props:**', '')
      lines.push('| Name | Type | Required |')
      lines.push('|------|------|----------|')
      for (const prop of comp.props) {
        lines.push(
          `| ${prop.name} | \`${prop.type}\` | ${prop.required ? 'Yes' : 'No'} |`
        )
      }
    }

    if (comp.dependencies.length > 0) {
      lines.push('', `**Dependencies:** ${comp.dependencies.map((d) => `\`${d}\``).join(', ')}`)
    }

    lines.push('')
  }

  return lines.join('\n')
}
