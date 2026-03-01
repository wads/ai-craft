"use client"

import { useState } from "react"
import { useChat } from "ai/react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Header } from "./header"
import { ChatPanel } from "@/components/chat"
import { CodePanel } from "@/components/code"
import { PreviewPanel } from "@/components/preview"
import { FileSystemProvider, useFileSystem } from "@/lib/contexts/file-system-context"
import { ProjectContextProvider, useProjectContext } from "@/lib/contexts/project-context"

function MainLayoutContent() {
  const [activeTab, setActiveTab] = useState("preview")
  const { fileSystem, handleToolCall } = useFileSystem()
  const { projectContext } = useProjectContext()

  // チャット機能を親コンポーネントで管理
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
      api: '/api/chat',
      body: {
        files: fileSystem.serialize(),
        projectContext: projectContext ?? undefined,
      },
      onToolCall: ({ toolCall }) => {
        handleToolCall(toolCall)
      },
    })

  return (
    <div className="flex h-screen flex-col">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel: Chat */}
        <div className="w-1/4 border-r flex flex-col">
          <ChatPanel
            messages={messages}
            input={input}
            handleInputChange={handleInputChange}
            handleSubmit={handleSubmit}
            isLoading={isLoading}
          />
        </div>

        {/* Right Panel: Preview & Code Editor */}
        <div className="flex-1 flex flex-col">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <div className="border-b px-4">
              <TabsList>
                <TabsTrigger value="preview">Preview</TabsTrigger>
                <TabsTrigger value="code">Code</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="preview" className="flex-1 m-0">
              <div className="h-full border rounded-lg overflow-hidden">
                <PreviewPanel />
              </div>
            </TabsContent>

            <TabsContent value="code" className="flex-1 m-0">
              <div className="h-full border rounded-lg overflow-hidden">
                <CodePanel />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

export function MainLayout() {
  return (
    <ProjectContextProvider>
      <FileSystemProvider>
        <MainLayoutContent />
      </FileSystemProvider>
    </ProjectContextProvider>
  )
}
