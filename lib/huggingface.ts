export interface HFSpaceConfig {
  title: string
  sdk: "static" | "gradio" | "streamlit"
  emoji?: string
  colorFrom?: string
  colorTo?: string
  datasets?: string[]
}

export interface HFDeploymentResult {
  success: boolean
  spaceUrl?: string
  datasetUrl?: string
  error?: string
}

export async function uploadDatasetToHF(
  conversationData: any,
  datasetName: string,
  hfToken?: string,
): Promise<HFDeploymentResult> {
  if (!hfToken) {
    // Open HF to get token
    const getTokenUrl = "https://huggingface.co/settings/tokens"
    window.open(getTokenUrl, "_blank")
    return {
      success: false,
      error: "No Hugging Face token provided. Please create one and add it to settings.",
    }
  }

  try {
    // Create dataset via HF Hub API
    const response = await fetch("https://huggingface.co/api/datasets", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${hfToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: datasetName,
        private: false,
      }),
    })

    if (!response.ok) {
      throw new Error(`HF API error: ${response.statusText}`)
    }

    const dataset = await response.json()

    // Upload the conversation data as a JSONL file
    const jsonlData = conversationData.messages
      .map((msg: any) => JSON.stringify({ role: msg.role, content: msg.content }))
      .join("\n")

    const uploadResponse = await fetch(`https://huggingface.co/api/datasets/${dataset.name}/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${hfToken}`,
        "Content-Type": "application/x-ndjson",
      },
      body: jsonlData,
    })

    if (!uploadResponse.ok) {
      throw new Error(`Upload failed: ${uploadResponse.statusText}`)
    }

    return {
      success: true,
      datasetUrl: `https://huggingface.co/datasets/${dataset.name}`,
    }
  } catch (error) {
    console.error("[v0] HF upload error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Upload failed",
    }
  }
}

export async function createSpaceFromConversation(
  conversationData: any,
  spaceName: string,
  hfToken?: string,
): Promise<HFDeploymentResult> {
  if (!hfToken) {
    const createUrl = `https://huggingface.co/new-space?name=${encodeURIComponent(spaceName)}`
    window.open(createUrl, "_blank")
    return {
      success: false,
      error: "Opening Hugging Face to create Space. Please create and configure manually.",
    }
  }

  try {
    // Create space via HF API
    const response = await fetch("https://huggingface.co/api/spaces", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${hfToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: spaceName,
        sdk: "static",
        private: false,
      }),
    })

    if (!response.ok) {
      throw new Error(`HF API error: ${response.statusText}`)
    }

    const space = await response.json()

    return {
      success: true,
      spaceUrl: `https://huggingface.co/spaces/${space.name}`,
    }
  } catch (error) {
    console.error("[v0] Space creation error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Space creation failed",
    }
  }
}

export function exportForFineTuning(conversationData: any): string {
  return conversationData.messages
    .map((msg: any) => ({
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: msg.role, content: msg.content },
      ],
    }))
    .map((obj: any) => JSON.stringify(obj))
    .join("\n")
}
