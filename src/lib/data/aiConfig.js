/**
 * Pure AI defaults, the provider catalogue and URL helpers. Kept separate from
 * the network clients so stores and the global capture UI never pull the
 * network services into the main bundle.
 */

export const DEFAULT_BASE_URL = 'http://localhost:11434';
export const DEFAULT_MODEL = 'qwen3:8b';
export const DEFAULT_NUM_CTX = 8192;

/**
 * Every provider speaks one of two protocols: `ollama` (native /api/chat) or
 * `openai` (/chat/completions + /models). A new OpenAI-compatible service is
 * one more entry here; the app tools never change.
 *
 * `needsKey`: true = required, 'optional' = sent when present.
 * `fixedUrl`: the address is the provider's own and not shown for editing.
 */
export const AI_PROVIDERS = Object.freeze([
  {
    id: 'freellmapi',
    label: 'FreeLLMAPI',
    protocol: 'openai',
    baseUrl: 'http://localhost:3001/v1',
    defaultModel: 'auto',
    needsKey: true,
    hint: 'Freie Modelle über deinen FreeLLMAPI-Server. Schlüssel aus dessen Dashboard.',
  },
  {
    id: 'ollama',
    label: 'Ollama (lokal)',
    protocol: 'ollama',
    baseUrl: DEFAULT_BASE_URL,
    defaultModel: DEFAULT_MODEL,
    needsKey: false,
    hint: 'Läuft auf diesem Gerät. Es verlässt nichts den Computer.',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    protocol: 'openai',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'openrouter/auto',
    needsKey: true,
    fixedUrl: true,
    hint: 'Viele Modelle, einige kostenlos (Endung „:free“).',
  },
  {
    id: 'gemini',
    label: 'Google Gemini',
    protocol: 'openai',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-2.5-flash',
    needsKey: true,
    fixedUrl: true,
    hint: 'Schlüssel aus Google AI Studio.',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    protocol: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    needsKey: true,
    fixedUrl: true,
    hint: 'Kostenpflichtig, nach Verbrauch.',
  },
  {
    id: 'custom',
    label: 'Andere (OpenAI-kompatibel)',
    protocol: 'openai',
    baseUrl: 'http://localhost:8000/v1',
    defaultModel: '',
    needsKey: 'optional',
    hint: 'Jede Schnittstelle mit /chat/completions, z. B. LM Studio oder vLLM.',
  },
]);

export const DEFAULT_PROVIDER = 'freellmapi';

export function providerById(id) {
  return AI_PROVIDERS.find((p) => p.id === id) || null;
}

/** Trim, add a scheme when missing, and drop trailing slashes. */
export function normalizeBaseUrl(raw, fallback = DEFAULT_BASE_URL) {
  let value = String(raw || '').trim();
  if (!value) return fallback;
  if (!/^https?:\/\//i.test(value)) value = `http://${value}`;
  return value.replace(/\/+$/, '');
}

/** localhost, 127.0.0.1 and ::1 are treated as this device. */
export function isLoopbackUrl(raw) {
  try {
    const url = new URL(normalizeBaseUrl(raw));
    const host = url.hostname.toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
  } catch {
    return false;
  }
}
