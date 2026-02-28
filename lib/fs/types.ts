export interface FileNode {
  type: 'file' | 'directory'
  name: string
  path: string
  content?: string
  children?: Map<string, FileNode>
}

export interface SerializedFileNode {
  type: 'file' | 'directory'
  name: string
  path: string
  content?: string
}
