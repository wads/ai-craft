import type { FileNode, SerializedFileNode } from './types'

export class VirtualFileSystem {
  private files: Map<string, FileNode> = new Map()
  private root: FileNode

  constructor() {
    this.root = {
      type: 'directory',
      name: '/',
      path: '/',
      children: new Map(),
    }
    this.files.set('/', this.root)
  }

  private normalizePath(path: string): string {
    // Ensure path starts with /
    if (!path.startsWith('/')) {
      path = '/' + path
    }
    // Remove trailing slash except for root
    if (path !== '/' && path.endsWith('/')) {
      path = path.slice(0, -1)
    }
    // Normalize multiple slashes
    path = path.replace(/\/+/g, '/')
    return path
  }

  private getParentPath(path: string): string {
    const normalized = this.normalizePath(path)
    if (normalized === '/') return '/'
    const parts = normalized.split('/')
    parts.pop()
    return parts.length === 1 ? '/' : parts.join('/')
  }

  private getFileName(path: string): string {
    const normalized = this.normalizePath(path)
    if (normalized === '/') return '/'
    const parts = normalized.split('/')
    return parts[parts.length - 1]
  }

  private getParentNode(path: string): FileNode | null {
    const parentPath = this.getParentPath(path)
    return this.files.get(parentPath) || null
  }

  createFile(path: string, content: string = ''): FileNode | null {
    const normalized = this.normalizePath(path)

    // Check if file already exists
    if (this.files.has(normalized)) {
      return null
    }

    // Create parent directories if they don't exist
    const parts = normalized.split('/').filter(Boolean)
    let currentPath = ''

    for (let i = 0; i < parts.length - 1; i++) {
      currentPath += '/' + parts[i]
      if (!this.exists(currentPath)) {
        this.createDirectory(currentPath)
      }
    }

    const parent = this.getParentNode(normalized)
    if (!parent || parent.type !== 'directory') {
      return null
    }

    const fileName = this.getFileName(normalized)
    const file: FileNode = {
      type: 'file',
      name: fileName,
      path: normalized,
      content,
    }

    this.files.set(normalized, file)
    parent.children!.set(fileName, file)

    return file
  }

  createDirectory(path: string): FileNode | null {
    const normalized = this.normalizePath(path)

    // Check if directory already exists
    if (this.files.has(normalized)) {
      return null
    }

    const parent = this.getParentNode(normalized)
    if (!parent || parent.type !== 'directory') {
      return null
    }

    const dirName = this.getFileName(normalized)
    const directory: FileNode = {
      type: 'directory',
      name: dirName,
      path: normalized,
      children: new Map(),
    }

    this.files.set(normalized, directory)
    parent.children!.set(dirName, directory)

    return directory
  }

  readFile(path: string): string | null {
    const normalized = this.normalizePath(path)
    const file = this.files.get(normalized)

    if (!file || file.type !== 'file') {
      return null
    }

    return file.content || ''
  }

  updateFile(path: string, content: string): boolean {
    const normalized = this.normalizePath(path)
    const file = this.files.get(normalized)

    if (!file || file.type !== 'file') {
      return false
    }

    file.content = content
    return true
  }

  deleteFile(path: string): boolean {
    const normalized = this.normalizePath(path)
    const file = this.files.get(normalized)

    if (!file || normalized === '/') {
      return false
    }

    const parent = this.getParentNode(normalized)
    if (!parent || parent.type !== 'directory') {
      return false
    }

    // If it's a directory, remove all children recursively
    if (file.type === 'directory' && file.children) {
      for (const [_, child] of file.children) {
        this.deleteFile(child.path)
      }
    }

    parent.children!.delete(file.name)
    this.files.delete(normalized)

    return true
  }

  rename(oldPath: string, newPath: string): boolean {
    const normalizedOld = this.normalizePath(oldPath)
    const normalizedNew = this.normalizePath(newPath)

    // Can't rename root
    if (normalizedOld === '/' || normalizedNew === '/') {
      return false
    }

    // Check if source exists
    const sourceNode = this.files.get(normalizedOld)
    if (!sourceNode) {
      return false
    }

    // Check if destination already exists
    if (this.files.has(normalizedNew)) {
      return false
    }

    // Get parent of source
    const oldParent = this.getParentNode(normalizedOld)
    if (!oldParent || oldParent.type !== 'directory') {
      return false
    }

    // Create parent directories for destination if needed
    const newParentPath = this.getParentPath(normalizedNew)
    if (!this.exists(newParentPath)) {
      const parts = newParentPath.split('/').filter(Boolean)
      let currentPath = ''

      for (const part of parts) {
        currentPath += '/' + part
        if (!this.exists(currentPath)) {
          this.createDirectory(currentPath)
        }
      }
    }

    // Get parent of destination
    const newParent = this.getParentNode(normalizedNew)
    if (!newParent || newParent.type !== 'directory') {
      return false
    }

    // Remove from old parent
    oldParent.children!.delete(sourceNode.name)

    // Update the node's path and name
    const newName = this.getFileName(normalizedNew)
    sourceNode.name = newName
    sourceNode.path = normalizedNew

    // Add to new parent
    newParent.children!.set(newName, sourceNode)

    // Update in files map
    this.files.delete(normalizedOld)
    this.files.set(normalizedNew, sourceNode)

    // If it's a directory, update all children paths recursively
    if (sourceNode.type === 'directory' && sourceNode.children) {
      this.updateChildrenPaths(sourceNode)
    }

    return true
  }

  private updateChildrenPaths(node: FileNode): void {
    if (node.type === 'directory' && node.children) {
      for (const [_, child] of node.children) {
        const oldChildPath = child.path
        child.path = node.path + '/' + child.name

        // Update in files map
        this.files.delete(oldChildPath)
        this.files.set(child.path, child)

        // Recursively update children if it's a directory
        if (child.type === 'directory') {
          this.updateChildrenPaths(child)
        }
      }
    }
  }

  exists(path: string): boolean {
    const normalized = this.normalizePath(path)
    return this.files.has(normalized)
  }

  getNode(path: string): FileNode | null {
    const normalized = this.normalizePath(path)
    return this.files.get(normalized) || null
  }

  listDirectory(path: string): FileNode[] | null {
    const normalized = this.normalizePath(path)
    const dir = this.files.get(normalized)

    if (!dir || dir.type !== 'directory') {
      return null
    }

    return Array.from(dir.children?.values() || [])
  }

  getAllFiles(): Map<string, string> {
    const result = new Map<string, string>()

    for (const [path, node] of this.files) {
      if (node.type === 'file' && node.content !== undefined) {
        result.set(path, node.content)
      }
    }

    return result
  }

  serialize(): Record<string, SerializedFileNode> {
    const result: Record<string, SerializedFileNode> = {}

    for (const [path, node] of this.files) {
      // Create a shallow copy without the Map children
      if (node.type === 'directory') {
        result[path] = {
          type: node.type,
          name: node.name,
          path: node.path,
        }
      } else {
        result[path] = {
          type: node.type,
          name: node.name,
          path: node.path,
          content: node.content,
        }
      }
    }

    return result
  }

  deserialize(data: Record<string, any>): void {
    // Clear existing files except root
    this.files.clear()
    this.root.children?.clear()
    this.files.set('/', this.root)

    // Sort paths to ensure parent directories are created first
    const paths = Object.keys(data).sort()

    for (const path of paths) {
      // Skip root directory
      if (path === '/') continue

      const node = data[path]

      // Handle both string content (old format) and SerializedFileNode (new format)
      if (typeof node === 'string') {
        // Old format: Record<string, string>
        const parts = path.split('/').filter(Boolean)
        let currentPath = ''

        // Create parent directories if they don't exist
        for (let i = 0; i < parts.length - 1; i++) {
          currentPath += '/' + parts[i]
          if (!this.exists(currentPath)) {
            this.createDirectory(currentPath)
          }
        }

        // Create the file
        this.createFile(path, node)
      } else if (node && typeof node === 'object') {
        // New format: Record<string, SerializedFileNode>
        if (node.type === 'directory') {
          // Create directory if it doesn't exist
          if (!this.exists(path)) {
            this.createDirectory(path)
          }
        } else if (node.type === 'file') {
          // Create parent directories if they don't exist
          const parts = path.split('/').filter(Boolean)
          let currentPath = ''

          for (let i = 0; i < parts.length - 1; i++) {
            currentPath += '/' + parts[i]
            if (!this.exists(currentPath)) {
              this.createDirectory(currentPath)
            }
          }

          // Create the file
          this.createFile(path, node.content || '')
        }
      }
    }
  }
}
