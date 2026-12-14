import { afterEach, describe, expect, it, vi } from 'vitest'
import { providers, type Config } from './sources'
import { sourceKey } from './queue'

afterEach(() => vi.unstubAllGlobals())

function read(env: Config, ...responses: unknown[]) {
  const fetch = vi.fn(async () => Response.json(responses.shift()))
  vi.stubGlobal('fetch', fetch)
  return providers(env)[0].read()
}
describe('Editorial discovery', () => {
  it('ignores incomplete credentials', () => {
    expect(providers({ THEORY_REDDIT_ID: 'x', THEORY_DISCORD_TOKEN: 'x' })).toEqual([])
  })
  it('recognises registered URL variants', () => {
    expect(sourceKey('Reddit', 'https://www.reddit.com/r/HunterXHunter/comments/abc/post/')).toBe(
      'Reddit:abc',
    )
    expect(sourceKey('YouTube', 'https://youtu.be/0123456789a')).toBe(
      sourceKey('YouTube', 'https://www.youtube.com/watch?v=0123456789a'),
    )
    expect(sourceKey('X', 'https://twitter.com/old/status/123')).toBe('X:123')
  })
  it('rejects invalid IDs, unknown authors and stale videos', async () => {
    const snippet = {
      publishedAt: new Date().toISOString(),
      channelTitle: 'Creator',
      title: 'Kakin',
    }
    const id = { videoId: '0123456789a' }
    const items = [
      { id, snippet },
      { id, snippet: { ...snippet, channelTitle: '' } },
      { id, snippet: { ...snippet, publishedAt: '2020-01-01' } },
      { id: { videoId: 'bad' }, snippet },
    ]
    expect(await read({ THEORY_YOUTUBE_KEY: 'key' }, { items })).toMatchObject([
      { key: 'YouTube:0123456789a', title: 'Kakin' },
    ])
  })
  it('requests a fresh Reddit token and skips deleted posts', async () => {
    const env = {
      THEORY_REDDIT_ID: 'id',
      THEORY_REDDIT_SECRET: 'secret',
      THEORY_REDDIT_AGENT: 'agent',
      THEORY_REDDIT_REFRESH: 'refresh',
    }
    const children = ['user', '[deleted]'].map((author) => ({
      data: { author, id: 'abc', title: 'Kakin', created_utc: Math.floor(Date.now() / 1000) },
    }))
    expect(await read(env, { access_token: 'access' }, { data: { children } })).toMatchObject([
      { key: 'Reddit:abc', author: 'user' },
    ])
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringContaining('https://oauth.reddit.com/'),
      expect.objectContaining({
        headers: { Authorization: 'Bearer access', 'User-Agent': 'agent' },
      }),
    )
  })
  it('keeps X references without storing post text', async () => {
    const data = [
      { id: '100', author_id: '13', created_at: new Date().toISOString(), text: 'private copy' },
    ]
    const items = await read(
      { THEORY_X_TOKEN: 'key' },
      { data, includes: { users: [{ id: '13', username: 'reader' }] } },
    )
    expect(items).toMatchObject([{ url: 'https://x.com/reader/status/100' }])
    expect(JSON.stringify(items)).not.toContain('private copy')
  })
  it('limits Discord to deliberate submissions by people in the configured channel', async () => {
    const channel = '123456789012345678'
    const env = { THEORY_DISCORD_TOKEN: 'secret', THEORY_DISCORD_CHANNEL: channel }
    const post = {
      author: { username: 'fan' },
      channel_id: channel,
      id: '1234',
      content: '!theory private copy',
      timestamp: new Date().toISOString(),
    }
    const items = await read(env, { guild_id: '987654321098765432' }, [
      post,
      { ...post, content: 'hello' },
      { ...post, author: { bot: true, username: 'bot' } },
      { ...post, channel_id: 'other' },
    ])
    expect(items).toMatchObject([{ key: 'Discord:1234', author: 'fan' }])
    expect(JSON.stringify(items)).not.toContain('private copy')
  })
  it('fails closed on a malformed response', async () => {
    await expect(read({ THEORY_YOUTUBE_KEY: 'key' }, { error: 'private' })).rejects.toThrow(
      'Invalid response',
    )
  })
})
