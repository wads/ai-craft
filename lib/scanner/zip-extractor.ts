import JSZip from 'jszip'
import type { ZipExtractResult } from './types'

const EXCLUDE_PATTERNS = [
  /^node_modules\//,
  /^\.next\//,
  /^\.git\//,
  /^dist\//,
  /^build\//,
  /^out\//,
  /^\.turbo\//,
  /^coverage\//,
  /\.DS_Store$/,
]

function shouldExclude(path: string): boolean {
  return EXCLUDE_PATTERNS.some(pattern => pattern.test(path))
}

export async function extractZip(buffer: Buffer): Promise<ZipExtractResult> {
  const zip = new JSZip()
  const loaded = await zip.loadAsync(buffer)

  // __MACOSX メタデータを除外してからプレフィックスを検出
  const allPaths = Object.keys(loaded.files).filter((p) => !p.startsWith('__MACOSX/'))
  const prefix = detectCommonPrefix(allPaths)

  const files = new Map<string, string>()
  const directories = new Set<string>()

  for (const [rawPath, zipEntry] of Object.entries(loaded.files)) {
    // __MACOSX メタデータをスキップ
    if (rawPath.startsWith('__MACOSX/')) continue

    // 共通プレフィックスを除去
    const path = prefix ? rawPath.slice(prefix.length) : rawPath
    if (!path) continue

    // Skip excluded patterns
    if (shouldExclude(path)) {
      continue
    }

    if (zipEntry.dir) {
      // It's a directory
      const cleanPath = path.replace(/\/$/, '')
      if (cleanPath) {
        directories.add(cleanPath)
      }
    } else {
      // It's a file
      try {
        const content = await zipEntry.async('text')
        files.set(path, content)

        // Add parent directories
        const parts = path.split('/')
        for (let i = 1; i < parts.length; i++) {
          const dirPath = parts.slice(0, i).join('/')
          if (dirPath) {
            directories.add(dirPath)
          }
        }
      } catch (error) {
        console.warn(`Failed to extract file: ${path}`, error)
      }
    }
  }

  return { files, directories }
}

/**
 * 全パスに共通するルートフォルダのプレフィックスを検出
 * 例: ["proj/src/a.ts", "proj/package.json"] → "proj/"
 */
function detectCommonPrefix(paths: string[]): string {
  const filePaths = paths.filter((p) => !p.endsWith('/'))
  if (filePaths.length === 0) return ''

  const firstParts = filePaths[0].split('/')
  if (firstParts.length <= 1) return '' // ルート直下のファイルがある → プレフィックスなし

  const candidate = firstParts[0] + '/'

  // 1ファイルだけでは誤検出の可能性があるため、2ファイル以上で判定
  if (filePaths.length < 2) return ''

  const allMatch = filePaths.every((p) => p.startsWith(candidate))
  return allMatch ? candidate : ''
}
