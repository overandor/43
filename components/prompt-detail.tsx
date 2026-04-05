"use client"

import { useState } from "react"
import { ArrowLeft, Heart, Rocket, Copy, Check, FileDown, Database } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import type { PromptListing } from "@/lib/chatgpt-parser"
import { updateListing } from "@/lib/storage"
import { ChatViewer } from "@/components/chat-viewer"
import { uploadDatasetToHF, createSpaceFromConversation, exportForFineTuning } from "@/lib/huggingface"
import { LLMSelector } from "@/components/llm-selector"
import type { LLMProvider } from "@/lib/llm-providers"

interface PromptDetailProps {
  listing: PromptListing
  onBack: () => void
  onUpdate: () => void
}

export function PromptDetail({ listing, onBack, onUpdate }: PromptDetailProps) {
  const [liked, setLiked] = useState(false)
  const [deploying, setDeploying] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showDeployOptions, setShowDeployOptions] = useState(false)
  const [hfToken, setHfToken] = useState("")
  const [deployType, setDeployType] = useState<"dataset" | "space" | null>(null)
  const [selectedLLM, setSelectedLLM] = useState<{ provider: LLMProvider; apiKey?: string } | null>(null)

  const handleLike = () => {
    if (!liked) {
      updateListing(listing.id, { likes: listing.likes + 1 })
      setLiked(true)
      onUpdate()
      toast.success("Added to favorites!")
    }
  }

  const handleCopy = async () => {
    const text = JSON.stringify(listing.conversation, null, 2)
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success("Copied to clipboard!")
  }

  const handleDeploy = async (type: "dataset" | "space") => {
    setDeploying(true)
    setDeployType(type)

    try {
      let result
      const name = `${listing.conversation.title.replace(/\s+/g, "-").toLowerCase()}-${Date.now()}`

      if (type === "dataset") {
        result = await uploadDatasetToHF(listing.conversation, name, hfToken || undefined)
      } else {
        result = await createSpaceFromConversation(listing.conversation, name, hfToken || undefined)
      }

      if (result.success) {
        updateListing(listing.id, { deployed: true })
        onUpdate()
        toast.success(`Successfully deployed to Hugging Face ${type}!`)
        if (result.datasetUrl || result.spaceUrl) {
          window.open(result.datasetUrl || result.spaceUrl, "_blank")
        }
      } else {
        toast.error(result.error || "Deployment failed")
      }
    } catch (error) {
      console.error("[v0] Deployment error:", error)
      toast.error("Deployment failed. Check console for details.")
    } finally {
      setDeploying(false)
      setShowDeployOptions(false)
    }
  }

  const handleExportFineTune = () => {
    const data = exportForFineTuning(listing.conversation)
    const blob = new Blob([data], { type: "application/x-ndjson" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${listing.conversation.title.replace(/\s+/g, "-")}-finetune.jsonl`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Fine-tuning dataset exported!")
  }

  const handleLLMSelect = (provider: LLMProvider, apiKey?: string) => {
    setSelectedLLM({ provider, apiKey })
    toast.success(`LLM provider configured: ${provider}`)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={onBack} className="neomorph-btn rounded-xl">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-foreground mb-2">{listing.conversation.title}</h1>
          <p className="text-muted-foreground">{listing.description}</p>
        </div>
      </div>

      {/* LLM Configuration Section */}
      <LLMSelector onSelect={handleLLMSelect} />
      {selectedLLM && (
        <div className="neomorph rounded-2xl p-4">
          <p className="text-sm text-muted-foreground">
            Active provider: <span className="text-foreground font-medium">{selectedLLM.provider}</span>
          </p>
        </div>
      )}

      {/* Chat View */}
      <div className="neomorph rounded-2xl p-6 h-[600px]">
        <div className="flex items-center justify-between mb-6">
          <div className="flex flex-wrap gap-2">
            {listing.conversation.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="border-border/50 bg-background/50">
                {tag}
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy} className="neomorph-btn border-0 bg-transparent">
              {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              {copied ? "Copied" : "Copy JSON"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportFineTune}
              className="neomorph-btn border-0 bg-transparent"
            >
              <FileDown className="w-4 h-4 mr-2" />
              Fine-tune Format
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLike}
              disabled={liked}
              className="neomorph-btn border-0 bg-transparent"
            >
              <Heart className={`w-4 h-4 mr-2 ${liked ? "fill-primary" : ""}`} />
              {liked ? "Liked" : "Like"}
            </Button>
            <Button
              size="sm"
              onClick={() => setShowDeployOptions(!showDeployOptions)}
              disabled={deploying}
              className="neomorph-btn border-0 bg-primary/20 text-primary hover:bg-primary/30"
            >
              <Rocket className="w-4 h-4 mr-2" />
              Deploy to HF
            </Button>
          </div>
        </div>

        {showDeployOptions && (
          <div className="neomorph-inset rounded-xl p-4 mb-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hf-token" className="text-sm text-muted-foreground">
                Hugging Face Token (optional - opens HF if not provided)
              </Label>
              <Input
                id="hf-token"
                type="password"
                value={hfToken}
                onChange={(e) => setHfToken(e.target.value)}
                placeholder="hf_..."
                className="neomorph-inset border-0"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => handleDeploy("dataset")}
                disabled={deploying}
                className="neomorph-btn border-0 flex-1"
              >
                <Database className="w-4 h-4 mr-2" />
                {deploying && deployType === "dataset" ? "Uploading..." : "Upload as Dataset"}
              </Button>
              <Button
                onClick={() => handleDeploy("space")}
                disabled={deploying}
                className="neomorph-btn border-0 flex-1"
              >
                <Rocket className="w-4 h-4 mr-2" />
                {deploying && deployType === "space" ? "Creating..." : "Create Space"}
              </Button>
            </div>
          </div>
        )}

        <ChatViewer
          messages={listing.conversation.messages}
          title={listing.conversation.title}
          model={listing.conversation.model}
        />
      </div>

      <div className="neomorph rounded-2xl p-6">
        <h3 className="font-bold text-foreground mb-2">About the Author</h3>
        <p className="text-muted-foreground">
          Created by <span className="text-foreground font-medium">{listing.author}</span>
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Uploaded on {new Date(listing.uploadedAt).toLocaleDateString()} • {listing.views} views • {listing.likes}{" "}
          likes
        </p>
      </div>
    </div>
  )
}
