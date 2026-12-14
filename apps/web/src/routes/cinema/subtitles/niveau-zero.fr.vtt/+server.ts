import { subtitleResponse } from '$lib/cinema/download.server'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = ({ cookies }) => subtitleResponse(cookies, 'fr')
