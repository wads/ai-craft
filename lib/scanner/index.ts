import type { ProjectContext, ComponentInfo, PageInfo, ScanOptions } from '@/types/scanner'
import { extractZip } from './zip-extractor'
import { parseTailwindConfig } from './tailwind-parser'
import { parseComponent } from './component-parser'

/**
 * プロジェクト全体をスキャンしてProjectContextを生成
 */
export async function scanProject(
  zipBuffer: Buffer,
  options: ScanOptions = {}
): Promise<ProjectContext> {
  // 1. Zipファイルを解凍
  const { files } = await extractZip(zipBuffer)

  const context: ProjectContext = {
    components: [],
    pages: [],
  }

  // 2. フレームワークを検出
  context.framework = detectFramework(files)

  // 3. Tailwind設定を解析
  const tailwindConfig = findTailwindConfig(files)
  if (tailwindConfig) {
    const format = tailwindConfig.path.endsWith('.ts') ? 'ts' : 'js'
    context.designSystem = await parseTailwindConfig(tailwindConfig.content, format)
  }

  // 4. コンポーネントを解析
  const componentFiles = findComponentFiles(files)
  for (const [path, content] of componentFiles) {
    const componentInfo = parseComponent(content, path)
    context.components.push(componentInfo)
  }

  // 5. ページを解析
  const pageFiles = findPageFiles(files, context.framework)
  for (const [path, content] of pageFiles) {
    const pageInfo: PageInfo = {
      path,
      route: inferRoute(path, context.framework),
      components: extractComponentUsage(content),
    }
    context.pages.push(pageInfo)
  }

  return context
}

/**
 * フレームワークを検出
 */
function detectFramework(files: Map<string, string>): 'nextjs' | 'react' | 'remix' | 'astro' | undefined {
  // まずルート直下を探し、なければ再帰的に探す
  let packageJson = files.get('package.json')
  if (!packageJson) {
    for (const [path, content] of files) {
      if (path.endsWith('/package.json') || path === 'package.json') {
        packageJson = content
        break
      }
    }
  }
  if (!packageJson) return undefined

  try {
    const pkg = JSON.parse(packageJson)
    const deps = { ...pkg.dependencies, ...pkg.devDependencies }

    if (deps.next) return 'nextjs'
    if (deps['@remix-run/react']) return 'remix'
    if (deps.astro) return 'astro'
    if (deps.react) return 'react'
  } catch (error) {
    console.warn('Failed to parse package.json:', error)
  }

  return undefined
}

/**
 * Tailwind設定ファイルを検索
 */
function findTailwindConfig(files: Map<string, string>): { path: string; content: string } | null {
  for (const [path, content] of files) {
    if (path.match(/^tailwind\.config\.(js|ts|mjs|cjs)$/)) {
      return { path, content }
    }
  }
  return null
}

/**
 * コンポーネントファイルを検索
 */
function findComponentFiles(files: Map<string, string>): Map<string, string> {
  const componentFiles = new Map<string, string>()

  const componentPatterns = [
    /\/components\//,
    /\/ui\//,
    /\/common\//,
  ]

  for (const [path, content] of files) {
    // TypeScript/JavaScript React ファイル
    if (!path.match(/\.(tsx?|jsx?)$/)) continue

    // node_modules を除外
    if (path.includes('node_modules')) continue

    // コンポーネントディレクトリ内、またはコンポーネント命名規則
    const isInComponentDir = componentPatterns.some(pattern => pattern.test(path))
    const isComponentFile = /^[A-Z]/.test(path.split('/').pop() || '')

    if (isInComponentDir || isComponentFile) {
      componentFiles.set(path, content)
    }
  }

  return componentFiles
}

/**
 * ページファイルを検索
 */
function findPageFiles(
  files: Map<string, string>,
  framework?: string
): Map<string, string> {
  const pageFiles = new Map<string, string>()

  for (const [path, content] of files) {
    if (!path.match(/\.(tsx?|jsx?)$/)) continue
    if (path.includes('node_modules')) continue

    let isPage = false

    if (framework === 'nextjs') {
      // Next.js App Router: app/**/page.tsx or src/app/**/page.tsx
      // Next.js Pages Router: pages/**/*.tsx or src/pages/**/*.tsx
      isPage = path.match(/\/(app|pages)\/.*page\.(tsx?|jsx?)$/) !== null ||
               path.match(/\/(app|pages)\/.*index\.(tsx?|jsx?)$/) !== null ||
               path.match(/\/pages\/[^/]+\.(tsx?|jsx?)$/) !== null
    } else if (framework === 'remix') {
      // Remix: app/routes/**/*.tsx
      isPage = path.includes('/routes/')
    } else {
      // その他: pages ディレクトリ
      isPage = path.includes('/pages/') || path.includes('/routes/')
    }

    if (isPage) {
      pageFiles.set(path, content)
    }
  }

  return pageFiles
}

/**
 * ルートを推測
 */
function inferRoute(path: string, framework?: string): string {
  if (framework === 'nextjs') {
    // app/dashboard/page.tsx -> /dashboard
    const appMatch = path.match(/\/app\/(.+)\/page\.(tsx?|jsx?)$/)
    if (appMatch) {
      return '/' + appMatch[1].replace(/\[([^\]]+)\]/g, ':$1')
    }

    // pages/dashboard.tsx -> /dashboard
    const pagesMatch = path.match(/\/pages\/(.+)\.(tsx?|jsx?)$/)
    if (pagesMatch) {
      const route = pagesMatch[1].replace(/\/index$/, '').replace(/^index$/, '')
      return '/' + route.replace(/\[([^\]]+)\]/g, ':$1')
    }
  }

  return path
}

/**
 * コンポーネントの使用を抽出（簡易版）
 */
function extractComponentUsage(content: string): string[] {
  const components: string[] = []

  // <ComponentName で始まるタグを検索
  const matches = content.matchAll(/<([A-Z][a-zA-Z0-9]*)/g)
  for (const match of matches) {
    if (!components.includes(match[1])) {
      components.push(match[1])
    }
  }

  return components
}

// Re-export
export { extractZip } from './zip-extractor'
export { parseTailwindConfig } from './tailwind-parser'
export { parseComponent } from './component-parser'
