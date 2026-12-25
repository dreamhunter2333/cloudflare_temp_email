// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { processWithCustomModel } from '../customMailModel'

const t = (key: string) => key
const config = {
  protocol: 'openai-chat' as const,
  baseUrl: 'https://models.example.com/v1',
  model: 'test-model',
  apiKey: 'test-key',
  useProxy: false,
  summaryPrompt: '',
}
const body = { subject: 'Hello', text: 'Body text', html: '' }

const modelReply = (content: string) => new Response(
  JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content } }] }),
  { status: 200, headers: { 'Content-Type': 'application/json' } },
)

describe('custom model browser-direct translation', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('asks the model for Arabic output when the interface language is Arabic', async () => {
    const fetchMock = vi.fn(async () => modelReply(JSON.stringify({ subject: 'مرحبا', text: 'نص الرسالة' })))
    vi.stubGlobal('fetch', fetchMock)

    const result = await processWithCustomModel('1', config, 'translate', body, 'ar', new AbortController().signal, t)

    expect(result).toEqual({ subject: 'مرحبا', text: 'نص الرسالة' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const sent = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string)
    expect(sent.messages[0].content).toContain('Translate the email subject and visible body into Arabic.')
    expect(sent.messages[0].content).not.toContain('into English')
  })
})
