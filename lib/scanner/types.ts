export interface FileEntry {
  path: string
  content: string
  type: 'file' | 'directory'
}

export interface ZipExtractResult {
  files: Map<string, string>
  directories: Set<string>
}
