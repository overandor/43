export interface ChatMessage {
  id: string
  role: "user" | "assistant" | "system"
  content: string
  timestamp: number
}

export interface ChatConversation {
  id: string
  title: string
  messages: ChatMessage[]
  created: number
  tags: string[]
  model?: string
}

export interface PromptListing {
  id: string
  conversation: ChatConversation
  author: string
  description: string
  views: number
  likes: number
  deployed: boolean
  uploadedAt: number
}

export async function parseChatGPTExport(file: File): Promise<ChatConversation> {
  console.log("[v0] Reading file:", file.name)
  const text = await file.text()
  console.log("[v0] File text length:", text.length)

  const data = JSON.parse(text)
  console.log("[v0] Parsed JSON keys:", Object.keys(data))

  // Handle ChatGPT export format
  const messages: ChatMessage[] = []

  if (data.mapping) {
    console.log("[v0] Using mapping format, nodes:", Object.keys(data.mapping).length)
    // New ChatGPT export format
    Object.values(data.mapping).forEach((node: any) => {
      if (node.message?.content?.parts) {
        const role = node.message.author.role
        const content = node.message.content.parts.join("\n")
        if (content && role !== "system") {
          messages.push({
            id: node.id,
            role: role === "user" ? "user" : "assistant",
            content,
            timestamp: node.message.create_time * 1000 || Date.now(),
          })
        }
      }
    })
  } else if (Array.isArray(data)) {
    console.log("[v0] Using array format, length:", data.length)
    // Simple array format
    data.forEach((msg: any, idx: number) => {
      messages.push({
        id: `msg-${idx}`,
        role: msg.role || "user",
        content: msg.content || msg.text || "",
        timestamp: msg.timestamp || Date.now(),
      })
    })
  } else {
    console.log("[v0] Unknown format, data structure:", data)
  }

  console.log("[v0] Extracted messages:", messages.length)

  return {
    id: data.id || `conv-${Date.now()}`,
    title: data.title || "Untitled Conversation",
    messages,
    created: data.create_time ? data.create_time * 1000 : Date.now(),
    tags: [],
    model: data.model || "gpt-4",
  }
}

export function extractTags(conversation: ChatConversation): string[] {
  const allText = conversation.messages.map((m) => m.content).join(" ")
  const commonTags = [
    "coding",
    "javascript",
    "python",
    "react",
    "nextjs",
    "design",
    "writing",
    "analysis",
    "debugging",
    "tutorial",
  ]

  return commonTags.filter((tag) => allText.toLowerCase().includes(tag))
}
