'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { transform } from '@babel/standalone'
import { RefreshCw, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFileSystem } from '@/lib/contexts/file-system-context'

/**
 * プレビューパネルコンポーネント
 * VFSから直接ファイル情報を読み取る
 */
export function PreviewPanel() {
  const [error, setError] = useState<string | null>(null)
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const { fileSystem, refreshTrigger } = useFileSystem()

  // VFSからコンポーネントファイルを取得
  const components = useMemo(() => {
    const fileMap = new Map<string, { path: string; content: string }>()
    const allFiles = fileSystem.getAllFiles()

    for (const [path, content] of allFiles.entries()) {
      // コンポーネントファイルのみ（page.tsx, layout.tsx等は除外）
      const isComponent = path.match(/\.(tsx|jsx|ts|js)$/i)
      const isPage = path.match(/(page|layout|route|middleware)\.(tsx|ts|jsx|js)$/i)
      const isExample = path.match(/(example|demo|sample|test)\.(tsx|jsx|ts|js)$/i)

      if (isComponent && !isPage && !isExample) {
        fileMap.set(path, { path, content })
      }
    }

    return Array.from(fileMap.values())
  }, [fileSystem, refreshTrigger])

  // 最初のコンポーネントを自動選択
  useEffect(() => {
    if (components.length > 0 && !selectedComponent) {
      setSelectedComponent(components[0].path)
    }
  }, [components, selectedComponent])

  // 選択されたコンポーネントの内容
  const currentComponent = useMemo(() => {
    if (!selectedComponent) return null
    return components.find((c) => c.path === selectedComponent) || null
  }, [selectedComponent, components])

  // プレビュー用のHTMLを生成
  const previewHtml = useMemo(() => {
    if (!currentComponent) return null

    try {
      setError(null)

      // ファイル内容を最新のVFSから直接読み取る
      const latestContent = fileSystem.readFile(currentComponent.path)
      if (!latestContent) return null

      // コンポーネント名を抽出（クリーニング前に実施）
      const componentNameMatch = latestContent.match(
        /(?:export\s+)?(?:default\s+)?(?:function|const)\s+(\w+)/
      )
      const componentName = componentNameMatch?.[1] || 'Component'

      // import/export文を削除し、'use client'ディレクティブも削除
      let cleanedCode = latestContent
        .replace(/^['"]use client['"];?\s*/gm, '') // 'use client'を削除
        .replace(/^['"]use server['"];?\s*/gm, '') // 'use server'を削除
        .replace(/import\s+.*?from\s+['"].*?['"];?\s*/g, '') // import文を削除
        .replace(/import\s+['"].*?['"];?\s*/g, '') // import 'xxx'形式も削除
        .replace(/export\s+default\s+/g, '') // export defaultを削除
        .replace(/export\s+/g, '') // exportを削除

      // JSX/TSXをJavaScriptに変換
      const transformed = transform(cleanedCode, {
        presets: ['react', 'typescript'],
        filename: currentComponent.path,
      })

      if (!transformed.code) {
        throw new Error('Failed to transform code')
      }

      // プレビュー用のHTML
      return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body {
      margin: 0;
      padding: 16px;
      font-family: system-ui, -apple-system, sans-serif;
    }
    * {
      box-sizing: border-box;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  <script>
    const { createElement, useState } = React;
    const { createRoot } = ReactDOM;

    // 変換されたコード
    ${transformed.code}

    // コンポーネントをレンダリング
    try {
      const root = createRoot(document.getElementById('root'));
      root.render(createElement(${componentName}));
    } catch (err) {
      document.getElementById('root').innerHTML =
        '<div style="color: red; padding: 20px; border: 1px solid red; border-radius: 4px;">' +
        '<strong>Error:</strong> ' + err.message +
        '</div>';
    }
  </script>
</body>
</html>
      `
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unknown error'
      setError(`Failed to generate preview: ${errorMessage}`)
      return null
    }
  }, [currentComponent, fileSystem, refreshTrigger])

  // リフレッシュ
  const handleRefresh = () => {
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src
    }
  }

  if (components.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4 text-center">
        <div>
          <p className="text-muted-foreground">No components to preview</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Ask AI to create a React component in the chat
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Debug: Check browser console (F12) for details
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* ヘッダー */}
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-2">
        <div className="flex items-center gap-2">
          <select
            value={selectedComponent || ''}
            onChange={(e) => setSelectedComponent(e.target.value)}
            className="rounded border border-input bg-background px-2 py-1 text-sm"
          >
            {components.map((comp) => (
              <option key={comp.path} value={comp.path}>
                {comp.path}
              </option>
            ))}
          </select>
        </div>
        <Button variant="ghost" size="sm" onClick={handleRefresh}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      {/* エラー表示 */}
      {error && (
        <div className="flex items-start gap-2 border-b border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <div>{error}</div>
        </div>
      )}

      {/* プレビュー */}
      <div className="flex-1 overflow-hidden bg-background">
        {previewHtml ? (
          <iframe
            ref={iframeRef}
            srcDoc={previewHtml}
            className="h-full w-full border-0"
            sandbox="allow-scripts"
            title="Component Preview"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            <p>Failed to generate preview</p>
          </div>
        )}
      </div>
    </div>
  )
}
