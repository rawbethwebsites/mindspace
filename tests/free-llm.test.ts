import test from 'node:test'
import assert from 'node:assert/strict'
import { askFreeLlm } from '../api/_freellm.js'

const run = async (behave: Record<string, 'ok' | 'busy' | 'silent'>) => {
  const asked: string[] = []
  const fetcher = (_: string, o: { body: string; signal: AbortSignal }) => {
    const model = JSON.parse(o.body).model as string
    asked.push(model)
    const how = behave[model] ?? 'ok'
    if (how === 'silent') return new Promise((_r, no) => o.signal.addEventListener('abort', () => no(new Error('stopped'))))
    return Promise.resolve({ ok: how === 'ok', status: how === 'ok' ? 200 : 429 })
  }
  const res = await askFreeLlm({ messages: [] }, { fetcher: fetcher as never, quickWait: 20, lastWait: 40 })
  return { asked, status: res!.status }
}

test('a quick model answers first', async () => assert.deepEqual(await run({}), { asked: ['gemini-3.1-flash-lite'], status: 200 }))
test('a silent model is left behind', async () => assert.deepEqual(await run({ 'gemini-3.1-flash-lite': 'silent' }), { asked: ['gemini-3.1-flash-lite', 'gpt-oss-120b'], status: 200 }))
test('auto is the last resort', async () => assert.deepEqual((await run({ 'gemini-3.1-flash-lite': 'busy', 'gpt-oss-120b': 'busy' })).asked.at(-1), 'auto'))
test('all busy is reported as busy', async () => assert.equal((await run({ 'gemini-3.1-flash-lite': 'busy', 'gpt-oss-120b': 'busy', auto: 'busy' })).status, 429))
