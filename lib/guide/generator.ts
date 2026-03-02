import { analyzeComponents } from './analyzer'
import { generateTasks } from './task-generator'
import { renderOverview } from './templates/overview'
import { renderTechnicalSpecs } from './templates/technical-specs'
import { renderTaskList } from './templates/task-list'
import { renderTestRequirements } from './templates/test-requirements'
import { renderDataRequirements } from './templates/data-requirements'
import type { ProjectContext } from '@/types/scanner'

interface GenerateGuideOptions {
  files: Map<string, string>
  projectContext?: ProjectContext | null
}

/**
 * VFSのファイルからMarkdown実装ガイドを生成
 */
export function generateGuide(options: GenerateGuideOptions): string {
  const { files, projectContext } = options

  // 1. コンポーネント解析
  const components = analyzeComponents(files)

  // 2. タスク生成
  const tasks = generateTasks(components)

  // 3. テンプレート結合
  const sections = [
    renderOverview(components, projectContext?.framework),
    renderTechnicalSpecs(components),
    renderDataRequirements(components),
    renderTaskList(tasks),
    renderTestRequirements(components),
  ]

  return sections.filter(Boolean).join('\n---\n\n')
}
