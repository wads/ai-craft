"use client"

import { useEffect, useState, useCallback } from "react"
import { Loader2, Trash2, FolderOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"

interface ProjectSummary {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

interface ProjectListProps {
  onSelect: (id: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
  listProjects: () => Promise<ProjectSummary[]>
}

export function ProjectList({
  onSelect,
  onDelete,
  listProjects,
}: ProjectListProps) {
  const [open, setOpen] = useState(false)
  const [projects, setProjects] = useState<ProjectSummary[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const loadList = useCallback(async () => {
    setIsLoading(true)
    try {
      const list = await listProjects()
      setProjects(list)
    } catch (error) {
      console.error("Failed to load projects:", error)
    } finally {
      setIsLoading(false)
    }
  }, [listProjects])

  useEffect(() => {
    if (open) loadList()
  }, [open, loadList])

  const handleSelect = async (id: string) => {
    await onSelect(id)
    setOpen(false)
  }

  const handleDelete = async (id: string) => {
    await onDelete(id)
    setProjects((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <FolderOpen className="mr-2 h-4 w-4" />
          Open
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Open Project</DialogTitle>
          <DialogDescription>
            Select a saved project to continue working on.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : projects.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No saved projects yet.
          </p>
        ) : (
          <div className="max-h-64 space-y-2 overflow-y-auto">
            {projects.map((project) => (
              <div
                key={project.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <button
                  className="flex-1 text-left"
                  onClick={() => handleSelect(project.id)}
                >
                  <p className="text-sm font-medium">{project.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(project.updatedAt).toLocaleString()}
                  </p>
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(project.id)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
