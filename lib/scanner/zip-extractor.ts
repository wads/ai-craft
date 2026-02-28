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

  const files = new Map<string, string>()
  const directories = new Set<string>()

  for (const [path, zipEntry] of Object.entries(loaded.files)) {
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
