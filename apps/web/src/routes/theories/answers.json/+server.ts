import { answerLanguages } from '$lib/seo/theoryLanguages'
import { json, type RequestHandler } from '@sveltejs/kit'
import { creatorAnswers, theoryAnswers, type AnswerItem } from '$lib/seo/theoryAnswers'
import { creatorSlug } from '$lib/server/community/profiles'
import { theories } from '$lib/server/theories/catalog'
import { theoryPath } from '$lib/server/theories/paths'
import { publicationContext, publicationHeaders } from '$lib/server/theories/publications'
import { registryAt } from '$lib/server/theories/registry'

export const GET: RequestHandler = async ({ url, cookies }) => {
  const { chapter, locale, link } = await publicationContext(url, cookies)
  const groups = new Map<string, AnswerItem[]>()
  const items = registryAt(theories, chapter).map(({ id, current }) => {
    const source = current.sources[0]
    const slug = creatorSlug(source)
    const group = groups.get(slug) ?? []
    group.push({ title: current.title, source })
    groups.set(slug, group)
    const page = link(theoryPath(id))
    return {
      id,
      title: current.title[locale],
      creator: slug,
      url: page,
      markdown: link(theoryPath(id) + '/source.md'),
      answers: theoryAnswers(current, locale, page),
    }
  })
  const creators = [...groups].map(([slug, rows]) => {
    const page = link('/theories/creators/' + slug)
    return {
      slug,
      name: rows[0].source.author,
      url: page,
      markdown: link('/theories/creators/' + slug + '/source.md'),
      answers: creatorAnswers(rows, locale, page),
    }
  })
  return json(
    {
      kind: 'fan-theory-answers',
      locale,
      chapter,
      markdown: link('/theories/sources.md'),
      graph: link('/theories/graph.jsonld'),
      alternates: answerLanguages(link('/theories/answers.json')),
      items,
      creators,
    },
    { headers: publicationHeaders(locale) },
  )
}
