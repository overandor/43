"use client"

import { useState } from "react"
import { Check, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LLM_PROVIDERS, type LLMProvider, testLLMConnection } from "@/lib/llm-providers"
import { toast } from "sonner"

interface LLMSelectorProps {
  onSelect: (provider: LLMProvider, apiKey?: string) => void
}

export function LLMSelector({ onSelect }: LLMSelectorProps) {
  const [selected, setSelected] = useState<LLMProvider | null>(null)
  const [apiKey, setApiKey] = useState("")
  const [testing, setTesting] = useState(false)

  const handleSelect = async (provider: LLMProvider) => {
    setSelected(provider)
    const config = LLM_PROVIDERS.find((p) => p.id === provider)

    if (config && !config.requiresKey) {
      onSelect(provider)
      toast.success(`Selected ${config.name}`)
    }
  }

  const handleTestConnection = async () => {
    if (!selected) return

    setTesting(true)
    const config = LLM_PROVIDERS.find((p) => p.id === selected)

    try {
      const isConnected = await testLLMConnection(selected, apiKey || undefined)

      if (isConnected) {
        onSelect(selected, apiKey || undefined)
        toast.success(`Connected to ${config?.name}!`)
      } else {
        toast.error("Connection test failed. Please check your API key.")
      }
    } catch (error) {
      toast.error("Connection test failed")
    } finally {
      setTesting(false)
    }
  }

  const selectedConfig = LLM_PROVIDERS.find((p) => p.id === selected)

  return (
    <div className="neomorph rounded-2xl p-6 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-foreground mb-2">Select LLM Provider</h3>
        <p className="text-sm text-muted-foreground">Choose which AI model to run your prompts with</p>
      </div>

      {/* Provider Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {LLM_PROVIDERS.map((provider) => (
          <button
            key={provider.id}
            onClick={() => handleSelect(provider.id)}
            className={`neomorph-btn p-4 rounded-xl text-center transition-all hover:scale-105 ${
              selected === provider.id ? "ring-2 ring-primary" : ""
            }`}
          >
            <div className="text-3xl mb-2">{provider.icon}</div>
            <div className="font-medium text-sm text-foreground">{provider.name}</div>
            <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{provider.description}</div>
            {selected === provider.id && (
              <div className="mt-2">
                <Check className="w-4 h-4 text-primary mx-auto" />
              </div>
            )}
          </button>
        ))}
      </div>

      {/* API Key Input */}
      {selected && selectedConfig?.requiresKey && (
        <div className="neomorph-inset rounded-xl p-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="api-key" className="text-sm text-foreground">
              {selectedConfig.name} API Key
            </Label>
            <Input
              id="api-key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key..."
              className="neomorph-inset border-0"
            />
            <p className="text-xs text-muted-foreground">
              Your API key is stored locally and never sent to our servers
            </p>
          </div>
          <Button onClick={handleTestConnection} disabled={testing || !apiKey} className="neomorph-btn border-0 w-full">
            {testing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Testing Connection...
              </>
            ) : (
              "Test & Connect"
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
