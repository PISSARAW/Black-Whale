import { durationSeconds, videoChapters, type YouTubeRelease, type YouTubeVideo } from './youtube'

export const PUBLISHED_CHANNEL = 'UCnQaww1fqvb-afusFSJrqSA'

type PublishedVideo = Omit<YouTubeVideo, 'chapters'> & { timestamps?: string }

function publishedVideo({ timestamps = '', ...video }: PublishedVideo): YouTubeVideo {
  const chapters = videoChapters(timestamps, durationSeconds(video.duration))
  return { ...video, chapters: { en: chapters, fr: chapters } }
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
}
