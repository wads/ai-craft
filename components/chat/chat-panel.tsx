'use client'

import type { Message } from 'ai'
import { MessageList } from './message-list'
import { Button } from '@/components/ui/button'
import type { FormEvent, ChangeEvent } from 'react'

export interface ChatPanelProps {
  messages: Message[]
  input: string
  handleInputChange: (e: ChangeEvent<HTMLTextAreaElement>) => void
  handleSubmit: (e: FormEvent<HTMLFormElement>) => void
  isLoading: boolean
}

/**
 * チャットパネルコンポーネント
 */
export function ChatPanel({
  messages,
  input,
  handleInputChange,
  handleSubmit,
  isLoading,
}: ChatPanelProps) {
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    handleSubmit(e)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border bg-muted/50 px-4 py-3">
        <h2 className="text-lg font-semibold">Chat</h2>
        <p className="text-xs text-muted-foreground">
          Ask AI to create components
        </p>
      </div>

      <MessageList messages={messages} />

      <form onSubmit={onSubmit} className="border-t border-border p-4">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={handleInputChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.shiftKey) {
                e.preventDefault()
                onSubmit(e as any)
              }
              // Enterキーのみの場合は改行（デフォルト動作）
            }}
            placeholder="Type your message... (Shift+Enter to send)"
            disabled={isLoading}
            className="flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            rows={3}
          />
          <Button type="submit" disabled={isLoading || !input.trim()}>
            {isLoading ? 'Sending...' : 'Send'}
          </Button>
        </div>
      </form>
    </div>
  )
}
