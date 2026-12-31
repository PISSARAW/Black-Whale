import { answer } from '$lib/server/answers'
import { parseQuestion, type Question } from '$lib/server/question'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { characterSubject, visibleSearchDocuments } from '$lib/server/siteSearchRanking'
import { search } from '$lib/server/searchService'
import { foldSearch } from '@black-whale/archive/search/text'
import type { Locale } from '$lib/i18n/config'
import { followUps, suggestions, type Context, type Evidence, type Reply } from '../dialogue'
import { chat } from './saloon'
import { locate } from './plan.server'

const prefixes: Record<string, [string, string]> = {
  position: ['Où est ', 'Where is '],
  power: ['Pouvoirs de ', 'Powers of '],
  person: ['Qui est ', 'Who is '],
  allies: ['Relations de ', 'Allies of '],
  knowledge: ['Que sait ', 'What does '],
}
function ask(kind: string, subject: string, fr: boolean) {
  return prefixes[kind][fr ? 0 : 1] + subject + (!fr && kind === 'knowledge' ? ' know' : '')
}
function continuation(q: string, previous: Context) {
  if (
    /^(et )?(ses |son |les |what about |and |their |his |her )*(pouvoirs?|nen|hatsu|capacites|powers?|abilities)$/.test(
      q,
    )
  )
    return 'power'
  if (
    /^(et )?(ses |les |what about |and |their |his |her )*(relations|allies|alliances|rivaux|rivals)$/.test(
      q,
    )
  )
    return 'allies'
  if (
    /^(?:et )?(?:que sait (?:il|elle)|qu est ce qu (?:il|elle) sait|what do they know|what does (?:he|she) know)$/.test(
      q,
    )
  )
    return 'knowledge'
  if (
    /^(et )?(ou (est|se trouve) (il|elle|ce personnage)|ou ca|sa position|where (is|are) (he|she|they))$/.test(
      q,
    )
  )
    return 'position'
  if (/^(et |and )?(au |at |in )?(ch|chapitre|chapter) \d+$/.test(q)) return previous.kind
}
export function reformulate(message: string, previous: Context, locale: Locale) {
  const fr = locale === 'fr'
  const q = foldSearch(message)
    .replace(
      /^(?:(?:salut|bonjour|bonsoir|hey|hello) )?(?:(?:elias|barman) )?(?:peux tu (?:me dire )?|dis moi |tell me |can you tell me )?/,
      '',
    )
    .replace(/ (s il te plait|stp|please)$/, '')
  const kind = continuation(q, previous)
  if (kind && Object.hasOwn(prefixes, kind) && previous.subject) {
    const chapter = parseQuestion(q).requested
    return ask(kind, previous.subject, fr) + (chapter ? ' ch ' + chapter : '')
  }
  return q
    .replace(
      /^(?:parle moi de |raconte moi la vie de |c est qui |tell me about )/,
      fr ? 'qui est ' : 'who is ',
    )
    .replace(
      /^(?:ou en est |il est ou |elle est ou |ou est donc |tu as vu |as tu vu |je cherche |tu sais ou est )/,
      'ou est ',
    )
    .replace(/^(?:have you seen |i am looking for |where s )/, 'where is ')
    .replace(
      /^(?:et |what about )(?=\p{L})/u,
      previous.kind && Object.hasOwn(prefixes, previous.kind)
        ? prefixes[previous.kind][fr ? 0 : 1]
        : '',
    )
}
const lines: Record<string, [string, string]> = {
  position: [
    'Voilà la dernière trace que j’ai trouvée. Rien ne garantit que cette personne y soit encore.',
    'Here’s the last sighting I could find. They may have moved since then.',
  ],
  knowledge: [
    'Voici les renseignements que je peux rattacher à un témoignage.',
    'Here’s what I can trace back to a report.',
  ],
  power: [
    'J’ai retrouvé ces capacités dans le registre du Nen.',
    'I found these abilities in the Nen register.',
  ],
  allies: [
    'Voici les liens documentés. Attention, il peut aussi s’agir de rivalités.',
    'These are documented connections. Some of them may be rivals.',
  ],
  event: [
    'J’ai ouvert le journal de bord. Voici les événements dans l’ordre.',
    'I’ve opened the logbook. Here’s what happened, in order.',
  ],
  world: [
    'Regardons les scènes une par une. Le numéro après le # donne leur ordre dans le chapitre.',
    'Let’s examine the scenes. The number after # is their order in the chapter.',
  ],
  person: ['J’ai trouvé cette entrée dans les archives.', 'I found this entry in the archives.'],
}
function intro(kind: Question['kind'], fr: boolean, source: Evidence) {
  const spot = source.text.match(
    /^(?:Dernière étape documentée|Last recorded stop) · (.+) — (?:Chambre|Room) (\d+)$/,
  )
  if (kind === 'position' && spot) {
    return fr
      ? spot[1] +
          ' ? Sa dernière trace mène à la chambre ' +
          spot[2] +
          '. Depuis, je n’ai rien de sûr.'
      : spot[1] +
          '? The trail leads to room ' +
          spot[2] +
          '. I can’t say for sure what happened after that.'
  }
  return lines[kind ?? 'person'][fr ? 0 : 1]
}
function blocked(locale: Locale, context: Context, limit: number): Reply {
  return {
    context,
    prompts: suggestions(locale, limit),
    evidence: [],
    text:
      locale === 'fr'
        ? 'Ce chapitre dépasse ta limite de lecture ou mes archives. Restons au chapitre ' +
          limit +
          ' ou avant.'
        : 'That chapter is beyond your reading limit or my archives. Let’s stay at chapter ' +
          limit +
          ' or earlier.',
  }
}
async function indexed(query: string, cap: number, { locale, allowInference }: Request) {
  const found = await search({
    query,
    locale,
    cap,
    semantic: true,
    allowInference,
    section: 'all',
    offset: 0,
  })
  return found.results.filter((item) => item.chapter !== null && item.chapter <= cap).slice(0, 4)
}
function missing(fr: boolean, rows: Evidence[]) {
  if (rows.length)
    return fr
      ? 'J’ai trouvé ces pistes dans les archives. Laquelle veux-tu examiner ?'
      : 'I found these leads in the archives. Which would you like to examine?'
  return fr
    ? 'Je n’ai rien d’assez précis dans les chapitres accessibles pour te répondre. Tu peux me donner un nom ou un numéro de chapitre ?'
    : 'There’s nothing precise enough in the available chapters. Can you give me a name or chapter number?'
}
function subjectOf(question: Question, docs: ReturnType<typeof visibleSearchDocuments>) {
  if (question.world || question.aboutFact || !question.terms.length) return
  return characterSubject(docs, question.terms)
}
type Request = {
  message: string
  previous: Context
  locale: Locale
  limit?: number
  allowInference: () => boolean
}
function interpret(request: Request, cap: number, docs: ReturnType<typeof visibleSearchDocuments>) {
  const { message, previous, locale } = request
  const phrase = reformulate(message, previous, locale)
  const compound = phrase.match(
    /^((?:ou (?:se trouve|est)|where is) .+?) (?:et qui (?:le |la |l )?(?:recherche|cherche|poursuit)|and who is (?:looking for|after) .+)$/,
  )
  const q = parseQuestion(compound?.[1] ?? phrase, cap)
  const person = subjectOf(q, docs)
  if (!q.kind && person) q.kind = 'person'
  const context: Context = { subject: person?.titleEn, chapter: cap, kind: q.kind ?? undefined }
  return { q, context, compound, query: phrase === foldSearch(message) ? message : phrase }
}
async function documentQuestion(request: Request, plan: ReturnType<typeof interpret>, cap: number) {
  const { q, query } = plan
  const result = await answer(q, request.locale)
  const evidence: Evidence[] = result?.citations.slice(0, 6) ?? []
  const verified = evidence.length > 0
  if (verified && q.kind === 'position')
    evidence[0].pin = await locate(evidence[0], request.locale, cap)
  if (!verified && !q.kind) {
    for (const item of await indexed(query, cap, request)) {
      evidence.push({
        chapter: item.chapter!,
        href: item.href,
        text: [item.title, item.excerpt].filter(Boolean).join(' · '),
      })
    }
  }
  const fr = request.locale === 'fr'
  const text = verified ? intro(q.kind, fr, evidence[0]) : missing(fr, evidence)
  return { text, evidence }
}
async function addRelations(reply: Reply, subject: string, locale: Locale) {
  const fr = locale === 'fr'
  const ties = await answer(
    parseQuestion(ask('allies', subject, fr), reply.context.chapter),
    locale,
  )
  reply.text += fr
    ? ' Des liens, oui. Qui est à sa poursuite ? Je n’ai pas de preuve.'
    : ' There are connections, but they don’t establish pursuit.'
  reply.evidence.push(...(ties?.citations.slice(0, 3) ?? []))
}
export async function converse(request: Request): Promise<Reply> {
  const { message, previous, locale, limit } = request
  const { documents, latestChapter } = await loadSearchCatalog()
  const max = Math.min(limit ?? latestChapter, latestChapter)
  const requested = parseQuestion(message, max).requested
  if (requested !== undefined && requested > max) return blocked(locale, {}, max)
  const cap = Math.min(requested ?? previous.chapter ?? max, max)
  if (!requested) {
    const friendly = chat(message, { ...previous, chapter: cap }, { locale, limit: cap })
    if (friendly) return friendly
  }
  const plan = interpret(request, cap, visibleSearchDocuments(documents, cap))
  const { context, query } = plan
  const response = await documentQuestion(request, plan, cap)
  const reply = { ...response, context, query, prompts: followUps(locale, context, cap) }
  if (plan.compound && context.subject) await addRelations(reply, context.subject, locale)
  return reply
}
