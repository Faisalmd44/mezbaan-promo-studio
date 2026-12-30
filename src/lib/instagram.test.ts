// Run with: npm run test:instagram  (plain Node, mocked fetch, no network)
import assert from 'node:assert/strict'
import { PublishError, countHashtags, publishToInstagram, validateCaption, type IgConfig } from './instagram.ts'

const cfg: IgConfig = {
  igUserId: '17841477887581467',
  igAccessToken: 'TOKEN',
  supabaseUrl: 'https://abc.supabase.co/',
  supabaseAnonKey: 'eyJanon',
  supabaseBucket: 'posters',
}
const img = new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: 'image/jpeg' })
const poll = { intervalMs: 1, timeoutMs: 50 }

type Call = { url: string; method: string; headers: Record<string, string>; body: string }
function mock(routes: ((c: Call) => { status?: number; json: unknown } | undefined)[]) {
  const calls: Call[] = []
  const f = (async (url: string, init: RequestInit = {}) => {
    const body = init.body instanceof URLSearchParams ? init.body.toString() : init.body ? '[blob]' : ''
    const c: Call = { url, method: init.method ?? 'GET', headers: (init.headers ?? {}) as Record<string, string>, body }
    calls.push(c)
    for (const r of routes) {
      const out = r(c)
      if (out) return new Response(JSON.stringify(out.json), { status: out.status ?? 200 })
    }
    throw new Error(`unmocked ${c.method} ${url}`)
  }) as typeof fetch
  return { f, calls }
}

const upload = (c: Call) => (c.url.includes('/storage/v1/object/posters/') ? { json: { Key: 'posters/x' } } : undefined)
const create = (c: Call) => (c.method === 'POST' && c.url.endsWith('/media') ? { json: { id: 'C1' } } : undefined)
const statusSeq = (seq: string[]) => {
  let i = 0
  return (c: Call) => (c.method === 'GET' && c.url.includes('/C1?') ? { json: { status_code: seq[Math.min(i++, seq.length - 1)] } } : undefined)
}
const publish = (c: Call) => (c.url.endsWith('/media_publish') ? { json: { id: 'M1' } } : undefined)
const permalink = (c: Call) => (c.url.includes('/M1?') ? { json: { permalink: 'https://instagram.com/p/xyz' } } : undefined)

// 1. Happy path, feed
{
  const { f, calls } = mock([upload, create, statusSeq(['IN_PROGRESS', 'FINISHED']), publish, permalink])
  const stages: string[] = []
  const r = await publishToInstagram({ config: cfg, image: img, filename: 'mezbaan-1.jpg', caption: 'Hi #food', destination: 'feed', fetchImpl: f, poll, onStage: (s) => stages.push(s) })
  assert.deepEqual(stages, ['uploading', 'creating', 'processing', 'publishing'])
  assert.equal(r.mediaId, 'M1')
  assert.equal(r.permalink, 'https://instagram.com/p/xyz')
  assert.equal(r.imageUrl, 'https://abc.supabase.co/storage/v1/object/public/posters/mezbaan-1.jpg')
  // upload: trailing slash stripped, both headers for JWT anon key
  assert.equal(calls[0].url, 'https://abc.supabase.co/storage/v1/object/posters/mezbaan-1.jpg')
  assert.equal(calls[0].headers.Authorization, 'Bearer eyJanon')
  assert.equal(calls[0].headers.apikey, 'eyJanon')
  // create: correct endpoint/params, token in body not URL
  assert.equal(calls[1].url, 'https://graph.facebook.com/v27.0/17841477887581467/media')
  const p = new URLSearchParams(calls[1].body)
  assert.equal(p.get('image_url'), r.imageUrl)
  assert.equal(p.get('caption'), 'Hi #food')
  assert.equal(p.get('access_token'), 'TOKEN')
  assert.equal(p.get('media_type'), null)
  const pubCall = calls.find((c) => c.url.endsWith('/media_publish'))!
  assert.equal(new URLSearchParams(pubCall.body).get('creation_id'), 'C1')
}

// 2. Story: media_type=STORIES, no caption
{
  const { f, calls } = mock([upload, create, statusSeq(['FINISHED']), publish, permalink])
  await publishToInstagram({ config: cfg, image: img, filename: 'a.jpg', caption: 'ignored', destination: 'story', fetchImpl: f, poll })
  const p = new URLSearchParams(calls[1].body)
  assert.equal(p.get('media_type'), 'STORIES')
  assert.equal(p.get('caption'), null)
}

// 3. Publishable key: no Authorization header
{
  const { f, calls } = mock([upload, create, statusSeq(['FINISHED']), publish, permalink])
  await publishToInstagram({ config: { ...cfg, supabaseAnonKey: 'sb_publishable_x' }, image: img, filename: 'a.jpg', caption: '', destination: 'feed', fetchImpl: f, poll })
  assert.equal(calls[0].headers.Authorization, undefined)
}

// 4. Supabase RLS error → helpful message, no Graph calls
{
  const { f, calls } = mock([(c) => (c.url.includes('/storage/') ? { status: 400, json: { statusCode: '403', error: 'Unauthorized', message: 'new row violates row-level security policy' } } : undefined)])
  await assert.rejects(
    publishToInstagram({ config: cfg, image: img, filename: 'a.jpg', caption: '', destination: 'feed', fetchImpl: f, poll }),
    (e: PublishError) => e.step === 'upload' && /INSERT policy/.test(e.message),
  )
  assert.equal(calls.length, 1)
}

// 5. Expired token on create
{
  const { f } = mock([upload, (c) => (c.url.endsWith('/media') ? { status: 400, json: { error: { message: 'Error validating access token', code: 190 } } } : undefined)])
  await assert.rejects(
    publishToInstagram({ config: cfg, image: img, filename: 'a.jpg', caption: '', destination: 'feed', fetchImpl: f, poll }),
    (e: PublishError) => e.step === 'create' && /expired/.test(e.message) && e.creationId === undefined,
  )
}

// 6. Publish fails → error carries creationId; resume skips upload/create
{
  const { f } = mock([upload, create, statusSeq(['FINISHED']), (c) => (c.url.endsWith('/media_publish') ? { status: 400, json: { error: { code: 4, message: 'limit' } } } : undefined)])
  let err: PublishError | undefined
  try {
    await publishToInstagram({ config: cfg, image: img, filename: 'a.jpg', caption: '', destination: 'feed', fetchImpl: f, poll })
  } catch (e) {
    err = e as PublishError
  }
  assert.equal(err?.step, 'publish')
  assert.equal(err?.creationId, 'C1')
  assert.match(err!.message, /rate limit/)

  const m2 = mock([statusSeq(['FINISHED']), publish, permalink])
  const r = await publishToInstagram({ config: cfg, image: img, filename: 'a.jpg', caption: '', destination: 'feed', fetchImpl: m2.f, poll, resumeCreationId: 'C1' })
  assert.equal(r.mediaId, 'M1')
  assert.ok(m2.calls.every((c) => !c.url.includes('/storage/') && !c.url.endsWith('/media')))
}

// 7. Resume when it was actually already published → no second publish (no duplicate post)
{
  const { f, calls } = mock([statusSeq(['PUBLISHED'])])
  await publishToInstagram({ config: cfg, image: img, filename: 'a.jpg', caption: '', destination: 'feed', fetchImpl: f, poll, resumeCreationId: 'C1' })
  assert.ok(!calls.some((c) => c.url.endsWith('/media_publish')))
}

// 8. Container ERROR, processing timeout
{
  const { f } = mock([upload, create, statusSeq(['ERROR'])])
  await assert.rejects(publishToInstagram({ config: cfg, image: img, filename: 'a.jpg', caption: '', destination: 'feed', fetchImpl: f, poll }), /could not process/)
  const m = mock([upload, create, statusSeq(['IN_PROGRESS'])])
  await assert.rejects(
    publishToInstagram({ config: cfg, image: img, filename: 'a.jpg', caption: '', destination: 'feed', fetchImpl: m.f, poll }),
    (e: PublishError) => e.creationId === 'C1' && /still processing/.test(e.message),
  )
}

// 9. Config + caption validation, before any network call
{
  const { f, calls } = mock([])
  await assert.rejects(publishToInstagram({ config: { ...cfg, igAccessToken: ' ' }, image: img, filename: 'a', caption: '', destination: 'feed', fetchImpl: f, poll }), /Meta Access Token/)
  await assert.rejects(publishToInstagram({ config: { ...cfg, supabaseUrl: 'abc.supabase.co' }, image: img, filename: 'a', caption: '', destination: 'feed', fetchImpl: f, poll }), /should look like/)
  const tags = Array.from({ length: 31 }, (_, i) => `#t${i}`).join(' ')
  assert.equal(countHashtags(tags), 31)
  assert.match(validateCaption(tags)!, /31 hashtags/)
  assert.match(validateCaption('x'.repeat(2201))!, /2201/)
  assert.equal(validateCaption('ok #a #b'), null)
  await assert.rejects(publishToInstagram({ config: cfg, image: img, filename: 'a', caption: tags, destination: 'feed', fetchImpl: f, poll }), /hashtags/)
  assert.equal(calls.length, 0)
}

console.log('instagram: all tests passed')

// 10. Connection tests
{
  const { testInstagram, testSupabase } = await import('./instagram.ts')
  const ok = mock([(c) => (c.url.includes('fields=username') ? { json: { username: 'mezbaann_' } } : undefined)])
  assert.deepEqual(await testInstagram(cfg, ok.f), { ok: true, message: '@mezbaann_' })
  const bad = mock([() => ({ status: 400, json: { error: { code: 190, message: 'expired' } } })])
  const r = await testInstagram(cfg, bad.f)
  assert.equal(r.ok, false)
  assert.match(r.message, /expired/)

  const pub = mock([() => ({ status: 400, json: { statusCode: '404', error: 'not_found', message: 'Object not found' } })])
  assert.equal((await testSupabase(cfg, pub.f)).ok, true)
  assert.equal(pub.calls[0].url, 'https://abc.supabase.co/storage/v1/object/public/posters/__mezbaan_probe__.jpg')
  const nob = mock([() => ({ status: 400, json: { statusCode: '404', error: 'Bucket not found', message: 'Bucket not found' } })])
  assert.match((await testSupabase(cfg, nob.f)).message, /not found or not public/)
}
console.log('instagram: connection tests passed')
