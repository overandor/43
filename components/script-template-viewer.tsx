"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Copy, Download } from "lucide-react"
import { toast } from "sonner"

interface ScriptTemplate {
  scriptMetadata: {
    name: string
    type: string
    purpose: string
    domain: string
    version: string
  }
  environmentVariables: Record<string, any>
  scriptContent: string
  scriptBreakdown: Record<string, any>
  integration: Record<string, any>
  openaiPromptTemplate: any
}

export function ScriptTemplateViewer({ template }: { template: ScriptTemplate }) {
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied to clipboard`)
  }

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "script-template.json"
    a.click()
    URL.revokeObjectURL(url)
    toast.success("JSON template downloaded")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="neomorph p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">{template.scriptMetadata.name}</h2>
            <p className="text-gray-400">{template.scriptMetadata.purpose}</p>
            <div className="flex gap-2 mt-3">
              <Badge variant="outline">{template.scriptMetadata.type}</Badge>
              <Badge variant="outline">{template.scriptMetadata.domain}</Badge>
              <Badge variant="outline">v{template.scriptMetadata.version}</Badge>
            </div>
          </div>
          <Button onClick={downloadJSON} className="neomorph-btn" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Download JSON
          </Button>
        </div>
      </Card>

      {/* Environment Variables */}
      <Card className="neomorph p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Environment Variables</h3>
        <div className="space-y-3">
          {Object.entries(template.environmentVariables).map(([key, value]: [string, any]) => (
            <div key={key} className="neomorph-inset p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <code className="text-purple-400 font-mono text-sm">{key}</code>
                {value.required && (
                  <Badge variant="destructive" className="text-xs">
                    Required
                  </Badge>
                )}
              </div>
              <p className="text-gray-400 text-sm mb-2">{value.description}</p>
              <code className="text-gray-500 text-xs">Example: {value.example}</code>
            </div>
          ))}
        </div>
      </Card>

      {/* Script Content */}
      <Card className="neomorph p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Script Content</h3>
          <Button onClick={() => copyToClipboard(template.scriptContent, "Script")} variant="ghost" size="sm">
            <Copy className="w-4 h-4 mr-2" />
            Copy
          </Button>
        </div>
        <div className="neomorph-inset p-4 rounded-lg">
          <pre className="text-xs text-gray-300 overflow-x-auto font-mono">{template.scriptContent}</pre>
        </div>
      </Card>

      {/* Script Breakdown */}
      <Card className="neomorph p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Script Breakdown</h3>
        <div className="space-y-4">
          {Object.entries(template.scriptBreakdown).map(([key, value]: [string, any]) => (
            <div key={key} className="neomorph-inset p-4 rounded-lg">
              <h4 className="text-purple-400 font-semibold mb-2 capitalize">{key}</h4>
              <p className="text-gray-400 text-sm mb-3">{value.description}</p>
              <pre className="text-xs text-gray-500 overflow-x-auto font-mono bg-black/20 p-3 rounded">
                {value.code}
              </pre>
            </div>
          ))}
        </div>
      </Card>

      {/* Integration Examples */}
      <Card className="neomorph p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Integration Examples</h3>
        <div className="space-y-4">
          {Object.entries(template.integration).map(([platform, config]: [string, any]) => (
            <div key={platform} className="neomorph-inset p-4 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-purple-400 font-semibold capitalize">{platform}</h4>
                <Button
                  onClick={() => copyToClipboard(config.example, `${platform} example`)}
                  variant="ghost"
                  size="sm"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              {config.component && (
                <p className="text-gray-400 text-sm mb-2">
                  Component: <code className="text-purple-400">{config.component}</code>
                </p>
              )}
              <p className="text-gray-400 text-sm mb-3">
                Placement: <span className="text-gray-300">{config.placement}</span>
              </p>
              <pre className="text-xs text-gray-300 overflow-x-auto font-mono bg-black/20 p-3 rounded">
                {config.example}
              </pre>
            </div>
          ))}
        </div>
      </Card>

      {/* OpenAI Prompt Template */}
      <Card className="neomorph p-6">
        <h3 className="text-lg font-semibold text-white mb-4">OpenAI Prompt Template</h3>
        <div className="space-y-4">
          <div className="neomorph-inset p-4 rounded-lg">
            <h4 className="text-purple-400 font-semibold mb-2">System Prompt</h4>
            <p className="text-gray-300 text-sm">{template.openaiPromptTemplate.systemPrompt}</p>
          </div>

          <div className="neomorph-inset p-4 rounded-lg">
            <h4 className="text-purple-400 font-semibold mb-3">Configuration</h4>
            <pre className="text-xs text-gray-300 font-mono">
              {JSON.stringify(template.openaiPromptTemplate.configuration, null, 2)}
            </pre>
          </div>

          <div className="neomorph-inset p-4 rounded-lg">
            <h4 className="text-purple-400 font-semibold mb-3">Instructions</h4>
            <ol className="space-y-2">
              {template.openaiPromptTemplate.instructions.map((instruction: string, idx: number) => (
                <li key={idx} className="text-gray-300 text-sm">
                  {instruction}
                </li>
              ))}
            </ol>
          </div>

          <Button
            onClick={() =>
              copyToClipboard(JSON.stringify(template.openaiPromptTemplate, null, 2), "OpenAI prompt template")
            }
            className="neomorph-btn w-full"
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy Full Prompt Template
          </Button>
        </div>
      </Card>
    </div>
  )
}
