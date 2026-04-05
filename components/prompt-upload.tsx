"use client"

import type React from "react"

import { useState } from "react"
import { Upload, FileJson, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { parseChatGPTExport, extractTags, type PromptListing } from "@/lib/chatgpt-parser"
import { addListing } from "@/lib/storage"

interface PromptUploadProps {
  onUploadComplete: () => void
}

export function PromptUpload({ onUploadComplete }: PromptUploadProps) {
  const [file, setFile] = useState<File | null>(null)
  const [author, setAuthor] = useState("")
  const [description, setDescription] = useState("")
  const [uploading, setUploading] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      if (selectedFile.name.endsWith(".json")) {
        setFile(selectedFile)
      } else {
        toast.error("Please upload a JSON file")
      }
    }
  }

  const handleUpload = async () => {
    console.log("[v0] Upload started", { file: file?.name, author })

    if (!file || !author.trim()) {
      console.log("[v0] Validation failed", { hasFile: !!file, hasAuthor: !!author.trim() })
      toast.error("Please provide file and author name")
      return
    }

    setUploading(true)
    try {
      console.log("[v0] Parsing file...")
      const conversation = await parseChatGPTExport(file)
      console.log("[v0] Parsed conversation:", {
        id: conversation.id,
        title: conversation.title,
        messageCount: conversation.messages.length,
      })

      const tags = extractTags(conversation)
      conversation.tags = tags
      console.log("[v0] Extracted tags:", tags)

      const listing: PromptListing = {
        id: `listing-${Date.now()}`,
        conversation,
        author: author.trim(),
        description: description.trim() || "No description provided",
        views: 0,
        likes: 0,
        deployed: false,
        uploadedAt: Date.now(),
      }

      console.log("[v0] Adding listing to storage:", listing.id)
      addListing(listing)
      console.log("[v0] Listing added successfully")

      toast.success("Prompt uploaded successfully!")

      setFile(null)
      setAuthor("")
      setDescription("")

      console.log("[v0] Calling onUploadComplete")
      onUploadComplete()
      console.log("[v0] Upload complete")
    } catch (error) {
      console.error("[v0] Upload error:", error)
      toast.error("Failed to parse ChatGPT export. Check file format.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="neomorph rounded-2xl p-8 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="neomorph-btn rounded-xl p-3">
          <Upload className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Upload Prompt</h2>
          <p className="text-sm text-muted-foreground">Share your ChatGPT conversations</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="author" className="text-foreground mb-2 block">
            Your Name
          </Label>
          <Input
            id="author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Enter your name"
            className="neomorph-inset border-0 bg-transparent"
          />
        </div>

        <div>
          <Label htmlFor="description" className="text-foreground mb-2 block">
            Description
          </Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what this conversation is about..."
            className="neomorph-inset border-0 bg-transparent min-h-24"
          />
        </div>

        <div>
          <Label htmlFor="file-upload" className="text-foreground mb-2 block">
            ChatGPT Export (JSON)
          </Label>
          <div className="neomorph-inset rounded-xl p-6 border-2 border-dashed border-border/50">
            <input id="file-upload" type="file" accept=".json" onChange={handleFileChange} className="hidden" />
            <label htmlFor="file-upload" className="flex flex-col items-center gap-3 cursor-pointer">
              <FileJson className="w-12 h-12 text-muted-foreground" />
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">{file ? file.name : "Click to upload JSON"}</p>
                <p className="text-xs text-muted-foreground mt-1">Export from ChatGPT settings</p>
              </div>
            </label>
          </div>
        </div>

        <Button
          onClick={handleUpload}
          disabled={uploading || !file || !author.trim()}
          className="w-full neomorph-btn border-0 h-12 text-base font-semibold"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Upload to Marketplace
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
