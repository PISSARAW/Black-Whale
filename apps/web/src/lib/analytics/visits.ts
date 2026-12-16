const channels = {
  ai: ['chatgpt.com', 'perplexity.ai', 'gemini.google.com', 'claude.ai', 'copilot.microsoft.com'],
  search: ['google.com', 'google.fr', 'bing.com', 'duckduckgo.com'],
  social: ['facebook.com', 'instagram.com', 't.co', 'x.com', 'youtube.com', 'tiktok.com'],
  community: ['reddit.com', 'discord.com', 'discord.gg', 'fandom.com'],
}

export function acquisition(referrer: string, origin: string) {
  try {
    const url = new URL(referrer)
    if (url.origin === origin) return 'internal'
    const host = url.hostname
    for (const [channel, hosts] of Object.entries(channels)) {
      if (hosts.some((domain) => host === domain || host.endsWith('.' + domain))) return channel
    }
    return 'other'
  } catch {
    return 'unknown'
  }
}

export function visitGap(previous: string | null, today: number) {
  if (!previous || !/^\d+$/.test(previous) || Number(previous) > today) return 'first'
  const days = today - Number(previous)
  if (days === 0) return 'same_day'
  if (days === 1) return '1d'
  if (days <= 7) return '2-7d'
  return days <= 30 ? '8-30d' : '31d+'
}

export function landingData(): Record<string, string> {
  if (typeof document === 'undefined') return {}
  const source = acquisition(document.referrer, window.location.origin)
  try {
    const key = 'ebw.visit.utcDay'
    const today = Math.floor(Date.now() / 86_400_000)
    const gap = visitGap(localStorage.getItem(key), today)
    if (gap !== 'same_day') localStorage.setItem(key, String(today))
    return { source, gap }
  } catch {
    return { source }
  }
}
