import type { Provider, Settings } from './storage'

export class ApiError extends Error {
  status?: number
  isRateLimit: boolean
  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.isRateLimit = status === 429
  }
}

const TIMEOUT_MS = 90_000

async function postJson(url: string, headers: Record<string, string>, body: unknown, signal?: AbortSignal) {
  const timeout = new AbortController()
  const timer = setTimeout(() => timeout.abort(), TIMEOUT_MS)
  const onAbort = () => timeout.abort()
  signal?.addEventListener('abort', onAbort)

  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: timeout.signal,
    })
  } catch {
    if (signal?.aborted) throw new ApiError('Cancelled.')
    if (timeout.signal.aborted) throw new ApiError('Request timed out. Check your internet and try again.')
    throw new ApiError('Network error. Are you online?')
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }

  let data: any = null
  try {
    data = await res.json()
  } catch {
    /* non-JSON error body */
  }

  if (!res.ok) {
    const apiMsg: string = data?.error?.message ?? res.statusText ?? ''
    let msg: string
    if (res.status === 429) msg = 'Rate limit / free quota hit.'
    else if (res.status === 401 || res.status === 403) msg = 'API key rejected. Check the key in Settings.'
    else if (res.status === 400 && /api key/i.test(apiMsg)) msg = 'Invalid API key. Check the key in Settings.'
    else if (res.status === 404) msg = 'Model not found. Check the model name in Settings.'
    else msg = `API error (${res.status}).`
    throw new ApiError(apiMsg ? `${msg} ${apiMsg}` : msg, res.status)
  }
  return data
}

async function callGemini(key: string, model: string, system: string, user: string, signal?: AbortSignal) {
  const generationConfig: Record<string, unknown> = { temperature: 0.9, maxOutputTokens: 4096 }
  // 2.5 Flash thinks by default; turning it off makes replies faster and saves free-tier quota.
  if (model.startsWith('gemini-2.5-flash')) generationConfig.thinkingConfig = { thinkingBudget: 0 }

  const data = await postJson(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    { 'x-goog-api-key': key },
    {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig,
    },
    signal,
  )

  if (data?.promptFeedback?.blockReason) {
    throw new ApiError(`Gemini blocked the request (${data.promptFeedback.blockReason}). Rephrase the idea.`)
  }
  const parts: { text?: string }[] = data?.candidates?.[0]?.content?.parts ?? []
  const text = parts.map((p) => p.text ?? '').join('')
  if (!text.trim()) throw new ApiError(`Gemini returned an empty reply (${data?.candidates?.[0]?.finishReason ?? 'unknown'}).`)
  return text
}

async function callGroq(key: string, model: string, system: string, user: string, signal?: AbortSignal) {
  const data = await postJson(
    'https://api.groq.com/openai/v1/chat/completions',
    { Authorization: `Bearer ${key}` },
    {
      model,
      temperature: 0.9,
      max_completion_tokens: 4096,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    },
    signal,
  )
  const text: string = data?.choices?.[0]?.message?.content ?? ''
  if (!text.trim()) throw new ApiError('Groq returned an empty reply.')
  return text
}

export function activeModel(s: Settings, provider: Provider = s.provider) {
  return provider === 'gemini' ? s.geminiModel : s.groqModel
}

export async function generateText(
  settings: Settings,
  provider: Provider,
  system: string,
  user: string,
  signal?: AbortSignal,
): Promise<string> {
  const key = (provider === 'gemini' ? settings.geminiKey : settings.groqKey).trim()
  const name = provider === 'gemini' ? 'Gemini' : 'Groq'
  if (!key) throw new ApiError(`No ${name} API key saved. Open Settings (gear icon, top-right) and paste your key.`)
  const model = activeModel(settings, provider).trim()
  return provider === 'gemini'
    ? callGemini(key, model, system, user, signal)
    : callGroq(key, model, system, user, signal)
}

/** "gemini-3.5-flash-lite" → "Gemini 3.5 Flash-Lite", "llama-3.3-70b-versatile" → "Llama 3.3 70B". */
export function modelLabel(id: string): string {
  const m = id.trim()
  const g = m.match(/^gemini-(\d+(?:\.\d+)?)-([a-z-]+?)(?:-(preview|latest|\d{2,}.*))?$/i)
  if (g) {
    const tier = g[2]
      .split('-')
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join('-')
    return `Gemini ${g[1]} ${tier}${g[3] === 'preview' ? ' (Preview)' : ''}`
  }
  const l = m.match(/^llama-(\d+(?:\.\d+)?)-(\d+b)/i)
  if (l) return `Llama ${l[1]} ${l[2].toUpperCase()}`
  return m
}

export type TestResult = { ok: boolean; message: string }

/** Cheap check that the key works and the model exists (no tokens spent). */
export async function testProvider(s: Settings, provider: Provider, f: typeof fetch = fetch): Promise<TestResult> {
  const key = (provider === 'gemini' ? s.geminiKey : s.groqKey).trim()
  const model = activeModel(s, provider).trim()
  if (!key) return { ok: false, message: 'No key' }
  try {
    const res =
      provider === 'gemini'
        ? await f(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}`, { headers: { 'x-goog-api-key': key } })
        : await f(`https://api.groq.com/openai/v1/models/${encodeURIComponent(model)}`, { headers: { Authorization: `Bearer ${key}` } })
    if (res.ok) return { ok: true, message: modelLabel(model) }
    if (res.status === 404) return { ok: false, message: 'Key OK, model not found' }
    if (res.status === 400 || res.status === 401 || res.status === 403) return { ok: false, message: 'Key rejected' }
    if (res.status === 429) return { ok: true, message: 'Key OK (rate limited now)' }
    return { ok: false, message: `HTTP ${res.status}` }
  } catch {
    return { ok: false, message: 'No connection' }
  }
}
