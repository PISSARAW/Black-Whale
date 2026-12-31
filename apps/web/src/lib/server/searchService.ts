import { env } from '$env/dynamic/private'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { createSearchInterpreter } from '$lib/server/siteSearchIntent'
import { createSiteSearch } from '$lib/server/siteSearch'
import { askOllama, ollamaConfig } from '@black-whale/archive/server/ollama'
const config = ollamaConfig(env)
const interpret = createSearchInterpreter(config ? (question) => askOllama(config, question) : null)
export const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret })
