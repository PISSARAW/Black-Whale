import { localizeChapters } from './chapters'
import { durationSeconds, videoChapters, type YouTubeRelease, type YouTubeVideo } from './youtube'

export const PUBLISHED_CHANNEL = 'UCnQaww1fqvb-afusFSJrqSA'

type PublishedVideo = Omit<YouTubeVideo, 'chapters'> & { timestamps?: string }

function publishedVideo({ timestamps = '', ...video }: PublishedVideo): YouTubeVideo {
  const chapters = videoChapters(timestamps, durationSeconds(video.duration))
  return { ...video, chapters: localizeChapters(video.id, chapters) }
}

// Public playback and channel ownership verified on the YouTube watch pages.
export const PUBLISHED_RELEASES: Record<string, YouTubeRelease> = {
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
