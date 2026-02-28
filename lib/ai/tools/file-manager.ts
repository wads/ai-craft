import { tool } from 'ai'
import { z } from 'zod'
import type { VirtualFileSystem } from '@/lib/fs/virtual-fs'

/**
 * ファイル管理ツールを作成するファクトリ関数
 * VirtualFileSystemを使用してファイルの作成・更新・削除を行う
 */
export function createFileManagerTool(vfs: VirtualFileSystem) {
  return tool({
    description: 'Create, update, or delete files in the virtual file system',
    parameters: z.object({
      action: z.enum(['create', 'update', 'delete']),
      path: z.string(),
      content: z.string().optional(),
    }),
    execute: async ({ action, path, content }) => {
    try {
      switch (action) {
        case 'create': {
          if (!content) {
            return {
              success: false,
              error: 'Content is required for create action',
            }
          }

          const result = vfs.createFile(path, content)
          if (!result) {
            return {
              success: false,
              error: `Failed to create file: ${path}`,
            }
          }

          return {
            success: true,
            message: `File created: ${path}`,
          }
        }

        case 'update': {
          if (!content) {
            return {
              success: false,
              error: 'Content is required for update action',
            }
          }

          const fileExists = vfs.readFile(path) !== null
          if (!fileExists) {
            return {
              success: false,
              error: `File not found: ${path}`,
            }
          }

          const updated = vfs.updateFile(path, content)
          if (!updated) {
            return {
              success: false,
              error: `Failed to update file: ${path}`,
            }
          }

          return {
            success: true,
            message: `File updated: ${path}`,
          }
        }

        case 'delete': {
          // 削除は存在しなくてもエラーにしない
          vfs.deleteFile(path)

          return {
            success: true,
            message: `File deleted: ${path}`,
          }
        }

        default:
          return {
            success: false,
            error: `Unknown action: ${action}`,
          }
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
 * 後方互換性のため、デフォルトのツールもエクスポート（テスト用）
 * 実際の使用では createFileManagerTool を使用してください
 */
export const fileManagerTool = createFileManagerTool(
  {} as any // ダミーVFS、実際には使用されない
)
