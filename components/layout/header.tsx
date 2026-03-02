"use client"

import { ProjectLoader } from "@/components/project-loader/project-loader"
import { ProjectList } from "@/components/project-loader/project-list"
import { NewProjectDialog } from "@/components/project-loader/new-project-dialog"
import { GuideExportButton } from "@/components/guide/guide-export-button"

interface HeaderProps {
  projectName?: string | null
  onLoadProject?: (id: string) => Promise<void>
  onCreateProject?: (name: string) => Promise<void>
  onDeleteProject?: (id: string) => Promise<void>
  listProjects?: () => Promise<any[]>
}

export function Header({
  projectName,
  onLoadProject,
  onCreateProject,
  onDeleteProject,
  listProjects,
}: HeaderProps) {
  return (
    <header className="border-b">
      <div className="container flex h-14 items-center justify-between px-4">
        <div className="flex items-center space-x-4">
          <h1 className="text-lg font-semibold">AI Craft</h1>
          {projectName ? (
            <span className="text-sm text-muted-foreground">
              {projectName}
            </span>
          ) : (
            <span className="text-sm text-muted-foreground">
              AI-Powered UI Development Tool
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {onCreateProject && (
            <NewProjectDialog onCreate={onCreateProject} />
          )}
          {onLoadProject && onDeleteProject && listProjects && (
            <ProjectList
              onSelect={onLoadProject}
              onDelete={onDeleteProject}
              listProjects={listProjects}
            />
          )}
          <ProjectLoader />
          <GuideExportButton />
        </div>
      </div>
    </header>
  )
}
