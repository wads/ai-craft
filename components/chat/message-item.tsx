import type { Message } from 'ai'

export interface MessageItemProps {
  message: Message
}

/**
 * 個別メッセージ表示コンポーネント
 */
export function MessageItem({ message }: MessageItemProps) {
  const isUser = message.role === 'user'

  return (
    <div
      className={`mb-4 flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[80%] rounded-lg px-4 py-2 ${
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground'
        }`}
      >
        <div className="mb-1 text-xs font-semibold opacity-70">
          {isUser ? 'You' : 'AI'}
        </div>
        <div className="whitespace-pre-wrap break-words">
          {message.content}
        </div>
        {message.toolInvocations && message.toolInvocations.length > 0 && (
          <div className="mt-3 space-y-2 border-t border-border/50 pt-2">
            <div className="text-xs font-semibold opacity-70">🛠️ Tools Used:</div>
            {message.toolInvocations.map((tool, idx) => (
              <div
                key={idx}
                className="rounded bg-muted/30 px-2 py-1.5 text-xs"
              >
                <div className="font-semibold">{tool.toolName}</div>
                {tool.state === 'result' && tool.result && (
                  <div className="mt-1 opacity-80">
                    {typeof tool.result === 'object' ? (
                      <div className="space-y-0.5">
                        {Object.entries(tool.result).map(([key, value]) => (
                          <div key={key}>
                            <span className="font-medium">{key}:</span>{' '}
                            {typeof value === 'string' ? value : JSON.stringify(value)}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div>{String(tool.result)}</div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
