import { describe, it, expect } from 'vitest'
import { generateTasks } from '@/lib/guide/task-generator'
import type { AnalyzedComponent } from '@/lib/guide/analyzer'

describe('generateTasks', () => {
  it('コンポーネントから実装タスクを生成する', () => {
    const components: AnalyzedComponent[] = [
      {
        name: 'Button',
        path: '/Button.tsx',
        props: [
          { name: 'variant', type: "'primary' | 'secondary'", required: false },
          { name: 'children', type: 'React.ReactNode', required: true },
        ],
        dependencies: ['@/lib/utils'],
        exports: ['Button'],
      },
      {
        name: 'Card',
        path: '/Card.tsx',
        props: [
          { name: 'title', type: 'string', required: true },
        ],
        dependencies: ['./Button'],
        exports: ['Card'],
      },
    ]

    const tasks = generateTasks(components)

    expect(tasks.length).toBeGreaterThan(0)

    // 各タスクに必須フィールドがあること
    for (const task of tasks) {
      expect(task.title).toBeDefined()
      expect(task.description).toBeDefined()
      expect(task.type).toBeDefined()
    }

    // Buttonの依存関係が先に来ること（依存順序）
    const buttonTaskIdx = tasks.findIndex((t) => t.title.includes('Button'))
    const cardTaskIdx = tasks.findIndex((t) => t.title.includes('Card'))
    expect(buttonTaskIdx).toBeLessThan(cardTaskIdx)
  })

  it('空のコンポーネントリストで基本タスクのみ返す', () => {
    const tasks = generateTasks([])
    expect(tasks.length).toBeGreaterThan(0)
    // プロジェクトセットアップタスクはある
    expect(tasks.some((t) => t.type === 'setup')).toBe(true)
  })
})
