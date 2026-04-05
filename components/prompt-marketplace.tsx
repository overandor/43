"use client"

import { useState, useEffect } from "react"
import { Search, Upload, TrendingUp, MessageSquare, Filter } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { PromptCard } from "@/components/prompt-card"
import { PromptDetail } from "@/components/prompt-detail"
import { PromptUpload } from "@/components/prompt-upload"
import { loadListings, updateListing } from "@/lib/storage"
import type { PromptListing } from "@/lib/chatgpt-parser"

type View = "marketplace" | "upload" | "detail"

export function PromptMarketplace() {
  const [view, setView] = useState<View>("marketplace")
  const [listings, setListings] = useState<PromptListing[]>([])
  const [selectedListing, setSelectedListing] = useState<PromptListing | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTag, setSelectedTag] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const data = loadListings()
    setListings(data)
  }

  const handleViewListing = (listing: PromptListing) => {
    // Increment view count
    updateListing(listing.id, { views: listing.views + 1 })
    setSelectedListing(listing)
    setView("detail")
    loadData()
  }

  const handleUploadComplete = () => {
    loadData()
    setView("marketplace")
  }

  const handleBackToMarketplace = () => {
    setView("marketplace")
    setSelectedListing(null)
    loadData()
  }

  const filteredListings = listings.filter((listing) => {
    const matchesSearch =
      listing.conversation.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      listing.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      listing.author.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesTag = selectedTag ? listing.conversation.tags.includes(selectedTag) : true

    return matchesSearch && matchesTag
  })

  const allTags = Array.from(new Set(listings.flatMap((l) => l.conversation.tags))).slice(0, 10)

  const totalMessages = listings.reduce((sum, l) => sum + l.conversation.messages.length, 0)

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2">Prompt Marketplace</h1>
              <p className="text-muted-foreground">Discover, share, and deploy ChatGPT conversations</p>
            </div>
            <Button
              onClick={() => setView(view === "upload" ? "marketplace" : "upload")}
              className="neomorph-btn border-0 h-11 px-6"
            >
              <Upload className="w-4 h-4 mr-2" />
              {view === "upload" ? "View Marketplace" : "Upload Prompt"}
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="neomorph rounded-xl p-4 flex items-center gap-4">
              <div className="neomorph-btn rounded-lg p-3">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{listings.length}</p>
                <p className="text-sm text-muted-foreground">Total Prompts</p>
              </div>
            </div>
            <div className="neomorph rounded-xl p-4 flex items-center gap-4">
              <div className="neomorph-btn rounded-lg p-3">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{totalMessages}</p>
                <p className="text-sm text-muted-foreground">Total Messages</p>
              </div>
            </div>
            <div className="neomorph rounded-xl p-4 flex items-center gap-4">
              <div className="neomorph-btn rounded-lg p-3">
                <Filter className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{allTags.length}</p>
                <p className="text-sm text-muted-foreground">Categories</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {view === "upload" && <PromptUpload onUploadComplete={handleUploadComplete} />}

        {view === "detail" && selectedListing && (
          <PromptDetail listing={selectedListing} onBack={handleBackToMarketplace} onUpdate={loadData} />
        )}

        {view === "marketplace" && (
          <>
            {/* Search and Filters */}
            <div className="mb-6 space-y-4">
              <div className="neomorph-inset rounded-xl p-2 flex items-center gap-2">
                <Search className="w-5 h-5 text-muted-foreground ml-2" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search prompts, authors, or descriptions..."
                  className="border-0 bg-transparent focus-visible:ring-0"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedTag === null ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedTag(null)}
                  className="neomorph-btn border-0"
                >
                  All
                </Button>
                {allTags.map((tag) => (
                  <Button
                    key={tag}
                    variant={selectedTag === tag ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedTag(tag)}
                    className="neomorph-btn border-0"
                  >
                    {tag}
                  </Button>
                ))}
              </div>
            </div>

            {/* Listings Grid */}
            {filteredListings.length === 0 ? (
              <div className="neomorph rounded-2xl p-12 text-center">
                <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-bold text-foreground mb-2">No prompts found</h3>
                <p className="text-muted-foreground mb-6">
                  {listings.length === 0
                    ? "Be the first to upload a ChatGPT conversation!"
                    : "Try adjusting your search or filters"}
                </p>
                {listings.length === 0 && (
                  <Button onClick={() => setView("upload")} className="neomorph-btn border-0">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Your First Prompt
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredListings.map((listing) => (
                  <PromptCard key={listing.id} listing={listing} onClick={() => handleViewListing(listing)} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
