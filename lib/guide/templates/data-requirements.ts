import type { AnalyzedComponent } from '../analyzer'

export function renderDataRequirements(
  components: AnalyzedComponent[]
): string {
  // Props型から必要なデータ構造を推定
  const dataTypes = new Set<string>()
  for (const comp of components) {
    for (const prop of comp.props) {
      if (prop.type.includes('[]') || prop.type.includes('Array')) {
        dataTypes.add(`${comp.name}: ${prop.name} (${prop.type})`)
      }
      if (prop.type.includes('Record') || prop.type.includes('Map')) {
        dataTypes.add(`${comp.name}: ${prop.name} (${prop.type})`)
      }
    }
  }

  if (dataTypes.size === 0) return ''

  const lines: string[] = ['## データ要件', '']
  lines.push('以下のデータ構造が必要です:', '')

  for (const dt of dataTypes) {
    lines.push(`- ${dt}`)
  }
  lines.push('')

  return lines.join('\n')
}
