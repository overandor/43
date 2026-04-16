import { ScriptTemplateViewer } from "@/components/script-template-viewer"
import scriptTemplates from "@/templates/script-templates.json"

export default function ScriptTemplatesPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Script Templates</h1>
          <p className="text-gray-400">
            Transform and structure scripts for markdown, HTML, and OpenAI prompt integration
          </p>
        </div>

        <div className="space-y-12">
          {scriptTemplates.map((template) => (
            <section key={template.scriptMetadata.name}>
              <ScriptTemplateViewer template={template} />
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}
