import type { AnalyzedComponent } from './analyzer'

export interface ImplementationTask {
  title: string
  description: string
  type: 'setup' | 'component' | 'integration' | 'test'
  componentName?: string
  priority: number
}

/**
 * 解析結果からステップバイステップの実装タスクリストを生成
 */
export function generateTasks(
  components: AnalyzedComponent[]
): ImplementationTask[] {
  const tasks: ImplementationTask[] = []

  // 1. プロジェクトセットアップ
  tasks.push({
    title: 'プロジェクトセットアップ',
    description: 'プロジェクトの初期化、依存関係のインストール、ディレクトリ構造の作成',
    type: 'setup',
    priority: 0,
  })

  if (components.length === 0) return tasks

  // 2. 依存順序でソートしたコンポーネント実装タスク
  const sorted = topologicalSort(components)

  for (let i = 0; i < sorted.length; i++) {
    const comp = sorted[i]

    // コンポーネント実装タスク
    const propsDesc = comp.props.length > 0
      ? `Props: ${comp.props.map((p) => `${p.name}${p.required ? '' : '?'}: ${p.type}`).join(', ')}`
      : 'Props: none'

    const depsDesc = comp.dependencies.length > 0
      ? `Dependencies: ${comp.dependencies.join(', ')}`
      : ''

    tasks.push({
      title: `${comp.name}コンポーネントの実装`,
      description: [
        `ファイル: ${comp.path}`,
        propsDesc,
        depsDesc,
      ].filter(Boolean).join('\n'),
      type: 'component',
      componentName: comp.name,
      priority: i + 1,
    })
  }

  // 3. 統合タスク
  tasks.push({
    title: 'コンポーネント統合とページ組み立て',
    description: '個別コンポーネントを組み合わせてページ/レイアウトを構成',
    type: 'integration',
    priority: sorted.length + 1,
  })

  // 4. テストタスク
  tasks.push({
    title: 'テストの作成',
    description: '各コンポーネントのユニットテストとインテグレーションテストを作成',
    type: 'test',
    priority: sorted.length + 2,
  })

  return tasks
}

/**
 * 依存関係に基づくトポロジカルソート
 * 依存されるコンポーネントが先に来る
 */
function topologicalSort(components: AnalyzedComponent[]): AnalyzedComponent[] {
  const nameToComp = new Map<string, AnalyzedComponent>()
  for (const comp of components) {
    nameToComp.set(comp.name, comp)
  }

  // 依存グラフを構築（ローカル依存のみ）
  const dependsOn = new Map<string, Set<string>>()
  for (const comp of components) {
    const deps = new Set<string>()
    for (const dep of comp.dependencies) {
      // ./Button → Button のように名前を推定
      const depName = dep.split('/').pop()?.replace(/\.(tsx?|jsx?)$/, '')
      if (depName && nameToComp.has(depName)) {
        deps.add(depName)
      }
    }
    dependsOn.set(comp.name, deps)
  }

  // トポロジカルソート（Kahnのアルゴリズム）
  // inDegree = 自分が依存するコンポーネントの数（依存が少ないものから実装）
  const inDegree = new Map<string, number>()
  for (const comp of components) {
    const deps = dependsOn.get(comp.name) || new Set()
    inDegree.set(comp.name, deps.size)
  }

  // 依存なし（inDegree=0）から開始
  const queue: string[] = []
  for (const [name, degree] of inDegree) {
    if (degree === 0) queue.push(name)
  }

  // 安定ソートのためアルファベット順
  queue.sort()

  const result: AnalyzedComponent[] = []
  const visited = new Set<string>()

  while (queue.length > 0) {
    const name = queue.shift()!
    if (visited.has(name)) continue
    visited.add(name)

    const comp = nameToComp.get(name)
    if (comp) result.push(comp)

    // このコンポーネントに依存するものの inDegree を減らす
    for (const [depName, deps] of dependsOn) {
      if (deps.has(name) && !visited.has(depName)) {
        const newDegree = (inDegree.get(depName) || 1) - 1
        inDegree.set(depName, newDegree)
        if (newDegree === 0) queue.push(depName)
      }
    }
    queue.sort()
  }

  // 循環依存などで処理されなかったものを追加
  for (const comp of components) {
    if (!visited.has(comp.name)) {
      result.push(comp)
    }
  }

  return result
}
