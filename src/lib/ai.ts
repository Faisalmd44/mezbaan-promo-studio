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
