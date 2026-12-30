// Run with: node --experimental-strip-types src/lib/ai.test.ts
import assert from 'node:assert/strict'
import { modelLabel } from './ai.ts'
assert.equal(modelLabel('gemini-3.5-flash-lite'), 'Gemini 3.5 Flash-Lite')
assert.equal(modelLabel('gemini-3.5-flash'), 'Gemini 3.5 Flash')
assert.equal(modelLabel('gemini-3-pro-preview'), 'Gemini 3 Pro (Preview)')
assert.equal(modelLabel('llama-3.3-70b-versatile'), 'Llama 3.3 70B')
assert.equal(modelLabel('openai/gpt-oss-120b'), 'openai/gpt-oss-120b')
console.log('ai: all tests passed')
