export const DEFAULT_GEMINI_MODEL = "gemini-3.6-flash";

export interface AudioInput {
  data: string;
  mimeType: string;
}

const AUDIO_FORMATS: Record<string, string> = { mpeg: "mp3", mp4: "m4a", "x-m4a": "m4a", "x-wav": "wav" };

function toAudioFormat(mimeType: string): string {
  const subtype = mimeType.split(";")[0].trim().toLowerCase().replace(/^audio\//, "");
  return AUDIO_FORMATS[subtype] ?? subtype;
}

/**
 * Sends a prompt, optionally with a recording, to the OpenAI-compatible proxy in GEMINI_BASE_URL.
 * The model must accept audio input: some proxies silently drop audio for models that do not.
 */
export async function callGeminiProxy(options: {
  baseUrl: string;
  apiKey: string;
  model: string;
  system?: string;
  prompt: string;
  audio?: AudioInput;
  timeoutMs: number;
  temperature?: number;
}): Promise<string> {
  const { baseUrl, apiKey, model, system, prompt, audio, timeoutMs, temperature = 0.1 } = options;
  const content: unknown[] = [{ type: "text", text: prompt }];
  if (audio) {
    content.push({
      type: "input_audio",
      input_audio: { data: audio.data, format: toAudioFormat(audio.mimeType) },
    });
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [...(system ? [{ role: "system", content: system }] : []), { role: "user", content }],
      temperature,
      stream: false,
    }),
  });
  if (!response.ok) {
    throw new Error(`Gemini Proxy failed: ${response.status} - ${await response.text()}`);
  }

  const data = await response.json();
  return data.choices[0].message.content || "";
}
