export const contactDuration = 3 * 60 * 1000

export const contactTopics = {
  masadora: {
    question: 'Où est la boutique de sorts à Masadora ?',
    reply:
      'Passe la porte de la ville et suis la rue jusqu’au bout. Tu verras la boutique en face.',
  },
  contests: {
    question: 'Quand ont lieu les concours à Antokiba ?',
    reply: 'Le 15 de chaque mois. Le panneau de la ville indique l’épreuve et la carte à gagner.',
  },
} as const

export type ContactTopic = keyof typeof contactTopics
export type ContactAction = 'connect' | 'hangUp' | ContactTopic
export type ContactSession = {
  startedAt: number
  topics: ContactTopic[]
  ended: boolean
}

export const allContactTopics = Object.keys(contactTopics) as ContactTopic[]

export function contactIsLive(session: ContactSession, now = Date.now()) {
  return !session.ended && now < session.startedAt + contactDuration
}

export function advanceContact(session: ContactSession | null, action: ContactAction) {
  if (action === 'connect') {
    return session ?? { startedAt: Date.now(), topics: [], ended: false }
  }
  if (!session || !contactIsLive(session)) return session
  if (action === 'hangUp') return { ...session, ended: true }
  if (session.topics.includes(action)) return session
  return { ...session, topics: [...session.topics, action] }
}

export function restoreContact(value: unknown): ContactSession | null {
  if (!value || typeof value !== 'object') return null

  const { startedAt, topics, ended } = value as Partial<ContactSession>
  if (typeof startedAt !== 'number' || !Number.isSafeInteger(startedAt) || startedAt <= 0) {
    return null
  }
  const knownTopics = Array.isArray(topics)
    ? topics.filter((topic) => allContactTopics.includes(topic))
    : []
  return { startedAt, topics: [...new Set(knownTopics)], ended: ended === true }
}
