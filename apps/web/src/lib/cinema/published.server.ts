import { localizeChapters } from './chapters'
import { durationSeconds, videoChapters, type YouTubeRelease, type YouTubeVideo } from './youtube'

export const PUBLISHED_CHANNEL = 'UCnQaww1fqvb-afusFSJrqSA'

// Public channel counts, 29 December 2026. The Data API supplies fresh counts when configured.
const channelViews: Record<string, number> = {
  TjeQdVNb1PU: 9,
  J3uJzlfm5Vg: 11,
  G6I92zX8LJw: 12,
  FDvpw5a1MdY: 281,
  _cMPrlMQxxU: 45,
  'r1-ta-Wqwwc': 5,
  XxYwrG0m4n0: 13,
  '6Eh68BlhxU8': 37,
  TZSFFhRlmN4: 7,
  '3OBKuwP1FH0': 115,
  hJgHKQwRj0k: 10,
  v5bAGLACxOg: 40,
  '0bndnGuXrjY': 84,
  fqjOb2QWu1g: 123,
  '8cs1ahyOcVA': 28,
  uzu1ua9Agmo: 199,
  Hfsel45hJK4: 49,
  THXXwBAjqGE: 4,
  EvmSwB4jImA: 5,
  '5F63ye_MoRQ': 3,
  HJKMJMdnCLU: 19,
  n97vOYdn2Ls: 9,
  nAuxl9m0T6g: 17,
  QZ8k4ui6OdI: 5,
  CTqgtcJ87fM: 7,
  dVpN8XD8BV8: 8,
  dTbjaDNUk4U: 17,
  HlVzdMmW8C4: 4,
  c6w9Rp0zfFY: 14,
  fcxRJL6N548: 45,
  qHpNMubbiwc: 17,
  lVtLW4K5v2o: 15,
}

type PublishedVideo = Omit<YouTubeVideo, 'chapters'> & { timestamps?: string }

function publishedVideo({ timestamps = '', ...video }: PublishedVideo): YouTubeVideo {
  const chapters = videoChapters(timestamps, durationSeconds(video.duration))
  return { ...video, views: channelViews[video.id], chapters: localizeChapters(video.id, chapters) }
}

// Public playback and channel ownership verified on the YouTube watch pages.
export const PUBLISHED_RELEASES: Record<string, YouTubeRelease> = {
  lukso: {
    film: publishedVideo({
      id: 'FDvpw5a1MdY',
      publishedAt: '2026-12-21T02:37:33-08:00',
      thumbnail: 'https://i.ytimg.com/vi/FDvpw5a1MdY/maxresdefault.jpg',
      duration: 'PT51M31S',
    }),
    trailer: publishedVideo({
      id: 'J3uJzlfm5Vg',
      publishedAt: '2026-12-21T05:33:12-08:00',
      thumbnail: 'https://i.ytimg.com/vi/J3uJzlfm5Vg/maxresdefault.jpg',
      duration: 'PT1M35S',
    }),
  },
  'silent-majority-theories': {
    film: publishedVideo({
      id: 'TjeQdVNb1PU',
      publishedAt: '2026-12-22T21:00:09-08:00',
      thumbnail: 'https://i.ytimg.com/vi/TjeQdVNb1PU/maxresdefault.jpg',
      duration: 'PT21M44S',
      timestamps: [
        '00:00 Eleven seconds',
        '01:00 Departure day',
        '02:10 The first lesson',
        '03:18 BW-001 | One word too soon',
        '04:35 BW-009 | A face in the drawing',
        '05:24 BW-005 | The circle test',
        '06:49 BW-002 | Through the doll’s eyes',
        '07:57 BW-006 | Who gives the order?',
        '09:08 BW-007 | A familiar voice',
        '10:09 BW-008 | The shot',
        '11:00 OneEyedKing | Is Kurapika a suspect?',
        '12:16 The second door',
        '12:57 BW-003 | Was the class the target?',
        '13:23 BW-076 | Who did we overlook?',
        '14:34 BW-138 | Can four maids share one ability?',
        '15:56 BW-077 | A sincere answer?',
        '16:26 BW-078 | What happened in the corridor?',
        '16:45 BW-004 | Who benefits?',
        '17:39 Where the theories disagree',
        '18:27 BW-127 | A prediction for the next lesson',
        '18:48 Who chose whom?',
        '20:19 Your verdict',
        '20:56 Explore Black Whale',
        '21:12 Sources and credits',
      ].join('\n'),
    }),
  },
  'lukso-promise': {
    trailer: publishedVideo({
      id: 'G6I92zX8LJw',
      publishedAt: '2026-12-21T02:40:12-08:00',
      thumbnail: 'https://i.ytimg.com/vi/G6I92zX8LJw/maxresdefault.jpg',
      duration: 'PT1M27S',
    }),
  },
  'day-one': {
    film: publishedVideo({
      id: '_cMPrlMQxxU',
      publishedAt: '2026-12-19T05:36:49-08:00',
      thumbnail: 'https://i.ytimg.com/vi/_cMPrlMQxxU/maxresdefault.jpg',
      duration: 'PT4M23S',
    }),
  },
  'day-one-kurapika': {
    film: publishedVideo({
      id: 'r1-ta-Wqwwc',
      publishedAt: '2026-12-18T14:57:29-08:00',
      thumbnail: 'https://i.ytimg.com/vi/r1-ta-Wqwwc/maxresdefault.jpg',
      duration: 'PT4M23S',
      timestamps: [
        '00:00 Departure',
        '00:36 The murders',
        '01:27 Benjamin',
        '02:32 Four o’clock',
        '03:29 Little Eye',
        '03:44 Nightfall',
      ].join('\n'),
    }),
  },
  'kaiser-melody': {
    film: publishedVideo({
      id: 'XxYwrG0m4n0',
      publishedAt: '2026-12-18T01:22:59-08:00',
      thumbnail: 'https://i.ytimg.com/vi/XxYwrG0m4n0/maxresdefault.jpg',
      duration: 'PT1M30S',
    }),
  },
  'hisoka-vs-chrollo': {
    film: publishedVideo({
      id: 'uzu1ua9Agmo',
      publishedAt: '2026-11-30T14:31:04-08:00',
      thumbnail: 'https://i.ytimg.com/vi_webp/uzu1ua9Agmo/maxresdefault.webp?v=6b0df915',
      duration: 'PT24M',
      language: 'en',
      timestamps: [
        '0:00 Chapter 351 · Fight to the Death',
        '2:45 Chapter 352 · Order Stamp',
        '6:12 Chapter 353 · Cold-Blooded',
        '9:06 Chapter 354 · Head',
        '11:45 Chapter 355 · Detonation',
        '14:24 Chapter 356 · Three Exits',
      ].join('\n'),
    }),
    trailer: publishedVideo({
      id: '8cs1ahyOcVA',
      publishedAt: '2026-12-01T13:01:22-08:00',
      thumbnail: 'https://i.ytimg.com/vi_webp/8cs1ahyOcVA/maxresdefault.webp?v=6b0f3535',
      duration: 'PT1M40S',
      language: 'en',
    }),
  },
  'morenas-game': {
    film: publishedVideo({
      id: 'Hfsel45hJK4',
      publishedAt: '2026-11-29T04:24:34-08:00',
      thumbnail: 'https://i.ytimg.com/vi/Hfsel45hJK4/maxresdefault.jpg?v=6b0c17db',
      duration: 'PT26M14S',
      language: 'en',
      timestamps: [
        '0:00 The Procession',
        '2:16 After the X',
        '4:16 The Carnival',
        '6:16 Morena’s Story',
        '8:31 The Specialists',
        '10:28 A Promise',
        '12:28 The Announcement',
        '14:28 The Price of the X',
        '16:31 The Discard',
        '18:30 Between Decks',
        '20:30 The Countdown',
        '22:30 The Last Card',
        '24:23 After the Game',
      ].join('\n'),
    }),
    transcript: 'niveau-zero-en',
  },
  'melodys-concert': {
    film: publishedVideo({
      id: 'EvmSwB4jImA',
      publishedAt: '2026-11-24T04:14:00-08:00',
      thumbnail: 'https://i.ytimg.com/vi/EvmSwB4jImA/maxresdefault.jpg?v=6b057f1f',
      duration: 'PT3M12S',
    }),
  },
  'meteor-city': {
    film: publishedVideo({
      id: '3OBKuwP1FH0',
      publishedAt: '2026-12-06T09:00:08-08:00',
      thumbnail: 'https://i.ytimg.com/vi/3OBKuwP1FH0/maxresdefault.jpg',
      duration: 'PT27M17S',
    }),
    trailer: publishedVideo({
      id: 'hJgHKQwRj0k',
      publishedAt: '2026-12-05T01:08:05-08:00',
      thumbnail: 'https://i.ytimg.com/vi/hJgHKQwRj0k/maxresdefault.jpg',
      duration: 'PT1M1S',
    }),
  },
  'power-cleaners': {
    film: publishedVideo({
      id: 'v5bAGLACxOg',
      publishedAt: '2026-12-04T06:11:53-08:00',
      thumbnail: 'https://i.ytimg.com/vi/v5bAGLACxOg/maxresdefault.jpg',
      duration: 'PT1M6S',
    }),
  },
  'black-whale-opening': {
    film: publishedVideo({
      id: '0bndnGuXrjY',
      publishedAt: '2026-12-03T02:07:00-08:00',
      thumbnail: 'https://i.ytimg.com/vi/0bndnGuXrjY/maxresdefault.jpg',
      duration: 'PT2M',
    }),
  },
  'the-crossing': {
    film: publishedVideo({
      id: 'fqjOb2QWu1g',
      publishedAt: '2026-12-02T05:26:10-08:00',
      thumbnail: 'https://i.ytimg.com/vi/fqjOb2QWu1g/maxresdefault.jpg',
      duration: 'PT20M28S',
      timestamps:
        '00:00 Leaving the harbor\n06:41 Open sea and nightfall\n13:22 Arrival and the horizon',
    }),
  },
  'greed-island': {
    film: publishedVideo({
      id: '6Eh68BlhxU8',
      publishedAt: '2026-12-11T03:31:35-08:00',
      thumbnail: 'https://i.ytimg.com/vi/6Eh68BlhxU8/maxresdefault.jpg',
      duration: 'PT1M12S',
    }),
  },
  'laplace-devil': {
    film: publishedVideo({
      id: 'TZSFFhRlmN4',
      publishedAt: '2026-12-08T01:25:52-08:00',
      thumbnail: 'https://i.ytimg.com/vi/TZSFFhRlmN4/maxresdefault.jpg',
      duration: 'PT25S',
    }),
  },
  'kakin-princes': {
    film: publishedVideo({
      id: 'THXXwBAjqGE',
      publishedAt: '2026-11-27T11:00:06-08:00',
      thumbnail: 'https://i.ytimg.com/vi/THXXwBAjqGE/maxresdefault.jpg',
      duration: 'PT59S',
    }),
  },
  'hisoka-chrollo-2d': {
    film: publishedVideo({
      id: '5F63ye_MoRQ',
      publishedAt: '2026-11-21T23:52:59-08:00',
      thumbnail: 'https://i.ytimg.com/vi/5F63ye_MoRQ/maxresdefault.jpg',
      duration: 'PT1M16S',
    }),
  },
  'nightmare-feast': {
    film: publishedVideo({
      id: 'HJKMJMdnCLU',
      publishedAt: '2026-11-17T23:00:05-08:00',
      thumbnail: 'https://i.ytimg.com/vi/HJKMJMdnCLU/maxresdefault.jpg',
      duration: 'PT10S',
    }),
  },
  franklin: {
    film: publishedVideo({
      id: 'n97vOYdn2Ls',
      publishedAt: '2026-11-17T00:12:15-08:00',
      thumbnail: 'https://i.ytimg.com/vi/n97vOYdn2Ls/maxresdefault.jpg',
      duration: 'PT10S',
    }),
  },
  'hisoka-chrollo-short': {
    film: publishedVideo({
      id: 'nAuxl9m0T6g',
      publishedAt: '2026-11-16T10:25:46-08:00',
      thumbnail: 'https://i.ytimg.com/vi/nAuxl9m0T6g/maxresdefault.jpg',
      duration: 'PT37S',
    }),
  },
  'morena-and-me': {
    film: publishedVideo({
      id: 'QZ8k4ui6OdI',
      publishedAt: '2026-08-16T06:32:11-07:00',
      thumbnail: 'https://i.ytimg.com/vi/QZ8k4ui6OdI/maxresdefault.jpg',
      duration: 'PT37S',
    }),
  },
  'chrollo-teleportation': {
    film: publishedVideo({
      id: 'CTqgtcJ87fM',
      publishedAt: '2026-08-05T04:00:06-07:00',
      thumbnail: 'https://i.ytimg.com/vi/CTqgtcJ87fM/maxresdefault.jpg',
      duration: 'PT51S',
    }),
  },
  'morena-lovely-ghostwriter': {
    film: publishedVideo({
      id: 'dVpN8XD8BV8',
      publishedAt: '2026-08-05T01:00:05-07:00',
      thumbnail: 'https://i.ytimg.com/vi/dVpN8XD8BV8/maxresdefault.jpg',
      duration: 'PT29S',
    }),
  },
  'bungee-gum': {
    film: publishedVideo({
      id: 'dTbjaDNUk4U',
      publishedAt: '2026-08-04T06:00:06-07:00',
      thumbnail: 'https://i.ytimg.com/vi/dTbjaDNUk4U/maxresdefault.jpg',
      duration: 'PT41S',
    }),
  },
  'dowsing-chain': {
    film: publishedVideo({
      id: 'HlVzdMmW8C4',
      publishedAt: '2026-08-04T04:00:06-07:00',
      thumbnail: 'https://i.ytimg.com/vi/HlVzdMmW8C4/maxresdefault.jpg',
      duration: 'PT46S',
    }),
  },
  zetsu: {
    film: publishedVideo({
      id: 'c6w9Rp0zfFY',
      publishedAt: '2026-08-04T01:00:06-07:00',
      thumbnail: 'https://i.ytimg.com/vi/c6w9Rp0zfFY/maxresdefault.jpg',
      duration: 'PT36S',
    }),
  },
  'indoor-fish': {
    film: publishedVideo({
      id: 'fcxRJL6N548',
      publishedAt: '2026-08-03T08:02:30-07:00',
      thumbnail: 'https://i.ytimg.com/vi/fcxRJL6N548/maxresdefault.jpg',
      duration: 'PT16S',
    }),
  },
  'nen-basics': {
    film: publishedVideo({
      id: 'qHpNMubbiwc',
      publishedAt: '2026-08-02T21:03:43-07:00',
      thumbnail: 'https://i.ytimg.com/vi/qHpNMubbiwc/maxresdefault.jpg',
      duration: 'PT1M8S',
    }),
  },
  'live-reconstruction': {
    film: publishedVideo({
      id: 'lVtLW4K5v2o',
      publishedAt: '2026-08-02T13:47:08-07:00',
      thumbnail: 'https://i.ytimg.com/vi/lVtLW4K5v2o/maxresdefault.jpg',
      duration: 'PT3M8S',
    }),
  },
}
