import { channels as internationalChannels } from '../theories/internationalVideos'
import type { Revision } from '../theories/registry'

type Source = Revision['sources'][number]
type Account = {
  network: string
  url: string
  alias?: string
  origin: 'publication' | 'channel' | 'declared' | 'index'
}

function channel(handle: string): Account[] {
  return [
    {
      network: 'YouTube',
      url: 'https://www.youtube.com/' + handle,
      alias: handle,
      origin: 'channel',
    },
  ]
}

// Editorial references only. Account ownership is checked separately by the claims workflow.
const channels = new Map<string, Account[]>([
  ['manganimist', channel('@ManganimistYT')],
  ['boutanimes', channel('@boutanimes')],
  ['BlackWhale01', channel('@BlackWhale01x')],
  ['Nrick21', channel('@nrick21')],
  ['Gouste', channel('@goustee')],
  ['Yollix', channel('@yollix4')],
  ['The Hunter Society', channel('@TheHunterSociety')],
  ['SuccWarCentral', channel('@SuccWarCentral')],
  ['NewWorldReview', channel('@NewWorldReview')],
  [
    'Canal MangaQ',
    [
      {
        network: 'YouTube',
        url: 'https://www.youtube.com/channel/UCAjbAPiBK_LIHoh1OlrXrPg',
        alias: '@CanalMangaQ',
        origin: 'channel',
      },
    ],
  ],
  [
    'HUNTER HUNTER Institute',
    [
      {
        network: 'YouTube',
        url: 'https://www.youtube.com/channel/UCJz7jbXZU7uzQhMds-FuHXw',
        alias: '@HunterHunterInstitute',
        origin: 'channel',
      },
    ],
  ],
  [
    'Komorebi',
    [
      {
        network: 'YouTube',
        url: 'https://www.youtube.com/channel/UCZvH9k1ZdkRT7M7b5ZJkFEg',
        alias: '@Komorebi-s2i',
        origin: 'channel',
      },
    ],
  ],
  // https://www.youtube.com/watch?v=zzREh_TUuGU
  [
    'Hunter 404',
    [
      {
        network: 'YouTube',
        url: 'https://www.youtube.com/@hunter-404',
        alias: '@hunter-404',
        origin: 'channel',
      },
      {
        network: 'Twitch',
        url: 'https://www.twitch.tv/hunter404x',
        alias: '@hunter404x',
        origin: 'declared',
      },
      { network: 'X', url: 'https://x.com/404_hunter', alias: '@404_hunter', origin: 'declared' },
      {
        network: 'Instagram',
        url: 'https://www.instagram.com/hunter4o4x/',
        alias: '@hunter4o4x',
        origin: 'declared',
      },
    ],
  ],
  // https://www.youtube.com/watch?v=Ryk5SQznT1E
  [
    'OneEyedKing',
    [
      {
        network: 'YouTube',
        url: 'https://www.youtube.com/@oneeyedking',
        alias: '@oneeyedking',
        origin: 'channel',
      },
      { network: 'X', url: 'https://x.com/onxeyedkxng', alias: '@onxeyedkxng', origin: 'declared' },
      {
        network: 'Instagram',
        url: 'https://www.instagram.com/onveyedkvng/',
        alias: '@onveyedkvng',
        origin: 'declared',
      },
    ],
  ],
  // Matched by video listings at https://zolotube.com/channel?id=<channel ID>.
  [
    'RVANIME',
    [
      {
        network: 'YouTube',
        url: 'https://www.youtube.com/channel/UC2SuFCmR5UjVzAKlI309ZwA',
        origin: 'index',
      },
    ],
  ],
  [
    'GenkaiNoAnime',
    [
      {
        network: 'YouTube',
        url: 'https://www.youtube.com/channel/UCm6oCKZIiq5A0kMm8vNGOsg',
        origin: 'index',
      },
    ],
  ],
])

// Byline links in https://forums.mangas-fr.com/topic/58650-hunter-x-hunter-chapitre-410/
const forum = new Map([
  ['Zenobi', '1328-zenobi'],
  ['Curarpikt', '20216-curarpikt'],
  ['bretzeloid', '34941-bretzeloid'],
])

function redditAccounts(author: string, url: string): Account[] {
  const network = 'Reddit'
  if (author === '[deleted]') return [{ network, url, origin: 'publication' }]
  if (!/^[a-zA-Z0-9_-]{1,20}$/.test(author)) return []
  return [
    {
      network,
      url: 'https://www.reddit.com/user/' + author + '/',
      alias: 'u/' + author,
      origin: 'publication',
    },
  ]
}

export function accountsFor({ author, platform: network, url }: Source): Account[] {
  if (network === 'Reddit') return redditAccounts(author, url)
  if (network === 'YouTube') return youtubeAccounts(author)
  if (network === 'note') {
    const handle = /^https:\/\/note\.com\/([\w-]+)\/n\/n[a-f0-9]{12}$/.exec(url)?.[1]
    if (handle)
      return [
        { network, url: 'https://note.com/' + handle, alias: '@' + handle, origin: 'publication' },
      ]
  }
  if (network === 'Forums Mangas France') {
    const slug = forum.get(author)
    if (slug)
      return [
        {
          network,
          url: 'https://forums.mangas-fr.com/profile/' + slug + '/',
          origin: 'publication',
        },
      ]
  }
  return []
}

function youtubeAccounts(author: string): Account[] {
  const channel = internationalChannels.get(author)
  if (!channel) return channels.get(author) ?? []
  return [
    {
      network: 'YouTube',
      url: 'https://www.youtube.com/channel/' + channel.channelId,
      origin: 'channel',
    },
  ]
}
