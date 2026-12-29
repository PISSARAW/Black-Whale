<script lang="ts">
  import { groupName } from '../directory'
  import Directory from '../Directory.svelte'
  import { characterQuestions } from '$lib/seo/characterQuestions'
  import type { PageData } from './$types'
  import { displayName as toDisplayName } from '$lib/utils/displayNames'
  import Seo from '$lib/components/Seo.svelte'
  import {
    articleSchema,
    breadcrumbSchema,
    characterSchema,
    publisherSchema,
  } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import { LOCALE_TAGS } from '$lib/i18n/config'

  let { data }: { data: PageData } = $props()
  let character = $derived(data.character)
  let displayName = $derived(toDisplayName(character.canonicalName, $locale))
  // Search snippets cut around 160 characters, so prefer the canon summary and
  // trim it on a word boundary rather than shipping a truncated sentence.
  let metaDescription = $derived(
    truncate(character.description) || $t.characterDetail.fallbackDescription(displayName),
  )
  function truncate(value?: string | null, limit = 158): string {
    const text = value?.replace(/\s+/g, ' ').trim() ?? ''
    if (text.length <= limit) return text
    const cut = text.slice(0, limit)
    return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[.,;:]$/, '')}…`
  }
</script>

<Seo
  title={$t.characterDetail.seoTitle(displayName)}
  description={metaDescription}
  type="profile"
  jsonLd={[
    ...characterQuestions(data.answers, $locale, '/characters/' + character.id),
    characterSchema({
      name: displayName,
      path: $link(`/characters/${character.id}`),
      description: metaDescription,
      affiliation: character.factionId ? groupName(character.factionId, $locale) : null,
    }),
    articleSchema({
      name: displayName,
      path: $link(`/characters/${character.id}`),
      description: metaDescription,
      language: LOCALE_TAGS[$locale].html,
      modifiedAt: character.modifiedAt,
      type: 'ProfilePage',
      mainEntity: { '@type': 'Person', name: displayName },
    }),
    publisherSchema(),
    breadcrumbSchema([
      { name: $t.common.home, path: $link('/') },
      { name: $t.nav.characters, path: $link('/characters') },
      { name: displayName, path: $link(`/characters/${character.id}`) },
    ]),
  ]}
/>

<Directory directory={data.directory} profile={data} direct />
