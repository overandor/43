"use client"

import { useState } from "react"
import { ExternalLink, Maximize2, Minimize2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

interface ColabIframeProps {
  defaultNotebook?: string
}

export function ColabIframe({ defaultNotebook }: ColabIframeProps) {
  const [notebookUrl, setNotebookUrl] = useState(
    defaultNotebook || "https://colab.research.google.com/notebooks/intro.ipynb",
  )
  const [currentUrl, setCurrentUrl] = useState(notebookUrl)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const loadNotebook = () => {
    if (!notebookUrl.includes("colab.research.google.com")) {
      toast.error("Please enter a valid Google Colab URL")
      return
    }
    setCurrentUrl(notebookUrl)
    toast.success("Loading notebook...")
  }

  const refreshNotebook = () => {
    const iframe = document.getElementById("colab-iframe") as HTMLIFrameElement
    if (iframe) {
      iframe.src = iframe.src
      toast.success("Refreshing notebook...")
    }
  }

  const openInNewTab = () => {
    window.open(currentUrl, "_blank")
  }

  return (
    <div
      className={`neomorph rounded-2xl overflow-hidden ${isFullscreen ? "fixed inset-4 z-50" : "h-[600px]"} flex flex-col`}
    >
      {/* Colab Header */}
      <div className="neomorph-inset px-4 py-3 flex items-center gap-4 border-b border-border/30">
        <div className="flex-1 space-y-2">
          <Label htmlFor="notebook-url" className="text-xs text-muted-foreground">
            Google Colab Notebook URL
          </Label>
          <div className="flex gap-2">
            <Input
              id="notebook-url"
              type="url"
              value={notebookUrl}
              onChange={(e) => setNotebookUrl(e.target.value)}
              placeholder="https://colab.research.google.com/..."
              className="neomorph-inset border-0 text-sm font-mono"
            />
            <Button onClick={loadNotebook} size="sm" className="neomorph-btn border-0">
              Load
            </Button>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={refreshNotebook} title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={openInNewTab} title="Open in new tab">
            <ExternalLink className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Colab Iframe */}
      <div className="flex-1 bg-background/50">
        <iframe
          id="colab-iframe"
          src={currentUrl}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
          title="Google Colab Notebook"
        />
      </div>
    </div>
  )
}
