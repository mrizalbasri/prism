export const DEFAULT_GEMINI_MODEL = "gemini-3.6-flash";

export const GEMINI_AUDIO_KEY_MISSING =
  "GEMINI_AUDIO_API_KEY is missing. Audio goes straight to Google, so the GEMINI_BASE_URL proxy key cannot be used.";

/**
 * Audio always goes directly to Google because the OpenAI-compatible proxy path is text-only.
 * With a proxy configured, GEMINI_API_KEY and its model names belong to the proxy, so audio
 * needs its own Google AI Studio key and never falls back to the proxy's credentials.
 */
export function getGeminiAudioConfig(): { apiKey: string; model: string } | null {
  const usesProxy = Boolean(process.env.GEMINI_BASE_URL);
  const apiKey =
    process.env.GEMINI_AUDIO_API_KEY || (usesProxy ? undefined : process.env.GEMINI_API_KEY);
  if (!apiKey) return null;

  const model =
    process.env.GEMINI_AUDIO_MODEL ||
    (usesProxy ? undefined : process.env.GEMINI_SPEAKING_MODEL) ||
    DEFAULT_GEMINI_MODEL;
  return { apiKey, model };
}
