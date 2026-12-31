import { getPrisma } from '$lib/server/db'
import { fail, redirect } from '@sveltejs/kit'
import type { PageServerLoad, Actions } from './$types'
import { parseEventForm } from './eventForm'
import { createEvent, missingReference } from './events.server'

export const load: PageServerLoad = async () => {
  const prisma = await getPrisma()
  const chapters = await prisma.chapter.findMany({ orderBy: { number: 'asc' } })
  const characters = await prisma.character.findMany({ orderBy: { canonicalName: 'asc' } })
  const locations = await prisma.location.findMany({ orderBy: { name: 'asc' } })
  const events = await prisma.narrativeEvent.findMany({
    include: { chapter: true },
    orderBy: [{ ordinal: 'asc' }, { chapter: { number: 'asc' } }, { sequence: 'asc' }],
  })

  return { chapters, characters, locations, events }
}

export const actions: Actions = {
  default: async ({ request }) => {
    const data = await request.formData()
    const prisma = await getPrisma()

    const form = parseEventForm(data)
    if ('error' in form) return fail(400, { error: form.error })

    // Validate foreign keys before opening the transaction so typos return a 400.
    const referenceError = await missingReference(prisma, form)
    if (referenceError) return fail(400, { error: referenceError })
    try {
      await prisma.$transaction((tx) => createEvent(tx, form))
    } catch (err) {
      console.error('Error creating event:', err)
      return fail(500, { error: 'Internal server error while creating event' })
    }

    redirect(303, '/events')
  },
}
