import { FILMS } from '$lib/cinema/catalog'
import type { ParamMatcher } from '@sveltejs/kit'

export const match: ParamMatcher = (slug) => FILMS.some((film) => film.slug === slug)
