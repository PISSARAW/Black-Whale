import { page } from '$app/stores'
import { render } from 'svelte/server'
import type { Writable } from 'svelte/store'
import { describe, expect, it, vi } from 'vitest'
import { chapterPicks, characterPicks } from './social.server'
import { fightPicks } from './social'
import Recommendations from './Recommendations.svelte'
import SocialPicks from '../components/SocialPicks.svelte'
import FightResults from '../components/fighting/FightResults.svelte'
import type { FightState } from '@black-whale/clash/types'
vi.mock('../components/fighting/FightCeremony.svelte', () => ({ default: () => undefined }))

vi.mock('$app/stores', async () => ({ page: (await import('svelte/store')).writable() }))

function visit(path: string, limit: number | null = null) {
  const url = new URL(path, 'https://exploreblackwhale.com')
  ;(page as unknown as Writable<unknown>).set({
    url,
    data: { localizedContent: {}, spoilerFilter: { limit } },
  })
}

describe('Social recommendations', () => {
  it('keeps X behind the chapter of the discussion and links to the localized thread', () => {
    visit('/fr/characters/hisoka')
    expect(characterPicks('hisoka', 419).map((p) => p.network)).toEqual(['YouTube Shorts'])
    const items = characterPicks('hisoka', 420)
    const html = render(SocialPicks, { props: { items } }).body
    expect(html).toContain('/fr/theories/bw-128-')
    expect(html).toContain('?chapter=420#discussion-x')
    expect(html).toContain('Hisoka sera-t-il le dernier adversaire')
    expect(new Set(items.map((item) => item.href)).size).toBe(2)
  })
  it('uses the stricter character query cap for both cinema and recommendations', () => {
    visit('/characters/morena-prudo?chapter=409')
    const social = { items: characterPicks('morena-prudo', 409), limit: 409 }
    const html = render(Recommendations, { props: { character: 'morena-prudo', social } }).body
    expect(html).not.toContain('morenas-game')
    expect(html).not.toContain('alw6-R3T9eI')
    expect(characterPicks('morena-prudo', 410)[0].href).toContain('alw6-R3T9eI')
  })
  it('only serves undated recommendations in uncapped mode', () => {
    expect(characterPicks('kurapika', null)[0].href).toContain('HlVzdMmW8C4')
    expect(characterPicks('kurapika', 370)).toEqual([])
    expect(characterPicks('theta', null)[0].href).toContain('y6jb6CNefXI')
    expect(characterPicks('unknown', null)).toEqual([])
  })
  it('only suggests unanchored companions to uncapped readers', () => {
    const chapter = { number: 385, scenes: [] }
    expect(chapterPicks(chapter, null)[0].en).toContain('Zetsu')
    expect(chapterPicks(chapter, 385)).toEqual([])
    expect(characterPicks('prince-woble', null)[0].href).toContain('THXXwBAjqGE')
    expect(characterPicks('prince-woble', 385)).toEqual([])
  })
  it('prefers completed scenes and never recommends later chapters', () => {
    const scenes = [{ people: [{ id: 'morena-prudo' }] }]
    expect(chapterPicks({ number: 407, scenes }, null)).toEqual([])
    expect(chapterPicks({ number: 410, scenes }, 409)).toEqual([])
    expect(chapterPicks({ number: 410, scenes }, null).map((i) => i.network)).toEqual([
      'YouTube',
      'YouTube Shorts',
    ])
    expect(chapterPicks({ number: 383, scenes }, null)[0].href).toContain('EvmSwB4jImA')
    expect(chapterPicks({ number: 420, scenes }, null)[0].network).toBe('X')
    expect(chapterPicks({ number: 411, scenes }, null)[0].href).toContain('alw6-R3T9eI')
  })
  it('keeps the dedicated TikTok page for uncapped matches and prefers island clips in island duels', () => {
    visit('/fr/fighting')
    const items = fightPicks(['bill', 'kurapika'], null, false)
    const html = render(SocialPicks, { props: { items, afterMatch: true } }).body
    expect(html).toContain('href="/fr/tiktok"')
    expect(html).toContain('target="_blank"')
    expect(html).not.toContain('tiktok.com')
    expect(fightPicks(['bill', 'kurapika'], 380, false)).toEqual([])
    expect(fightPicks(['hisoka'], null, true)[0].href).toContain('khOpK6429B0')
  })
  it('leaves round breaks alone and resolves the actual Chrollo fighter id at match end', () => {
    visit('/fighting')
    const state = {
      player: { id: 'chrollo' },
      opponent: { id: 'hisoka' },
      environment: { stageId: 'heavens-arena' },
      roundsWon: { player: 1, opponent: 0 },
      phase: 'finished',
      winner: 'player',
      matchWinner: null,
    } as FightState
    const props = {
      state,
      language: 'en' as const,
      onRematch: vi.fn(),
      onChoose: vi.fn(),
      onContinue: vi.fn(),
      onQuit: vi.fn(),
    }
    expect(render(FightResults, { props }).body).not.toContain('youtube.com/shorts')
    expect(render(FightResults, { props }).body).not.toContain('Share result')
    state.matchWinner = 'player'
    const html = render(FightResults, { props }).body
    expect(html).toContain('x__jjaJnpuI')
    expect(html).toContain('Play again')
    expect(html).toContain('Share result')
    expect(html).toContain('1–0')
    expect(html).toContain('https://exploreblackwhale.com/fighting')
    expect(html.indexOf('Play again')).toBeLessThan(html.indexOf('x__jjaJnpuI'))
  })
})
