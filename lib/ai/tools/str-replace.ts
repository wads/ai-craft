import { tool } from 'ai'
import { z } from 'zod'
import type { VirtualFileSystem } from '@/lib/fs/virtual-fs'

/**
 * 文字列置換ツールを作成するファクトリ関数
 * ファイル内の文字列を置換する
 */
export function createStrReplaceTool(vfs: VirtualFileSystem) {
  return tool({
    description:
      'Replace all occurrences of a string in a file with another string',
    parameters: z.object({
      path: z.string(),
      oldStr: z.string(),
      newStr: z.string(),
    }),
    execute: async ({ path, oldStr, newStr }) => {
    try {
      // ファイルが存在するか確認
      const content = vfs.readFile(path)
      if (content === null) {
        return {
          success: false,
          error: `File not found: ${path}`,
        }
      }

      // 置換対象が存在するか確認
      if (!content.includes(oldStr)) {
        return {
          success: false,
          error: `String not found in file: "${oldStr}"`,
        }
      }

      // 文字列を置換
      const newContent = content.replaceAll(oldStr, newStr)

      // ファイルを更新
      const updated = vfs.updateFile(path, newContent)
      if (!updated) {
        return {
          success: false,
          error: `Failed to update file: ${path}`,
        }
      }

      // 置換回数をカウント
      const occurrences = (content.match(new RegExp(escapeRegex(oldStr), 'g')) || []).length

      return {
        success: true,
        message: `Replaced ${occurrences} occurrence(s) in ${path}`,
        occurrences,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  },
})
}

/**
 * 正規表現の特殊文字をエスケープ
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * 後方互換性のため、デフォルトのツールもエクスポート（テスト用）
 * 実際の使用では createStrReplaceTool を使用してください
 */
export const strReplaceTool = createStrReplaceTool(
  {} as any // ダミーVFS、実際には使用されない
)
