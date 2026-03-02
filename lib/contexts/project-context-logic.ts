import type { ProjectContext } from '@/types/scanner'

/**
 * ZIPファイルをアップロードしてProjectContextを取得
 */
export async function uploadProject(file: File): Promise<ProjectContext> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    const data = await response.json()
    throw new Error(data.error || 'Upload failed')
  }

  const data = await response.json()
  return data.projectContext
}
