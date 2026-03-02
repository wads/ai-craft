import type { AnalyzedComponent } from '../analyzer'

export function renderOverview(
  components: AnalyzedComponent[],
  framework?: string
): string {
  const lines: string[] = ['# 実装ガイド', '']

  lines.push('## プロジェクト概要', '')
  if (framework) {
    lines.push(`フレームワーク: **${framework}**`)
  }
  lines.push(`コンポーネント数: **${components.length}**`)
  lines.push('')

  return lines.join('\n')
}
