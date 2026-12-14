import { describe, expect, it } from 'vitest'
import { discoverySources } from './hooks.server'

describe('AI discovery logs', () => {
  it.each([
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-SearchBot',
    'Claude-User',
    'PerplexityBot',
    'Perplexity-User',
  ])('recognises %s without retaining an address', (crawler) => {
    const sources = discoverySources(
      new Request('https://exploreblackwhale.com/abilities', {
        headers: { 'user-agent': `Mozilla/5.0 compatible; ${crawler}/1.0` },
      }),
    )
    expect(sources).toEqual([{ sourceType: 'crawler', source: crawler }])
    expect(JSON.stringify(sources)).not.toMatch(/ip|address/i)
  })

  it.each([
    'claude.ai',
    'gemini.google.com',
    'copilot.microsoft.com',
    'grok.com',
    'chat.mistral.ai',
    'chat.deepseek.com',
  ])('attributes only the host for %s', (host) => {
    const request = (domain: string) =>
      new Request('https://exploreblackwhale.com/war', {
        headers: { referer: `https://${domain}/private?query=secret` },
      })
    expect(discoverySources(request(host))).toEqual([{ sourceType: 'referral', source: host }])
    expect(discoverySources(request(host + '.invalid'))).toEqual([])
  })

  it('recognises supported referral hosts but not lookalikes', () => {
    expect(
      discoverySources(
        new Request('https://exploreblackwhale.com/', {
          headers: { referer: 'https://chatgpt.com/c/abc' },
        }),
      ),
    ).toEqual([{ sourceType: 'referral', source: 'chatgpt.com' }])
    expect(
      discoverySources(
        new Request('https://exploreblackwhale.com/', {
          headers: { referer: 'https://chatgpt.com.example.test/' },
        }),
      ),
    ).toEqual([])
  })
})
