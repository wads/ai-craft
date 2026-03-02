'use client'

import { useState, useCallback } from 'react'

interface ProjectSummary {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

interface ProjectData {
  id: string
  name: string
  messages: string
  data: string
  createdAt: string
  updatedAt: string
}

/**
 * プロジェクトのCRUD操作を提供するフック
 */
export function useProjectPersistence() {
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null)
  const [currentProjectName, setCurrentProjectName] = useState<string | null>(
    null
  )

  const listProjects = useCallback(async (): Promise<ProjectSummary[]> => {
    const res = await fetch('/api/projects')
    if (!res.ok) throw new Error('Failed to load projects')
    const data = await res.json()
    return data.projects
  }, [])

  const createProject = useCallback(
    async (name: string): Promise<ProjectData> => {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      if (!res.ok) throw new Error('Failed to create project')
      const data = await res.json()
      setCurrentProjectId(data.project.id)
      setCurrentProjectName(data.project.name)
      return data.project
    },
    []
  )

  const loadProject = useCallback(
    async (id: string): Promise<ProjectData> => {
      const res = await fetch(`/api/projects/${id}`)
      if (!res.ok) throw new Error('Failed to load project')
      const data = await res.json()
      setCurrentProjectId(data.project.id)
      setCurrentProjectName(data.project.name)
      return data.project
    },
    []
  )

  const deleteProject = useCallback(
    async (id: string): Promise<void> => {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete project')
      if (currentProjectId === id) {
        setCurrentProjectId(null)
        setCurrentProjectName(null)
      }
    },
    [currentProjectId]
  )

  return {
    currentProjectId,
    currentProjectName,
    setCurrentProjectId,
    setCurrentProjectName,
    listProjects,
    createProject,
    loadProject,
    deleteProject,
  }
}
