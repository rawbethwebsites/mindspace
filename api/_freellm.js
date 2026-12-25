const DEFAULT_BASE_URL = 'http://localhost:3001/v1'
const DEFAULT_MODEL = 'auto'

export function getFreeLlmConfig() {
  return {
    apiKey: process.env.FREE_LLM_API_KEY || process.env.FREELLM_API_KEY || '',
    baseUrl: (process.env.FREE_LLM_BASE_URL || process.env.FREELLM_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, ''),
    model: process.env.FREE_LLM_MODEL || process.env.FREELLM_MODEL || DEFAULT_MODEL,
  }
}

// The router's "auto" can pick a model that takes 20 seconds. Ask quick ones first, move on
// when one is refused or silent, and leave "auto" as the last resort.
const QUICK_MODELS = ['gemini-3.1-flash-lite', 'gpt-oss-120b']
const QUICK_WAIT_MS = 7000
const LAST_WAIT_MS = 30000

export async function askFreeLlm(body, { fetcher = fetch, quickWait = QUICK_WAIT_MS, lastWait = LAST_WAIT_MS } = {}) {
  const { apiKey, baseUrl, model } = getFreeLlmConfig()
  const models = model === DEFAULT_MODEL ? [...QUICK_MODELS, DEFAULT_MODEL] : [model]
  let res = null
  for (const [i, m] of models.entries()) {
    const last = i === models.length - 1
    const stop = new AbortController()
    const timer = setTimeout(() => stop.abort(), last ? lastWait : quickWait)
    try {
      res = await fetcher(`${baseUrl}/chat/completions`, {
        method: 'POST', headers: providerHeaders(apiKey), body: JSON.stringify({ ...body, model: m }), signal: stop.signal,
      })
      if (res.ok) return res
    } catch (err) {
      if (last && !res) throw err
    } finally {
      clearTimeout(timer) // only the wait for a start is limited, never the reply itself
    }
  }
  return res
}

export function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(payload))
}

export function assertMethod(req, res, method) {
  if (req.method === method) return true
  res.setHeader('Allow', method)
  sendJson(res, 405, { error: 'Method not allowed' })
  return false
}

export async function readBody(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  if (!chunks.length) return {}

  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

export function providerHeaders(apiKey) {
  const headers = { 'Content-Type': 'application/json' }
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`
  return headers
}
