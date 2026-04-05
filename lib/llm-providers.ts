export type LLMProvider = "openai" | "anthropic" | "huggingface" | "cohere" | "local"

export interface LLMConfig {
  id: LLMProvider
  name: string
  icon: string
  description: string
  apiEndpoint?: string
  requiresKey: boolean
}

export const LLM_PROVIDERS: LLMConfig[] = [
  {
    id: "openai",
    name: "OpenAI",
    icon: "🤖",
    description: "GPT-4, GPT-3.5, and other OpenAI models",
    apiEndpoint: "https://api.openai.com/v1",
    requiresKey: true,
  },
  {
    id: "anthropic",
    name: "Anthropic",
    icon: "🧠",
    description: "Claude 3 Opus, Sonnet, and Haiku",
    apiEndpoint: "https://api.anthropic.com/v1",
    requiresKey: true,
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    icon: "🤗",
    description: "Open source models via Inference API",
    apiEndpoint: "https://api-inference.huggingface.co",
    requiresKey: false,
  },
  {
    id: "cohere",
    name: "Cohere",
    icon: "✨",
    description: "Command and generation models",
    apiEndpoint: "https://api.cohere.ai/v1",
    requiresKey: true,
  },
  {
    id: "local",
    name: "Local/Ollama",
    icon: "🏠",
    description: "Run models locally with Ollama",
    apiEndpoint: "http://localhost:11434",
    requiresKey: false,
  },
]

export async function testLLMConnection(provider: LLMProvider, apiKey?: string): Promise<boolean> {
  const config = LLM_PROVIDERS.find((p) => p.id === provider)
  if (!config) return false

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }

    if (apiKey) {
      if (provider === "openai") headers["Authorization"] = `Bearer ${apiKey}`
      else if (provider === "anthropic") headers["x-api-key"] = apiKey
      else if (provider === "huggingface") headers["Authorization"] = `Bearer ${apiKey}`
    }

    const response = await fetch(config.apiEndpoint || "", {
      method: "GET",
      headers,
    })

    return response.ok || response.status === 401 // 401 means endpoint exists
  } catch (error) {
    console.error(`[v0] LLM test failed for ${provider}:`, error)
    return false
  }
}
