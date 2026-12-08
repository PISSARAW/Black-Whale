<script lang="ts">
  import { page } from '$app/stores'
  import { link, locale, t } from '$lib/i18n'
  import { publicText } from '$lib/i18n/publicText'

  type EventLink = { title: string; chapter: number; href: string }

  let {
    evidence,
  }: {
    evidence: {
      acquisition: EventLink | null
      event: EventLink | null
      sources: {
        id: string
        chapter: number
        page: number | null
        description: string | null
        href: string
      }[]
    }
  } = $props()
</script>

{#snippet eventReference(event: EventLink)}
  <a class="underline" href={$link(event.href)}>
    {$t.common.chapterShort(event.chapter)} ·
    {publicText(event.title, $locale, $page.data.localizedContent)}
  </a>
{/snippet}

{#if evidence.acquisition || evidence.event || evidence.sources.length}
  <dl class="mt-2 text-slate-300">
    {#if evidence.acquisition}
      <dt class="text-slate-400">{$t.compare.acquisitionSource}</dt>
      <dd>{@render eventReference(evidence.acquisition)}</dd>
    {/if}
    {#if evidence.event}
      <dt class="text-slate-400">{$t.compare.evidenceEvent}</dt>
      <dd>{@render eventReference(evidence.event)}</dd>
    {/if}
    {#if evidence.sources.length}
      <dt class="text-slate-400">{$t.compare.editorialSources}</dt>
      {#each evidence.sources as source (source.id)}
        <dd>
          <a class="underline" href={$link(source.href)}>
            {[
              $t.common.chapterShort(source.chapter),
              source.page ? $t.compare.sourcePage(source.page) : null,
              source.description,
            ]
              .filter(Boolean)
              .join(' · ')}
          </a>
        </dd>
      {/each}
    {/if}
  </dl>
{/if}
