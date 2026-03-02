declare module '@babel/standalone' {
  export function transform(
    code: string,
    options?: {
      presets?: string[]
      plugins?: any[]
      filename?: string
    }
  ): { code: string }
}
