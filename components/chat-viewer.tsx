"use client"

import { useState, useRef, useEffect } from "react"
import { Bot, User, Copy, Check, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import type { ChatMessage } from "@/lib/chatgpt-parser"

interface ChatViewerProps {
  messages: ChatMessage[]
  title: string
  model?: string
}

export function ChatViewer({ messages, title, model }: ChatViewerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const copyMessage = async (content: string, id: string) => {
    await navigator.clipboard.writeText(content)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
    toast.success("Message copied!")
  }

  const downloadConversation = () => {
    const text = messages.map((m) => `${m.role.toUpperCase()}:\n${m.content}\n\n`).join("")
    const blob = new Blob([text], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${title.replace(/\s+/g, "-").toLowerCase()}.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Conversation downloaded!")
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="neomorph rounded-2xl p-4 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="neomorph-btn rounded-lg p-2">
            <Bot className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{title}</h3>
            {model && <p className="text-xs text-muted-foreground">{model}</p>}
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={downloadConversation}
          className="neomorph-btn border-0 bg-transparent"
        >
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === "assistant" ? "flex-row" : "flex-row-reverse"}`}
          >
            {/* Avatar */}
            <div
              className={`neomorph-btn rounded-xl p-3 shrink-0 w-12 h-12 flex items-center justify-center ${
                message.role === "assistant" ? "bg-primary/10" : "bg-accent/50"
              }`}
            >
              {message.role === "assistant" ? (
                <Bot className="w-5 h-5 text-primary" />
              ) : (
                <User className="w-5 h-5 text-foreground" />
              )}
            </div>

            {/* Message Content */}
            <div className={`flex-1 ${message.role === "assistant" ? "" : "flex justify-end"}`}>
              <div
                className={`neomorph rounded-2xl p-4 max-w-[85%] ${
                  message.role === "assistant" ? "rounded-tl-md" : "rounded-tr-md"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Badge variant={message.role === "assistant" ? "default" : "secondary"} className="text-xs">
                    {message.role === "assistant" ? "Assistant" : "You"}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => copyMessage(message.content, message.id)}
                    >
                      {copiedId === message.id ? (
                        <Check className="w-3 h-3 text-primary" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </Button>
                  </div>
                </div>
                <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed group">
                  {message.content}
                </div>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
    </div>
  )
}
