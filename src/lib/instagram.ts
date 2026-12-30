// 1-tap Instagram publishing: upload the poster to Supabase Storage (public HTTPS URL),
// then create + publish a media container with the Instagram Graph API.
//
// Instagram constraints this code works around:
//  - Content publishing accepts JPEG only, so posters are uploaded as .jpg (PNG download is unchanged).
//  - Feed images must be between 4:5 and 1.91:1, so a 9:16 poster is published as a Story instead.
//  - Stories don't show captions.

export const GRAPH_VERSION = 'v27.0'
const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`
export const CAPTION_MAX = 2200
export const HASHTAG_MAX = 30

export type Destination = 'feed' | 'story'
export type Stage = 'uploading' | 'creating' | 'processing' | 'publishing'

export interface IgConfig {
  igUserId: string
  igAccessToken: string
  supabaseUrl: string
  supabaseAnonKey: string
  supabaseBucket: string
}

export class PublishError extends Error {
  step: 'config' | 'caption' | 'upload' | 'create' | 'process' | 'publish'
  /** Set when the container exists, so a retry can skip the upload and container steps. */
  creationId?: string
  constructor(step: PublishError['step'], message: string, creationId?: string) {
    super(message)
    this.name = 'PublishError'
    this.step = step
    this.creationId = creationId
  }
}

type Fetch = typeof fetch

// ---------- validation ----------

export function missingConfig(c: IgConfig): string[] {
  const out: string[] = []
  if (!c.igUserId.trim()) out.push('Instagram Business Account ID')
  if (!c.igAccessToken.trim()) out.push('Meta Access Token')
  if (!c.supabaseUrl.trim()) out.push('Supabase Project URL')
  if (!c.supabaseAnonKey.trim()) out.push('Supabase Anon Key')
  if (!c.supabaseBucket.trim()) out.push('Supabase Bucket')
  return out
}

export function countHashtags(caption: string) {
  return (caption.match(/(^|\s)#[^\s#]+/g) ?? []).length
}

export function validateCaption(caption: string): string | null {
  if (caption.length > CAPTION_MAX) return `Caption is ${caption.length} characters; Instagram allows ${CAPTION_MAX}.`
  const tags = countHashtags(caption)
  if (tags > HASHTAG_MAX) return `Caption has ${tags} hashtags; Instagram allows ${HASHTAG_MAX}.`
  return null
}

function normaliseSupabaseUrl(raw: string) {
  const url = raw.trim().replace(/\/+$/, '')
  if (!/^https:\/\/[^/]+$/.test(url)) {
    throw new PublishError('config', 'Supabase Project URL should look like https://abcd1234.supabase.co')
  }
  return url
}

// ---------- Supabase Storage ----------

export async function uploadToSupabase(c: IgConfig, blob: Blob, filename: string, f: Fetch = fetch): Promise<string> {
  const base = normaliseSupabaseUrl(c.supabaseUrl)
  const bucket = encodeURIComponent(c.supabaseBucket.trim())
  const key = c.supabaseAnonKey.trim()
  const path = encodeURIComponent(filename)
  const headers: Record<string, string> = {
    apikey: key,
    'Content-Type': blob.type || 'image/jpeg',
    'x-upsert': 'false',
    'cache-control': '3600',
  }
  // Legacy anon keys are JWTs and go in Authorization too. New "sb_publishable_" keys must not.
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`

  let res: Response
  try {
    res = await f(`${base}/storage/v1/object/${bucket}/${path}`, { method: 'POST', headers, body: blob })
  } catch {
    throw new PublishError('upload', 'Could not reach Supabase. Check your internet and the Project URL.')
  }
  if (!res.ok) {
    let msg = ''
    try {
      const j = await res.json()
      msg = j?.message ?? j?.error ?? ''
    } catch {
      /* not JSON */
    }
    let hint = ''
    if (/row-level security|unauthorized|policy/i.test(msg) || res.status === 401 || res.status === 403)
      hint = 'Supabase refused the upload. Add the storage INSERT policy for this bucket (see README).'
    else if (/bucket not found/i.test(msg) || res.status === 404) hint = `Bucket "${c.supabaseBucket}" not found in Supabase.`
    else if (/invalid.*(jwt|key)|apikey/i.test(msg)) hint = 'Supabase Anon Key is invalid.'
    else if (res.status === 413 || /too large|size/i.test(msg)) hint = 'Poster is larger than the bucket allows.'
    else if (/mime/i.test(msg)) hint = 'Bucket does not allow image/jpeg uploads.'
    throw new PublishError('upload', [hint || `Upload failed (${res.status}).`, msg && `Supabase: ${msg}`].filter(Boolean).join(' '))
  }
  return `${base}/storage/v1/object/public/${bucket}/${path}`
}

// ---------- Graph API ----------

interface GraphErrorBody {
  error?: { message?: string; code?: number; error_subcode?: number; error_user_msg?: string; error_user_title?: string }
}

function graphMessage(body: GraphErrorBody | null, status: number): string {
  const e = body?.error
  const code = e?.code
  const sub = e?.error_subcode
  let hint: string
  if (code === 190) hint = 'Meta Access Token is invalid or expired. Generate a new one and paste it in Settings.'
  else if (code === 10 || (code && code >= 200 && code < 300))
    hint = 'The token is missing a permission. It needs instagram_basic and instagram_content_publish.'
  else if (code === 4 || code === 17 || code === 32 || code === 613) hint = 'Meta rate limit hit. Wait a few minutes and try again.'
  else if (code === 9 || sub === 2207042) hint = 'Instagram daily publishing limit reached for this account.'
  else if (code === 36003 || sub === 2207009) hint = 'Instagram rejected the image aspect ratio.'
  else if (code === 9004 || sub === 2207052 || sub === 2207003)
    hint = 'Instagram could not download the poster. Make sure the Supabase bucket is Public.'
  else if (code === 100 && /does not exist|cannot be loaded|unsupported (get|post) request/i.test(e?.message ?? ''))
    hint = 'Instagram Business Account ID is wrong, or the token has no access to it.'
  else hint = `Instagram API error${code ? ` ${code}` : ''} (HTTP ${status}).`
  const detail = e?.error_user_msg || e?.message
  return detail && !hint.includes(detail) ? `${hint} Meta: ${detail}` : hint
}

async function graph<T>(
  f: Fetch,
  method: 'GET' | 'POST',
  path: string,
  params: Record<string, string>,
  step: PublishError['step'],
  creationId?: string,
): Promise<T> {
  const body = new URLSearchParams(params)
  let res: Response
  try {
    // Form-encoded POST is a "simple" CORS request (no preflight), and keeps the token out of URLs.
    res =
      method === 'POST'
        ? await f(`${GRAPH}/${path}`, { method, body })
        : await f(`${GRAPH}/${path}?${body.toString()}`, { method })
  } catch {
    throw new PublishError(step, 'Could not reach Instagram. Check your internet.', creationId)
  }
  let json: unknown = null
  try {
    json = await res.json()
  } catch {
    /* empty */
  }
  if (!res.ok || (json as GraphErrorBody)?.error) {
    throw new PublishError(step, graphMessage(json as GraphErrorBody, res.status), creationId)
  }
  return json as T
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Waits for the container to be ready. Returns 'PUBLISHED' if it was already published (safe retry). */
async function waitForContainer(
  f: Fetch,
  c: IgConfig,
  id: string,
  opts: { intervalMs: number; timeoutMs: number },
): Promise<'FINISHED' | 'PUBLISHED'> {
  const start = Date.now()
  for (;;) {
    const r = await graph<{ status_code?: string; status?: string }>(
      f,
      'GET',
      id,
      { fields: 'status_code,status', access_token: c.igAccessToken.trim() },
      'process',
      id,
    )
    const code = r.status_code
    if (code === 'FINISHED' || code === 'PUBLISHED') return code
    if (code === 'ERROR' || code === 'EXPIRED') {
      throw new PublishError('process', `Instagram could not process the poster (${code}${r.status ? `: ${r.status}` : ''}).`)
    }
    if (Date.now() - start > opts.timeoutMs) {
      throw new PublishError('process', 'Instagram is still processing the poster. Tap Retry in a minute.', id)
    }
    await sleep(opts.intervalMs)
  }
}

export interface PublishInput {
  config: IgConfig
  image: Blob
  filename: string
  caption: string
  destination: Destination
  /** From a previous failed attempt: skip upload and container creation. */
  resumeCreationId?: string
  onStage?: (s: Stage) => void
  fetchImpl?: Fetch
  poll?: { intervalMs: number; timeoutMs: number }
}

export interface PublishResult {
  mediaId: string | null
  permalink: string | null
  imageUrl: string | null
}

export async function publishToInstagram(input: PublishInput): Promise<PublishResult> {
  const { config: c, destination, onStage } = input
  const f = input.fetchImpl ?? fetch.bind(globalThis)
  const poll = input.poll ?? { intervalMs: 2000, timeoutMs: 45000 }

  const missing = missingConfig(c)
  if (missing.length) throw new PublishError('config', `Fill in Settings › Instagram Auto-Post: ${missing.join(', ')}.`)
  if (destination === 'feed') {
    const bad = validateCaption(input.caption)
    if (bad) throw new PublishError('caption', bad)
  }
  const token = c.igAccessToken.trim()
  const ig = encodeURIComponent(c.igUserId.trim())

  let creationId = input.resumeCreationId
  let imageUrl: string | null = null

  if (!creationId) {
    onStage?.('uploading')
    imageUrl = await uploadToSupabase(c, input.image, input.filename, f)

    onStage?.('creating')
    const params: Record<string, string> = { image_url: imageUrl, access_token: token }
    if (destination === 'story') params.media_type = 'STORIES'
    else if (input.caption.trim()) params.caption = input.caption.trim()
    const created = await graph<{ id?: string }>(f, 'POST', `${ig}/media`, params, 'create')
    if (!created.id) throw new PublishError('create', 'Instagram did not return a container ID.')
    creationId = created.id
  }

  onStage?.('processing')
  const status = await waitForContainer(f, c, creationId, poll)
  if (status === 'PUBLISHED') return { mediaId: null, permalink: null, imageUrl }

  onStage?.('publishing')
  const pub = await graph<{ id?: string }>(
    f,
    'POST',
    `${ig}/media_publish`,
    { creation_id: creationId, access_token: token },
    'publish',
    creationId,
  )
  const mediaId = pub.id ?? null

  // Best effort: a link to the new post. Never fail the whole flow over this.
  let permalink: string | null = null
  if (mediaId) {
    try {
      const m = await graph<{ permalink?: string }>(f, 'GET', mediaId, { fields: 'permalink', access_token: token }, 'publish')
      permalink = m.permalink ?? null
    } catch {
      /* ignore */
    }
  }
  return { mediaId, permalink, imageUrl }
}

// ---------- connection tests (Settings) ----------

/** Checks the token can read the Instagram account. Returns its @username. */
export async function testInstagram(c: IgConfig, f: Fetch = fetch): Promise<{ ok: boolean; message: string }> {
  if (!c.igUserId.trim() || !c.igAccessToken.trim()) return { ok: false, message: 'Missing ID or token' }
  try {
    const r = await graph<{ username?: string }>(
      f,
      'GET',
      encodeURIComponent(c.igUserId.trim()),
      { fields: 'username', access_token: c.igAccessToken.trim() },
      'config',
    )
    return { ok: true, message: r.username ? `@${r.username}` : 'Connected' }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) }
  }
}

/**
 * Checks the bucket exists and is public by requesting a file that doesn't exist.
 * "Object not found" means the bucket is reachable publicly. This can't verify the upload policy
 * without uploading a file, so a real post is still the final check.
 */
export async function testSupabase(c: IgConfig, f: Fetch = fetch): Promise<{ ok: boolean; message: string }> {
  if (!c.supabaseUrl.trim() || !c.supabaseAnonKey.trim() || !c.supabaseBucket.trim()) return { ok: false, message: 'Missing fields' }
  let base: string
  try {
    base = normaliseSupabaseUrl(c.supabaseUrl)
  } catch (e) {
    return { ok: false, message: (e as Error).message }
  }
  try {
    const res = await f(`${base}/storage/v1/object/public/${encodeURIComponent(c.supabaseBucket.trim())}/__mezbaan_probe__.jpg`, {
      headers: { apikey: c.supabaseAnonKey.trim() },
    })
    let msg = ''
    try {
      const j = await res.json()
      msg = `${j?.error ?? ''} ${j?.message ?? ''}`
    } catch {
      /* not JSON */
    }
    if (/bucket not found/i.test(msg)) return { ok: false, message: `Bucket "${c.supabaseBucket}" not found or not public` }
    if (res.ok || /object not found|not_found/i.test(msg)) return { ok: true, message: 'Bucket is public' }
    if (/invalid|jwt|apikey/i.test(msg) || res.status === 401) return { ok: false, message: 'Anon key rejected' }
    return { ok: false, message: `HTTP ${res.status}${msg.trim() ? `: ${msg.trim()}` : ''}` }
  } catch {
    return { ok: false, message: 'Could not reach Supabase' }
  }
}
