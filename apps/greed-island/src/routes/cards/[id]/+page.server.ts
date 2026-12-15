import { error } from '@sveltejs/kit'
import { recordFor } from '$lib/discovery/catalogue.server'
import type { PageServerLoad } from './$types'
export const load: PageServerLoad = ({ params }) =>
  recordFor(params.id) ?? error(404, 'Carte introuvable')
