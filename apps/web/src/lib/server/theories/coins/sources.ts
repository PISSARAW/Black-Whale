import type { Revision } from '../registry'

type Source = Revision['sources'][number]
function thread(post: string, originalTitle: string, date: string) {
  return (author: string, comment = '', published = date): Source => ({
    author,
    published,
    platform: 'Reddit',
    originalTitle,
    url:
      'https://www.reddit.com/r/HunterXHunter/comments/' +
      post +
      '/' +
      (comment ? 'comment/' + comment + '/' : ''),
  })
}
function video(id: string, published: string, originalTitle: string): Source {
  return {
    author: 'manganimist',
    originalTitle,
    published,
    platform: 'YouTube',
    credit: {
      fr: 'Transcription via les sous-titres YouTube',
      en: 'Transcript via YouTube captions',
    },
    url: 'https://www.youtube.com/watch?v=' + id,
  }
}
const karma = thread('1g235zg', 'My thought on Zhang Lei GSB.', '2024-10-12')
const ability = thread('1lqo49k', 'Zhang lei’s ability', '2025-07-03')
const melody = thread('13zvlad', 'Melody and Zhang Lei coin?', '2023-06-04')
const bank = thread('1g7pwnq', 'Zhangcoin theory', '2024-10-20')
const beast = thread('1cotabl', 'Zhang Lei’s Nen Beast?', '2024-05-10')
const coins = thread('zwo2fn', 'The Coins', '2022-12-28')
const prince = thread('1g2m4zu', '3rd Prince ability?', '2024-10-13')
const crypto = thread('1g38klq', 'What does Zhang Lei’s Nen Crypto do?', '2024-10-14')
const early = video(
  'JUgRU99u0m0',
  '2024-10-23',
  'Let’s Talk About Zhang Lei’s Nen Beast | Hunter x Hunter 403',
)
const hundred = karma('AgostoAzul', 'lrlfk5e', '2024-10-12')
const army = crypto('timisanaLugoj', 'lru3qr4')
export const sources = {
  karma: [karma('Oeurthe'), karma('RolandKJones', 'lro5p7g', '2024-10-13'), early],
  guard: [
    thread(
      '1uzhvwv',
      'What was the deal with Benjamin’s Officer at the bottom?',
      '2026-07-18',
    )('Choclon', 'oy7lor9'),
  ],
  cure: [
    melody('GoddessOfDarkness'),
    coins('GoddessOfDarkness', 'j1wc3t4', '2022-12-27'),
    thread(
      '10342ij',
      'Nen Exorcists in the Black Whale',
      '2023-01-04',
    )('GoddessOfDarkness', 'j2woc57'),
  ],
  faces: [ability('AgostoAzul', 'n15r4hm'), early],
  danger: [ability('Tserriednich19')],
  growth: [
    thread(
      '1pnvkw0',
      'Could Bill be able to use his Erigeron to activate Zhang Lei coins earlier?',
      '2025-12-16',
    )('Der_Kok'),
  ],
  judas: [early],
  random: [early, bank('[deleted]', 'lssldbv')],
  bank: [bank('[deleted]')],
  market: [beast('Neckbeardneet', 'l3gby2h')],
  wish: [early],
  tiers: [
    video('lm9E2OGvvjQ', '2025-01-09', 'Third Prince Zhang Lei: All Abilities Explained | HxH'),
  ],
  hundred: [hundred],
  guardian: [hundred],
  rescue: [coins('Hoozuki_Suigetsu', 'j1zla1c')],
  drain: [melody('[deleted]', 'jmvc506')],
  luck: [coins('[deleted]', 'j1y9foz')],
  network: [coins('SoupOfHellebore', 'j1vt778', '2022-12-27')],
  contagion: [beast('DisneyPandora', 'l3h6nkx')],
  legacy: [coins('Hearing_Thin', 'j1xsnoj')],
  flip: [bank('NoParistonDont', 'lssoz0l')],
  spending: [prince('SquareRootOf8', 'lrtwyfl', '2024-10-14')],
  pact: [prince('NaifAlotaibi')],
  count: [army],
  army: [
    {
      ...video(
        'Zr_8SDe4Q9E',
        '2025-11-11',
        'The BEST Arc in Shonen? Hunter x Hunter’s Succession War Explained (Part 1)',
      ),
      author: 'boutanimes',
    },
    army,
  ],
}
