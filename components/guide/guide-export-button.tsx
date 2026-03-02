"use client"

import { useState } from "react"
import { FileText, Download, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { useFileSystem } from "@/lib/contexts/file-system-context"
import { useProjectContext } from "@/lib/contexts/project-context"

export function GuideExportButton() {
  const { fileSystem } = useFileSystem()
  const { projectContext } = useProjectContext()
  const [isGenerating, setIsGenerating] = useState(false)
  const [guide, setGuide] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      // VFSからファイルをコンテンツ文字列のマップに変換
      const allFiles = fileSystem.getAllFiles()
      const files: Record<string, string> = {}
      for (const [path, content] of allFiles) {
        files[path] = content
      }

      const response = await fetch("/api/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          files,
          projectContext: projectContext ?? undefined,
        }),
      })

      if (!response.ok) throw new Error("Guide generation failed")

      const data = await response.json()
      setGuide(data.guide)
      setShowPreview(true)
    } catch (error) {
      console.error("Guide generation error:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = () => {
    if (!guide) return
    const blob = new Blob([guide], { type: "text/markdown" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "implementation-guide.md"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={handleGenerate}
        disabled={isGenerating}
      >
        {isGenerating ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <FileText className="mr-2 h-4 w-4" />
        )}
        Guide
      </Button>

      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Implementation Guide</DialogTitle>
            <DialogDescription>
              Review and download the generated implementation guide.
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-y-auto max-h-[50vh] rounded border bg-muted/50 p-4">
            <pre className="whitespace-pre-wrap text-sm">{guide}</pre>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              Close
            </Button>
            <Button onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Download Markdown
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
