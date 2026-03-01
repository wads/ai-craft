import { ProjectLoader } from "@/components/project-loader/project-loader"

export function Header() {
  return (
    <header className="border-b">
      <div className="container flex h-14 items-center justify-between px-4">
        <div className="flex items-center space-x-4">
          <h1 className="text-lg font-semibold">AI Craft</h1>
          <span className="text-sm text-muted-foreground">
            AI-Powered UI Development Tool
          </span>
        </div>
        <ProjectLoader />
      </div>
    </header>
  )
}
