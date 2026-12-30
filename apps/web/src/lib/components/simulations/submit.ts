import { applyAction } from '$app/forms'
import type { ActionResult } from '@sveltejs/kit'

// A rejection in the global POST hook can arrive before the route action runs.
// Keep the scene, timeline and unsent form intact when the budget resets.
export async function finishSubmission(
  result: ActionResult,
  update: (options: { reset: boolean }) => Promise<void>,
) {
  if (result.type && result.type !== 'error') return update({ reset: false })
  const raw = result as { status?: number; message?: string; error?: { message?: string } }
  const message = raw.message ?? raw.error?.message ?? ''
  const limited = raw.status === 429 || message.startsWith('Too many requests')
  await applyAction({
    type: 'failure',
    status: limited ? 429 : 503,
    data: {
      message: limited
        ? 'Too many requests. Try again in a minute.'
        : 'Unable to save. Please try again.',
    },
  })
}
