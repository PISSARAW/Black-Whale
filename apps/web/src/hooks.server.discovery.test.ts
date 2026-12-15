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

describe('community referral attribution', () => {
  function from(host: string, dest = 'document') {
    return discoverySources(
      new Request('https://exploreblackwhale.com/ship', {
        headers: { referer: 'https://' + host + '/private?q=secret', 'sec-fetch-dest': dest },
      }),
    )
  }
  it.each([
    'reddit.com',
    'youtube.com',
    'github.com',
    'fandom.com',
    'tiktok.com',
    't.me',
    'telegram.org',
    'x.com',
    't.co',
    'discord.com',
    'facebook.com',
    'instagram.com',
    'youtu.be',
  ])('counts document requests from %s', (host) => {
    expect(from('www.' + host)).toEqual([{ sourceType: 'community', source: host }])
    expect(from('fake' + host)).toEqual([])
    expect(from(host + '.invalid')).toEqual([])
    expect(from(host, 'image')).toEqual([])
  })
})
