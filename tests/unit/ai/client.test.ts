import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generateComponent } from '@/lib/ai/client'

// モック
vi.mock('@ai-sdk/anthropic', () => ({
  anthropic: vi.fn(() => 'mocked-model'),
}))

vi.mock('ai', () => ({
  streamText: vi.fn(async () => ({
    textStream: (async function* () {
      yield 'Hello'
      yield ' World'
    })(),
    text: Promise.resolve('Hello World'),
  })),
}))

describe('ClaudeClient', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('generateComponent関数が存在する', () => {
    expect(generateComponent).toBeDefined()
    expect(typeof generateComponent).toBe('function')
  })

  it('プロンプトを受け取ってstreamTextを呼び出す', async () => {
    const { streamText } = await import('ai')

    await generateComponent('Create a button component')

    expect(streamText).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'mocked-model',
        messages: [{ role: 'user', content: 'Create a button component' }],
      })
    )
  })

  it('結果オブジェクトを返す', async () => {
    const result = await generateComponent('Create a button')

    expect(result).toBeDefined()
    expect(result.textStream).toBeDefined()
    expect(result.text).toBeDefined()
  })

  it('システムプロンプトを受け取れる', async () => {
    const { streamText } = await import('ai')

    await generateComponent('Create a button', {
      system: 'You are a React expert',
    })

    expect(streamText).toHaveBeenCalledWith(
      expect.objectContaining({
        system: 'You are a React expert',
      })
    )
  })

  it('ツールを受け取れる', async () => {
    const { streamText } = await import('ai')

    const mockTools = {
      fileManager: {} as any,
    }

    await generateComponent('Create a button', {
      tools: mockTools,
    })

    expect(streamText).toHaveBeenCalledWith(
      expect.objectContaining({
        tools: mockTools,
      })
    )
  })
})
