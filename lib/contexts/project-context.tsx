'use client'

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import type { ProjectContext } from '@/types/scanner'
import { uploadProject as uploadProjectFn } from './project-context-logic'

interface ProjectContextType {
  projectContext: ProjectContext | null
  isLoading: boolean
  error: string | null
  uploadProject: (file: File) => Promise<void>
  clearProject: () => void
}

const ProjectCtx = createContext<ProjectContextType | undefined>(undefined)

export function ProjectContextProvider({ children }: { children: ReactNode }) {
  const [projectContext, setProjectContext] = useState<ProjectContext | null>(
    null
  )
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const uploadProject = useCallback(async (file: File) => {
    setIsLoading(true)
    setError(null)
    try {
      const context = await uploadProjectFn(file)
      setProjectContext(context)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  const clearProject = useCallback(() => {
    setProjectContext(null)
    setError(null)
  }, [])

  return (
    <ProjectCtx.Provider
      value={{ projectContext, isLoading, error, uploadProject, clearProject }}
    >
      {children}
    </ProjectCtx.Provider>
  )
}

export function useProjectContext() {
  const context = useContext(ProjectCtx)
  if (!context) {
    throw new Error(
      'useProjectContext must be used within a ProjectContextProvider'
    )
  }
  return context
}
