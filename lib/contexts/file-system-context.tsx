'use client'

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react'
import { VirtualFileSystem } from '@/lib/fs/virtual-fs'

interface ToolCall {
  toolName: string
  args: any
}

interface FileSystemContextType {
  fileSystem: VirtualFileSystem
  selectedFile: string | null
  setSelectedFile: (path: string | null) => void
  handleToolCall: (toolCall: ToolCall) => void
  refreshTrigger: number
}

const FileSystemContext = createContext<FileSystemContextType | undefined>(
  undefined
)

export function FileSystemProvider({ children }: { children: ReactNode }) {
  const [fileSystem] = useState(() => new VirtualFileSystem())
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const triggerRefresh = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1)
  }, [])

  const handleToolCall = useCallback(
    (toolCall: ToolCall) => {
      const { toolName, args } = toolCall

      if (toolName === 'fileManager' && args) {
        const { action, path, content } = args

        switch (action) {
          case 'create':
            if (path && content !== undefined) {
              fileSystem.createFile(path, content)
              triggerRefresh()
            }
            break

          case 'update':
            if (path && content !== undefined) {
              fileSystem.updateFile(path, content)
              triggerRefresh()
            }
            break

          case 'delete':
            if (path) {
              fileSystem.deleteFile(path)
              if (selectedFile === path) {
                setSelectedFile(null)
              }
              triggerRefresh()
            }
            break
        }
      }

      if (toolName === 'strReplace' && args) {
        const { path, oldStr, newStr } = args

        if (path && oldStr !== undefined && newStr !== undefined) {
          const content = fileSystem.readFile(path)
          if (content !== null) {
            const newContent = content.replaceAll(oldStr, newStr)
            fileSystem.updateFile(path, newContent)
            triggerRefresh()
          }
        }
      }
    },
    [fileSystem, selectedFile, triggerRefresh]
  )

  return (
    <FileSystemContext.Provider
      value={{
        fileSystem,
        selectedFile,
        setSelectedFile,
        handleToolCall,
        refreshTrigger,
      }}
    >
      {children}
    </FileSystemContext.Provider>
  )
}

export function useFileSystem() {
  const context = useContext(FileSystemContext)
  if (!context) {
    throw new Error('useFileSystem must be used within a FileSystemProvider')
  }
  return context
}
