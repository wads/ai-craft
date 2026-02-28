'use client'

import { File, Folder } from 'lucide-react'

export interface FileNode {
  path: string
  name: string
  type: 'file' | 'directory'
  children?: FileNode[]
}

export interface FileTreeProps {
  files: FileNode[]
  selectedFile?: string
  onFileSelect: (path: string) => void
}

/**
 * ファイルツリー表示コンポーネント
 */
export function FileTree({ files, selectedFile, onFileSelect }: FileTreeProps) {
  if (files.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
        <div>
          <p>No files yet</p>
          <p className="mt-1 text-xs">
            Ask AI to create a component in the chat
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto p-2">
      <div className="space-y-1">
        {files.map((file) => (
          <FileTreeItem
            key={file.path}
            file={file}
            selectedFile={selectedFile}
            onFileSelect={onFileSelect}
            level={0}
          />
        ))}
      </div>
    </div>
  )
}

interface FileTreeItemProps {
  file: FileNode
  selectedFile?: string
  onFileSelect: (path: string) => void
  level: number
}

function FileTreeItem({
  file,
  selectedFile,
  onFileSelect,
  level,
}: FileTreeItemProps) {
  const isSelected = file.path === selectedFile
  const Icon = file.type === 'directory' ? Folder : File

  return (
    <div>
      <button
        onClick={() => file.type === 'file' && onFileSelect(file.path)}
        className={`flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm hover:bg-accent ${
          isSelected ? 'bg-accent font-medium' : ''
        }`}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
      >
        <Icon className="h-4 w-4 flex-shrink-0" />
        <span className="truncate">{file.name}</span>
      </button>
      {file.children && file.children.length > 0 && (
        <div>
          {file.children.map((child) => (
            <FileTreeItem
              key={child.path}
              file={child}
              selectedFile={selectedFile}
              onFileSelect={onFileSelect}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}
