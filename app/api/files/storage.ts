// 一時的なグローバルストレージ（本来はデータベースやセッションで管理）
export const filesStorage = new Map<string, { path: string; content: string }>()
