"use client"

import { useState, useCallback } from "react"
import { useChat, type Message } from "ai/react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Header } from "./header"
import { ChatPanel } from "@/components/chat"
import { CodePanel } from "@/components/code"
import { PreviewPanel } from "@/components/preview"
import { FileSystemProvider, useFileSystem } from "@/lib/contexts/file-system-context"
import { ProjectContextProvider, useProjectContext } from "@/lib/contexts/project-context"
import { useProjectPersistence } from "@/lib/hooks/use-project-persistence"
import { useAutoSave } from "@/lib/hooks/use-auto-save"

function MainLayoutContent() {
  const [activeTab, setActiveTab] = useState("preview")
  const { fileSystem, handleToolCall } = useFileSystem()
  const { projectContext } = useProjectContext()
  const persistence = useProjectPersistence()

  // チャット機能を親コンポーネントで管理
  const { messages, input, handleInputChange, handleSubmit, isLoading, setMessages } = useChat({
    api: '/api/chat',
    body: {
      files: fileSystem.serialize(),
      projectContext: projectContext ?? undefined,
    },
    onToolCall: ({ toolCall }) => {
      handleToolCall(toolCall)
    },
  })

  // 自動保存
  useAutoSave({
    projectId: persistence.currentProjectId,
    fileSystem,
    messages,
    projectContext,
    isLoading,
  })

  // プロジェクト読み込み
  const handleLoadProject = useCallback(
    async (id: string) => {
      const project = await persistence.loadProject(id)
      try {
        const data = JSON.parse(project.data)
        if (data.files) {
          fileSystem.deserialize(data.files)
        }
      } catch {
        // ignore parse errors
      }
      try {
        const msgs = JSON.parse(project.messages) as Message[]
        setMessages(msgs)
      } catch {
        // ignore parse errors
      }
    },
    [persistence, fileSystem, setMessages]
  )

  // プロジェクト新規作成
  const handleCreateProject = useCallback(
    async (name: string) => {
      await persistence.createProject(name)
    },
    [persistence]
  )

  return (
    <div className="flex h-screen flex-col">
      <Header
        projectName={persistence.currentProjectName}
        onLoadProject={handleLoadProject}
        onCreateProject={handleCreateProject}
        onDeleteProject={persistence.deleteProject}
        listProjects={persistence.listProjects}
      />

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
