'use client'

import { useState, useMemo } from 'react'
import { FileTree, type FileNode } from './file-tree'
import { CodeViewer } from './code-viewer'
import { useFileSystem } from '@/lib/contexts/file-system-context'

/**
 * コードパネルコンポーネント
 * VFSから直接ファイル情報を読み取る
 */
export function CodePanel() {
  const { fileSystem, selectedFile, setSelectedFile, refreshTrigger } = useFileSystem()

  // VFSからファイル一覧を取得
  const files = useMemo(() => {
    const allFiles = fileSystem.getAllFiles()
    return Array.from(allFiles.entries()).map(([path, content]) => ({
      path,
      content,
    }))
  }, [fileSystem, refreshTrigger])

  // ファイルリストをツリー構造に変換
  const fileTree = useMemo(() => {
    const tree: FileNode[] = []

    files.forEach((file) => {
      const parts = file.path.split('/').filter(Boolean)
      const fileName = parts[parts.length - 1]

      tree.push({
        path: file.path,
        name: fileName,
        type: 'file',
      })
    })

    return tree.sort((a, b) => a.name.localeCompare(b.name))
  }, [files])

  // 選択されたファイルの内容を取得
  const selectedFileContent = useMemo(() => {
    if (!selectedFile) return null
    const content = fileSystem.readFile(selectedFile)
    return content ? { path: selectedFile, content } : null
  }, [selectedFile, fileSystem, refreshTrigger])

  return (
    <div className="flex h-full">
      {/* 左: ファイルツリー */}
      <div className="w-64 border-r border-border">
        <div className="border-b border-border bg-muted/30 px-4 py-2">
          <h3 className="text-sm font-semibold">Files</h3>
        </div>
        <FileTree
          files={fileTree}
          selectedFile={selectedFile || undefined}
          onFileSelect={setSelectedFile}
        />
      </div>

      {/* 右: コードビューア */}
      <div className="flex-1">
        <CodeViewer file={selectedFileContent} />
      </div>
    </div>
  )
}
