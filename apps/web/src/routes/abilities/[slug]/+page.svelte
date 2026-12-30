<script lang="ts">
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import RelatedTheories from '$lib/components/RelatedTheories.svelte'
  import type { PageData } from './$types'
  import Seo from '$lib/components/Seo.svelte'
  import { hatsuById } from '$lib/nen/hatsuRegistry.js'
  import { base } from '$app/paths'
  import { page } from '$app/state'
  import { onMount } from 'svelte'
  import { activeHatsu, activateHatsu, deactivateHatsu } from '$lib/nen/hatsuState'
  import { powerFavorites } from '../favorites'
  import { settings, update } from '../../theories/workspace/preferences'
  import Icon from '../../theories/workspace/Icon.svelte'
  import Artwork from '../Artwork.svelte'
  import Favorite from '../Favorite.svelte'
  import Instructions from '../Instructions.svelte'
  import { cataloguePower } from '../catalogue'
  import '../../theories/workspace/workspace.css'
  import '../archive.css'
  import './sheet.css'
  import { articleSchema, breadcrumbSchema, publisherSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import { publicText } from '$lib/i18n/publicText'
  import { LOCALE_TAGS } from '$lib/i18n/config'

  let { data }: { data: PageData } = $props()
  let ability = $derived(data.ability)
  const fr = $derived($locale === 'fr')
  const aliases = $derived([
    ...new Set(
      ability.alternateNames?.map((name) => publicText(name, $locale, page.data.localizedContent)),
    ),
  ])
  const active = $derived($activeHatsu?.id === ability.id)
  let earth = $state(false)
  let ready = $state(false)
  const { favorites, toggleFavorite } = powerFavorites()
  const scene = $derived(earth ? (fr ? 'La Traversée' : 'The Crossing') : 'Hunter Earth')
  const theme = $derived(fr ? 'Mode nuit' : 'Night mode')
  onMount(() => {
    ready = true
  })
  function togglePower() {
    const profile = hatsuById(ability.id)
    if (!profile || data.catalogueCapped) return
    if (active) deactivateHatsu()
    else activateHatsu(profile)
  }
  let ownerName = $derived(data.owner?.canonicalName ?? $t.common.unknown)
  let description = $derived($t.discovery.ability.seoDescription(ability.name, ownerName))

  const chapterNumber = (chapterId: string) => chapterId.replace(/^ch-/, '').split('.')[0]
  const timelineHref = (chapterId: string) => {
    const chapter = Number(chapterNumber(chapterId))
    return Number.isFinite(chapter) && chapter >= 340 ? $link(`/timeline#chapter-${chapter}`) : null
  }
  const power = $derived(
    cataloguePower(
      {
        ...ability,
        owner: ability.ownerId,
        sources: ability.sources.map((source) => Number(chapterNumber(source.chapterId))),
      },
      $locale,
      data.catalogueCapped,
    ),
  )
</script>

<Seo
  title={$t.discovery.ability.seoTitle(ability.name)}
  {description}
  type="article"
  jsonLd={[
    articleSchema({
      name: ability.name,
      path: $link(`/abilities/${ability.id}`),
      description: ability.description,
      language: LOCALE_TAGS[$locale].html,
      modifiedAt: ability.modifiedAt,
      mainEntity: {
        '@type': 'Thing',
        name: ability.name,
        alternateName: ability.alternateNames,
      },
    }),
    publisherSchema(),
    breadcrumbSchema([
      { name: $t.common.home, path: $link('/') },
      { name: $t.discovery.ability.archive, path: $link('/abilities') },
      { name: ability.name, path: $link(`/abilities/${ability.id}`) },
    ]),
  ]}
/>

<article
  class="bw-workspace ability-archive power-sheet"
  class:night={$settings.night}
  class:earth
  data-ability-detail={ability.id}
  data-ready={ready}
>
  <div class="bw-landscape" aria-hidden="true">
    <img
      src={base + (earth ? '/earth/globe-preview.webp' : '/voyage/la-traversee-affiche.webp')}
      alt=""
    />
  </div>
  <div class="bw-width">
    <div class="bw-tools" data-hatsu-pass>
      <a class="bw-pill bw-more return" href={$link('/abilities')}
        ><Icon name="back" size={17} />{$t.discovery.ability.archive}</a
      >
      <nav class="bw-pill bw-tabs" aria-label={ability.name}>
        <a href="#sources-title"><Icon name="book" size={16} />{$t.discovery.sources}</a>
        <a href="#uses"><Icon name="history" size={16} />{$t.discovery.ability.uses}</a>
      </nav>
      <div class="bw-pill bw-options">
        <Favorite
          name={ability.name}
          marked={$favorites.includes(ability.id)}
          onclick={() => toggleFavorite(ability.id)}
        />
        <button title={scene} aria-label={scene} onclick={() => (earth = !earth)}
          ><Icon name={earth ? 'ship' : 'globe'} size={17} /></button
        >
        <button
          title={theme}
          aria-label={theme}
          aria-pressed={$settings.night}
          onclick={() => update((s) => ({ night: !s.night }))}
          ><Icon name={$settings.night ? 'sun' : 'moon'} size={17} /></button
        >
      </div>
    </div>

    <div class="bw-content sheet-columns">
      <header class="bw-panel identity">
        <Artwork
          power={{ ...power, owner: data.owner?.canonicalName ?? power.owner }}
          heading={ability.name}
        />
        <div class="identity-body">
          {#if aliases.length}
            <p class="aliases">{aliases.join(' · ')}</p>
          {/if}
          <dl class="facts">
            <div>
              <dt>{$t.discovery.ability.owner}</dt>
              <dd>
                {#if data.owner}
                  <a href={$link(`/characters/${data.owner.id}`)}>{data.owner.canonicalName}</a>
                {:else}{ownerName}{/if}
              </dd>
            </div>
            <div>
              <dt>{$t.discovery.ability.users}</dt>
              <dd>
                {#each data.users as user, index (user.id)}
                  {#if index > 0}
                    ·
                  {/if}<a href={$link(`/characters/${user.id}`)}>{user.canonicalName}</a>
                {:else}{ownerName}{/each}
              </dd>
            </div>
            <div>
              <dt>{$t.discovery.ability.category}</dt>
              <dd>
                {[ability.category, ...(ability.secondaryCategories ?? [])]
                  .map((category) =>
                    category === 'unknown' ? $t.abilities.unknownCategory : category,
                  )
                  .join(' · ')}
              </dd>
            </div>
          </dl>

          {#if power.profile}
            <div class="action-line" data-hatsu-pass>
              <button
                type="button"
                class="activate"
                aria-pressed={active}
                data-hatsu-release={active ? '' : undefined}
                onclick={togglePower}
              >
                <Icon name={active ? 'close' : 'spark'} size={16} />
                {active ? $t.nen.release : $t.discovery.ability.activate}
              </button>
              {#key ability.id}
                <Instructions {power} presentation={data.presentation} full />
              {/key}
            </div>
          {/if}
        </div>
      </header>

      <div class="bw-panel power-reading">
        <p class="answer">
          {data.catalogueCapped ? $t.discovery.ability.capped : ability.description}
        </p>
        <section class="sources" aria-labelledby="sources-title">
          <h2 id="sources-title">{$t.discovery.sources}</h2>
          <p>{$t.discovery.ability.sourceNote}</p>
          <ul>
            {#each ability.sources as source (source.chapterId)}
              <li>
                {#if timelineHref(source.chapterId)}
                  <a href={timelineHref(source.chapterId)!}
                    >{$t.discovery.chapter(chapterNumber(source.chapterId))}</a
                  >
                {:else}
                  <span>{$t.discovery.chapter(chapterNumber(source.chapterId))}</span>
                {/if}
                {#if source.note}<small>{source.note}</small>{/if}
              </li>
            {/each}
          </ul>
        </section>

        <section aria-labelledby="uses">
          <h2 id="uses">{$t.discovery.ability.uses}</h2>
          {#if data.uses.length}
            <ol class="uses">
              {#each data.uses as use (use.id)}
                <li>
                  <strong>{$t.discovery.chapter(use.chapter)} · {use.userName}</strong>
                  <span>{use.note}</span>
                </li>
              {/each}
            </ol>
          {:else}
            <p>{$t.discovery.ability.noUses}</p>
          {/if}
        </section>

        {#if data.related.length}
          <section>
            <h2>{$t.discovery.ability.related}</h2>
            <ul class="related">
              {#each data.related as related (related.id)}
                <li><a href={$link(`/abilities/${related.id}`)}>{related.name}</a></li>
              {/each}
            </ul>
          </section>
        {/if}

        <RelatedTheories items={data.relatedTheories} />

        <footer>{$t.discovery.modified(ability.modifiedAt)}</footer>
        <Recommendations chapter={data.limit} target={'/abilities/' + ability.id} />
      </div>
    </div>
  </div>
</article>
