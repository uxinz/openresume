type OllamaGenerateResponse = {
  response: string;
};

const DEFAULT_MODEL = "llama3.1:8b";

export const requestOllamaJson = async ({
  prompt,
  model = DEFAULT_MODEL,
  timeoutMs = 60000,
}: {
  prompt: string;
  model?: string;
  timeoutMs?: number;
}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch("/api/ollama", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, prompt, stream: false }),
      signal: controller.signal,
    });

    if (!response.ok) {
      try {
        const errorText = await response.text();
        console.warn("Ollama request failed", response.status, errorText);
      } catch {
        console.warn("Ollama request failed", response.status);
      }
      return null;
    }

    try {
      const data = (await response.json()) as OllamaGenerateResponse;
      return data.response;
    } catch (error) {
      const fallbackText = await response.text().catch(() => "");
      console.warn("Ollama response parse failed", error, fallbackText);
      return null;
    }
  } catch (error) {
    console.warn("Ollama request error", error);
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
};

export const extractJsonArray = (text: string | null) => {
  if (!text) return null;
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch (error) {
    return null;
  }
};
