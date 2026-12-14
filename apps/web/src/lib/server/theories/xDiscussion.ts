import { xProfile } from '../../seo/social'

type Post = {
  handle: string
  status: string
  published: string
  summary: { en: string; fr: string }
}

// Editorial paraphrases of the thread linked to Nrick21's video dlkH01kB15Y.
// Keep reactions out of the evidence, creator credits and prediction scores.
const threads: Record<string, { chapter: number; source: string; posts: Post[] }> = {
  'bw-128': {
    chapter: 420,
    source: 'https://www.youtube.com/watch?v=dlkH01kB15Y',
    posts: [
      {
        handle: '@nrick21',
        status: '2096980583201051064',
        published: '2026-09-07',
        summary: {
          fr: 'Pour Nrick21, Hisoka serait le dernier adversaire du voyage et même du manga, à condition que cet arc clôture la série.',
          en: 'Nrick21 sees Hisoka as the final opponent of the voyage and, if this arc ends the series, of the manga itself.',
        },
      },
      {
        handle: '@narrationetcafe',
        status: '2096986610445267440',
        published: '2026-09-07',
        summary: {
          fr: 'Hisoka peut tour à tour aider ou trahir. Pour ce lecteur, il joue surtout le rôle d’adversaire face à la Brigade.',
          en: 'Hisoka can switch between helping and betraying others. This reader sees him as an antagonist mainly from the Troupe’s perspective.',
        },
      },
      {
        handle: xProfile.handle,
        status: '2097001727803203793',
        published: '2026-09-07',
        summary: {
          fr: 'Toucktor aimerait voir les intrigues du voyage converger vers Beyond et réserver à Hisoka le rôle de dernier adversaire après la traversée.',
          en: 'Toucktor would like the voyage’s storylines to converge on Beyond, saving Hisoka’s role as the final opponent for after the crossing.',
        },
      },
    ],
  },
}

export function discussionFor(id: string, chapter: number, source: string) {
  const thread = threads[id]
  if (!thread || thread.source !== source || chapter < thread.chapter) return []
  return thread.posts.map(({ status, ...post }) => ({
    ...post,
    url: 'https://x.com/' + post.handle.slice(1) + '/status/' + status,
  }))
}
