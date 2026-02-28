// プロジェクトスキャン結果の型定義

export interface DesignSystem {
  colors?: Record<string, string>
  fontFamily?: Record<string, string[]>
  spacing?: Record<string, string>
  borderRadius?: Record<string, string>
  fontSize?: Record<string, string>
  [key: string]: any
}

export interface ComponentInfo {
  name: string
  path: string
  props?: PropInfo[]
  exports?: string[]
  imports?: ImportInfo[]
  usage?: string
}

export interface PropInfo {
  name: string
  type?: string
  required?: boolean
  defaultValue?: string
}

export interface ImportInfo {
  source: string
  imports: string[]
}

export interface PageInfo {
  path: string
  route?: string
  layout?: string
  components?: string[]
}

export interface ProjectContext {
  designSystem?: DesignSystem
  components: ComponentInfo[]
  pages: PageInfo[]
  framework?: 'nextjs' | 'react' | 'remix' | 'astro'
  version?: string
}

export interface ScanOptions {
  include?: string[]
  exclude?: string[]
  maxFileSize?: number
}
