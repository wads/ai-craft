import { anthropic } from '@ai-sdk/anthropic'
import { streamText } from 'ai'
import type { CoreTool } from 'ai'

/**
 * generateComponent関数のオプション
 */
export interface GenerateComponentOptions {
  system?: string
  tools?: Record<string, CoreTool<any, any>>
  maxTokens?: number
  temperature?: number
}

/**
 * Claude APIを使用してコンポーネントを生成
 *
 * @param prompt - ユーザーからのプロンプト
 * @param options - 生成オプション
 * @returns streamTextの結果
 */
export async function generateComponent(
  prompt: string,
  options?: GenerateComponentOptions
) {
  const result = await streamText({
    model: anthropic('claude-sonnet-4-5-20250929'),
    messages: [{ role: 'user', content: prompt }],
    system: options?.system,
    tools: options?.tools,
    maxTokens: options?.maxTokens || 8000,
    temperature: options?.temperature || 0.7,
  })

  return result
}
