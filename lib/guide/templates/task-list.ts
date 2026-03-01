import type { ImplementationTask } from '../task-generator'

export function renderTaskList(tasks: ImplementationTask[]): string {
  if (tasks.length === 0) return ''

  const lines: string[] = ['## 実装タスクリスト', '']

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i]
    lines.push(`### ${i + 1}. ${task.title}`)
    lines.push('')
    lines.push(`**タイプ:** ${task.type}`)
    lines.push('')
    lines.push(task.description)
    lines.push('')
  }

  return lines.join('\n')
}
