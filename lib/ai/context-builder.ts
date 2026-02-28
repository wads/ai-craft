import type { ProjectContext, DesignSystem, ComponentInfo } from '@/types/scanner'

/**
 * ProjectContextからAIプロンプトを生成
 */
export function buildAIContext(projectContext: ProjectContext): string {
  const sections: string[] = []

  // フレームワーク情報
  if (projectContext.framework) {
    const frameworkName = {
      nextjs: 'Next.js',
      react: 'React',
      remix: 'Remix',
      astro: 'Astro',
    }[projectContext.framework]

    sections.push(`このプロジェクトは${frameworkName}を使用しています。`)
  }

  // デザインシステム
  if (projectContext.designSystem) {
    sections.push('\n## デザインシステム\n')
    sections.push(formatDesignSystem(projectContext.designSystem))
  }

  // 既存コンポーネント
  if (projectContext.components && projectContext.components.length > 0) {
    sections.push('\n## 利用可能なコンポーネント\n')
    sections.push(formatComponents(projectContext.components))
  }

  // 指示
  sections.push('\n## 指示\n')
  sections.push(
    '既存のデザインシステムとコンポーネントを活用して、' +
    'ユーザーの要求に沿ったUIコンポーネントを生成してください。\n' +
    '- 既存のカラーとスタイルを使用してください\n' +
    '- 既存のコンポーネントを再利用できる場合は積極的に使用してください\n' +
    '- Tailwind CSSを使用してスタイリングしてください\n' +
    '- TypeScriptで記述してください'
  )

  return sections.join('\n')
}

/**
 * デザインシステム情報をフォーマット
 */
function formatDesignSystem(designSystem: DesignSystem): string {
  const parts: string[] = []

  if (designSystem.colors) {
    parts.push('### カラー')
    for (const [name, value] of Object.entries(designSystem.colors)) {
      parts.push(`- ${name}: \`${value}\``)
    }
    parts.push('')
  }

  if (designSystem.fontFamily) {
    parts.push('### フォント')
    for (const [name, fonts] of Object.entries(designSystem.fontFamily)) {
      parts.push(`- ${name}: ${fonts.join(', ')}`)
    }
    parts.push('')
  }

  if (designSystem.spacing) {
    parts.push('### スペーシング')
    const spacingEntries = Object.entries(designSystem.spacing).slice(0, 5)
    for (const [name, value] of spacingEntries) {
      parts.push(`- ${name}: \`${value}\``)
    }
    if (Object.keys(designSystem.spacing).length > 5) {
      parts.push(`- ...他${Object.keys(designSystem.spacing).length - 5}個`)
    }
    parts.push('')
  }

  return parts.join('\n')
}

/**
 * コンポーネント情報をフォーマット
 */
function formatComponents(components: ComponentInfo[]): string {
  const parts: string[] = []

  for (const component of components.slice(0, 10)) {
    parts.push(`### ${component.name}`)
    parts.push(`パス: \`${component.path}\``)

    if (component.exports && component.exports.length > 0) {
      parts.push(`エクスポート: ${component.exports.join(', ')}`)
    }

    if (component.imports && component.imports.length > 0) {
      parts.push('依存関係:')
      for (const imp of component.imports) {
        parts.push(`- ${imp.source}: ${imp.imports.join(', ')}`)
      }
    }

    if (component.props && component.props.length > 0) {
      parts.push('Props:')
      for (const prop of component.props.slice(0, 5)) {
        const required = prop.required ? '(必須)' : '(オプション)'
        parts.push(`- ${prop.name} ${required}: ${prop.type || 'any'}`)
      }
    }

    if (component.usage) {
      parts.push(`使用例: \`${component.usage}\``)
    }

    parts.push('')
  }

  if (components.length > 10) {
    parts.push(`...他${components.length - 10}個のコンポーネントが利用可能`)
  }

  return parts.join('\n')
}
