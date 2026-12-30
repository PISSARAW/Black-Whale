import { tiktok } from '$lib/seo/social'
import type { LayoutData } from '../$types'

// Public posts from the @aetelion creator embed, checked with TikTok oEmbed on 2026-12-30.
// Keep the original cover images locally. CDN URLs expire and send requests before opt-in.
// The pinned opening follows the newer posts here. The live profile owns its own order.
const posts = [
  ['7724631381329939745', 'La résolution de Halkenburg', 'Halkenburg’s resolve'],
  ['7724136900004433191', 'Explore le monde de Hunter Earth', 'Explore the world of Hunter Earth'],
  ['7723891152918777121', 'Halkenburg, le prix de la paix', 'Halkenburg, the price of peace'],
  ['7723271176109231393', 'Hisoka et les règles du Nen', 'Hisoka and the rules of Nen'],
  ['7722920247044410657', 'La promesse faite à Pairo', 'The promise to Pairo'],
  ['7722359765539573025', 'Qui contrôle Silent Majority ?', 'Who controls Silent Majority?'],
  [
    '7721870521796791585',
    'Chrollo et Kurapika, deux destins',
    'Chrollo and Kurapika, parallel lives',
  ],
  ['7721832473834917153', 'Les trois âges de Kurapika', 'Three ages of Kurapika'],
  ['7721770261229423905', 'Lukso, avant les yeux écarlates', 'Lukso, before the Scarlet Eyes'],
  ['7721707297675676967', 'L’enfance de Kurapika', 'Kurapika’s childhood'],
  ['7715011009374702881', 'Le générique de la guerre de succession', 'Succession War opening'],
] as const

export function profileVideos({ limit, chapters }: LayoutData['spoilerFilter']) {
  if (limit !== null && limit < (chapters?.last ?? Infinity)) return null
  return posts.map(([id, fr, en]) => ({
    id,
    fr,
    en,
    poster: '/cinema-media/tiktok/' + id + '.webp',
    // Keep both eyes in the portrait crop of the landscape cover.
    focus: id === '7724631381329939745' ? '36% center' : 'center',
    url: tiktok.url + '/video/' + id,
  }))
}

export type TikTokVideo = NonNullable<ReturnType<typeof profileVideos>>[number]
