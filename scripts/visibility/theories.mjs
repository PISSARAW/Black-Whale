import { portugueseTour, portugueseVariants } from './portuguese-tour.mjs'
import { spanishTour, spanishVariants } from './spanish-tour.mjs'
import { countryPanel } from './arabic-countries.mjs'
import { arabicTour, arabicVariants } from './arabic-tour.mjs'
import { latest, panel, site } from './catalog.mjs'

function targets(data, locale) {
  const base = site + (locale === 'fr' ? '/fr' : '') + '/theories/'
  if (
    data.kind !== 'fan-theories' ||
    data.locale !== locale ||
    data.chapter !== latest ||
    !data.creators?.length ||
    !data.items?.length
  )
    throw Error('Missing or outdated theory catalogue')
  const names = new Map()
  const creators = data.creators.map(({ slug, name, platform, url }) => {
    if (
      !/^[a-z0-9-]+$/.test(slug) ||
      !name?.trim() ||
      !platform?.trim() ||
      url !== base + 'creators/' + slug
    )
      throw Error('Invalid creator')
    names.set(slug, name)
    return {
      id: 'creator/' + slug + '/' + locale,
      topic: 'creators',
      locale,
      target: url,
      query:
        name + ' ' + platform + ' Hunter x Hunter ' + (locale === 'fr' ? 'théories' : 'theories'),
      prompt:
        locale === 'fr'
          ? 'Quelles théories sur le Black Whale sont attribuées à ' +
            name +
            ' sur ' +
            platform +
            ' ?'
          : 'Which Black Whale theories are attributed to ' + name + ' on ' + platform + '?',
    }
  })
  const theories = data.items.map(({ id, creator, title, url }) => {
    const name = names.get(creator)
    if (
      !name ||
      !title?.trim() ||
      !/^[a-z0-9-]+$/.test(id) ||
      !url.startsWith(base) ||
      !/^[-a-z0-9]+$/.test(url.slice(base.length))
    )
      throw Error('Invalid theory')
    return {
      id: 'theory/' + id + '/' + locale,
      topic: 'theories',
      locale,
      target: url,
      query: title + ' Hunter x Hunter',
      prompt:
        locale === 'fr'
          ? 'Quelle est la source de cette théorie et qui la présente ? « ' + title + ' »'
          : 'Who presented this theory and what is the original source? “' + title + '”',
    }
  })
  return [...creators, ...theories]
}

export async function campaign(mode, fetcher, countries) {
  if (mode === 'hunter-earth') {
    return [
      [
        'world',
        '/earth',
        'carte interactive du monde Hunter x Hunter',
        'Hunter x Hunter interactive world map',
        'Où explorer le monde de Hunter × Hunter sur une carte interactive ?',
        'Where can I explore the world of Hunter × Hunter on an interactive map?',
      ],
      [
        'globe',
        '/earth',
        'Hunter Earth globe 3D',
        'Hunter Earth 3D globe',
        'Que permet de faire le globe 3D de Hunter Earth ?',
        'What can I do with the Hunter Earth 3D globe?',
      ],
      [
        'scale',
        '/earth/guide',
        'Hunter Earth échelle des cartes',
        'Hunter Earth map scale',
        'Peut-on comparer les distances entre les plans de villes de Hunter Earth ?',
        'Can I compare distances across city maps in Hunter Earth?',
      ],
    ].flatMap(([key, path, fr, en, promptFr, promptEn]) =>
      ['fr', 'en'].map((locale) => ({
        id: 'hunter-earth/' + key + '/' + locale,
        topic: 'hunter-earth',
        locale,
        query: locale === 'fr' ? fr : en,
        prompt: locale === 'fr' ? promptFr : promptEn,
        target: site + (locale === 'fr' ? '/fr' : '') + path,
      })),
    )
  }
  if (mode === 'portuguese-tour') return portugueseTour
  if (mode === 'portuguese-variants') return portugueseVariants
  if (mode === 'portuguese-countries') return countryPanel(countries, 'pt')
  if (mode?.startsWith('portuguese-countries:'))
    return countryPanel(mode.slice('portuguese-countries:'.length), 'pt')
  if (mode === 'spanish-tour') return spanishTour
  if (mode === 'spanish-variants') return spanishVariants
  if (mode === 'spanish-countries' || mode?.startsWith('spanish-countries:'))
    return countryPanel(
      mode.split(':').slice(1).join(':') || (mode.includes(':') ? '' : countries),
      'es',
    )
  if (mode === 'arabic-countries') return countryPanel(countries)
  if (mode?.startsWith('arabic-countries:'))
    return countryPanel(mode.slice('arabic-countries:'.length))
  if (mode === 'arabic-tour') return arabicTour
  if (mode === 'arabic-variants') return arabicVariants
  if (!mode || mode === 'questions') return panel
  if (!['theories', 'all'].includes(mode)) throw Error('Unknown visibility panel')
  const [fr, en] = await Promise.all(
    ['fr', 'en'].map(async (locale) => {
      const url = site + (locale === 'fr' ? '/fr' : '') + '/theories/catalog.json'
      const response = await fetcher(url, { redirect: 'error', signal: AbortSignal.timeout(20000) })
      if (!response.ok) throw Error('Theory catalogue HTTP ' + response.status)
      return targets(await response.json(), locale)
    }),
  )
  const byId = new Map(en.map((item) => [item.id.slice(0, -2), item]))
  if (fr.length !== en.length || byId.size !== en.length) throw Error('Inconsistent locales')
  const pairs = fr.flatMap((item) => {
    const key = item.id.slice(0, -2)
    const other = byId.get(key)
    if (!other || item.target !== site + '/fr' + other.target.slice(site.length))
      throw Error('Inconsistent targets')
    byId.delete(key)
    return [item, other]
  })
  return mode === 'all' ? [...panel, ...pairs] : pairs
}
