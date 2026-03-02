'use client'

import { useCallback, useEffect, useRef } from 'react'
import type { Message } from 'ai'
import type { VirtualFileSystem } from '@/lib/fs/virtual-fs'
import type { ProjectContext } from '@/types/scanner'

interface UseAutoSaveOptions {
  projectId: string | null
  fileSystem: VirtualFileSystem
  messages: Message[]
  projectContext: ProjectContext | null
  isLoading: boolean
  intervalMs?: number
}

/**
 * AI応答完了時と定期間隔でプロジェクトを自動保存
 */
export function useAutoSave({
  projectId,
  fileSystem,
  messages,
  projectContext,
  isLoading,
  intervalMs = 30000,
}: UseAutoSaveOptions) {
  const prevLoadingRef = useRef(isLoading)
  const lastSaveRef = useRef(0)

  const save = useCallback(async () => {
    if (!projectId || messages.length === 0) return

    const now = Date.now()
    // 5秒以内の連続保存を防止
    if (now - lastSaveRef.current < 5000) return
    lastSaveRef.current = now

    try {
      await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: JSON.stringify(messages),
          data: JSON.stringify({
            files: fileSystem.serialize(),
            projectContext,
          }),
        }),
      })
    } catch (error) {
      console.error('Auto-save failed:', error)
    }
  }, [projectId, fileSystem, messages, projectContext])

  // AI応答完了時に保存
  useEffect(() => {
    if (prevLoadingRef.current && !isLoading) {
      save()
    }
    prevLoadingRef.current = isLoading
  }, [isLoading, save])

  // 定期保存
  useEffect(() => {
    if (!projectId) return
    const timer = setInterval(save, intervalMs)
    return () => clearInterval(timer)
  }, [projectId, save, intervalMs])

  return { save }
}
