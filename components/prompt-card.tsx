"use client"

import { MessageSquare, Eye, Heart, Calendar, Rocket } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { PromptListing } from "@/lib/chatgpt-parser"

interface PromptCardProps {
  listing: PromptListing
  onClick: () => void
}

export function PromptCard({ listing, onClick }: PromptCardProps) {
  const { conversation, author, views, likes, deployed, uploadedAt } = listing
  const messageCount = conversation.messages.length
  const date = new Date(uploadedAt).toLocaleDateString()

  return (
    <div
      onClick={onClick}
      className="neomorph rounded-2xl p-6 cursor-pointer hover:scale-[1.02] transition-all duration-300 group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-foreground mb-2 line-clamp-2">{conversation.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">{listing.description}</p>
        </div>
        {deployed && (
          <Badge variant="secondary" className="ml-2 bg-primary/20 text-primary border-0">
            <Rocket className="w-3 h-3 mr-1" />
            Deployed
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {conversation.tags.slice(0, 3).map((tag) => (
          <Badge key={tag} variant="outline" className="text-xs border-border/50 bg-background/50">
            {tag}
          </Badge>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <MessageSquare className="w-4 h-4" />
            <span>{messageCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <Eye className="w-4 h-4" />
            <span>{views}</span>
          </div>
          <div className="flex items-center gap-1">
            <Heart className="w-4 h-4" />
            <span>{likes}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4" />
          <span>{date}</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-border/30">
        <p className="text-xs text-muted-foreground">
          by <span className="text-foreground font-medium">{author}</span>
        </p>
      </div>
    </div>
  )
}
