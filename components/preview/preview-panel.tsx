'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { transform } from '@babel/standalone'
import { RefreshCw, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFileSystem } from '@/lib/contexts/file-system-context'
import { useProjectContext } from '@/lib/contexts/project-context'
import { stripTypeScriptTypes } from '@/lib/preview/strip-types'
import { extractImportedNames, generateStubs } from '@/lib/preview/import-stubs'
import { extractPropNames, generateSampleProps, extractEnumDefaults } from '@/lib/preview/sample-props'
import { generateCSSVariables, generateTailwindConfig } from '@/lib/preview/tailwind-config'

/**
 * プレビューパネルコンポーネント
 * VFSから直接ファイル情報を読み取る
 */
export function PreviewPanel() {
  const [error, setError] = useState<string | null>(null)
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const { fileSystem, refreshTrigger } = useFileSystem()
  const { projectContext } = useProjectContext()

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
      // PascalCase（大文字始まり）のみマッチ: statusConfig等のヘルパー変数を除外
      const componentNameMatch = latestContent.match(
        /(?:export\s+)?(?:default\s+)?(?:function|const)\s+([A-Z]\w*)/
      )
      const componentName = componentNameMatch?.[1] || 'Component'

      // props名を抽出してサンプル値を生成
      const propNames = extractPropNames(latestContent, componentName)
      const enumDefaults = extractEnumDefaults(latestContent, propNames)
      const sampleProps = generateSampleProps(propNames, enumDefaults)

      // import文から名前を抽出（削除前に実施）
      const importedNames = extractImportedNames(latestContent)
      const importStubs = generateStubs(importedNames)

      // TypeScript型定義を除去（Babelが解析できない複雑な型構文への対策）
      const typeStripped = stripTypeScriptTypes(latestContent)

      // import/export文を削除し、'use client'ディレクティブも削除
      let cleanedCode = typeStripped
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

      // 動的プロパティアクセスにnull安全化を適用
      // config[key].prop → ((config[key]) || {}).prop
      // プレビュー用の安全策: ルックアップテーブルの未定義キーによるクラッシュを防止
      const safeCode = transformed.code.replace(
        /(\w+\[[^\]]+\])\.(\w+)/g,
        '(($1) || {}).$2'
      )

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
  <script>${generateTailwindConfig()}</script>
  <style>
    ${generateCSSVariables(projectContext?.designSystem ?? undefined)}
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
    const { createElement, useState, useEffect, useCallback, useMemo, useRef, useReducer, useContext, Fragment } = React;
    const { createRoot } = ReactDOM;

    // importされていた名前のスタブ（自動生成）
    ${importStubs}

    // グローバルエラーハンドラ
    function showError(msg) {
      var el = document.getElementById('root');
      if (el) el.innerHTML =
        '<div style="color: red; padding: 20px; border: 1px solid red; border-radius: 4px; font-size: 14px;">' +
        '<strong>Preview Error:</strong> ' + msg + '</div>';
    }
    window.onerror = function(msg) { showError(msg); };

    // React Error Boundary（サンプルpropsで失敗時、空propsでリトライ）
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null, retried: false }; }
      static getDerivedStateFromError(error) { return { error: error }; }
      componentDidCatch(error, info) {
        if (!this.state.retried) {
          this.setState({ error: null, retried: true });
        }
      }
      render() {
        if (this.state.error && this.state.retried) {
          return createElement('div', { style: { color: '#b91c1c', padding: '16px', border: '1px solid #fecaca', borderRadius: '8px', fontSize: '14px', backgroundColor: '#fef2f2' } },
            createElement('strong', null, 'Render Error: '),
            this.state.error.message
          );
        }
        if (this.state.error && !this.state.retried) {
          return null;
        }
        if (this.state.retried) {
          return createElement(this.props.fallback, {});
        }
        return this.props.children;
      }
    }

    try {
      // 変換されたコード（null安全化済み）
      ${safeCode}

      if (typeof ${componentName} !== 'function') {
        showError('${componentName} is not a function (got ' + typeof ${componentName} + ')');
      } else {
        var _sampleProps = ${sampleProps};
        var root = createRoot(document.getElementById('root'));
        root.render(createElement(ErrorBoundary, { fallback: ${componentName} }, createElement(${componentName}, _sampleProps)));
      }
    } catch (err) {
      showError(err.message);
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
  }, [currentComponent, fileSystem, refreshTrigger, projectContext])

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
