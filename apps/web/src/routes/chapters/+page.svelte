<script module lang="ts">
  // Retain the list when returning via the chapter's own link as well as browser Back.
  type ReadingState = { limit: number | null; view: View }
  let lastList: ReadingState | undefined
</script>

<script lang="ts">
  import { afterNavigate, beforeNavigate } from '$app/navigation'
  import { tick } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { collectionSchema, publisherSchema } from '$lib/seo/schema'
  import Portrait from '../characters/Portrait.svelte'
  import AboutIcon from '../about/Icon.svelte'
  import Icon from '../archive-coverage/Icon.svelte'
  import Action from '../questions/Icon.svelte'
  import Bookmark from './Bookmark.svelte'
  import Reader from './Reader.svelte'
  import Cover from './Cover.svelte'
  import Illustration from './Illustration.svelte'
  import Meta from './Meta.svelte'
  import { bookmarks } from './bookmarks'
  import { initialView, indexChapters, matchingChapters, perPage, type View } from './search'
  import type { PageData, Snapshot } from './$types'

  let { data }: { data: PageData } = $props()
  let view = $state(initialView())
  let ready = $state(false)
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Guide des chapitres' : 'Black Whale chapter guide')
  const description = $derived(
    fr
      ? 'Suivez la traversée depuis le départ au chapitre 359. Retrouvez les scènes, les gardes, les princes et les pouvoirs de Nen associés à chaque chapitre.'
      : 'Follow the voyage from departure in chapter 359. Find scenes, guards, princes and related Nen abilities by chapter.',
  )
  const limit = $derived(data.spoilerFilter.limit)
  const index = $derived(indexChapters(data))
  const visible = $derived(matchingChapters(index, view, $bookmarks))
  const total = $derived(data.chapters.length)
  const selected = $derived(data.characters.find((person) => person.id === view.person))
  const all = $derived(fr ? 'Tous les personnages' : 'All characters')
  const filtered = $derived(!!(view.query.trim() || view.saved || view.person))
  const pages = $derived(Math.ceil(visible.length / perPage))
  const current = $derived(Math.max(0, Math.min(view.page, pages - 1)))
  const start = $derived(current * perPage)
  const end = $derived(Math.min(start + perPage, visible.length))
  const noMarks = $derived(view.saved && !data.chapters.some((c) => $bookmarks.includes(c.number)))
  // All chapter links are included in the server response, including without JavaScript.
  const rows = $derived(ready ? visible.slice(start, end) : visible)

  function capture() {
    return { limit, view: $state.snapshot(view) }
  }
  function restore(saved?: ReadingState) {
    if (saved?.limit === limit) view = { ...saved.view }
  }
  export const snapshot: Snapshot<ReadingState> = { capture, restore }
  beforeNavigate(({ to }) => {
    if (to?.route.id?.startsWith('/chapters')) lastList = capture()
  })
  afterNavigate(({ from, to }) => {
    if (from?.route.id?.startsWith('/chapters')) restore(lastList)
    ready = true
    if (to?.url.hash === '#cp-q') document.querySelector<HTMLInputElement>('#cp-q')?.select()
  })

  function editLimit() {
    const control = document.querySelector<HTMLElement>('.app-header .spoiler-filter summary')
    control?.focus()
    control?.click()
  }
  function update(change: Partial<View>) {
    Object.assign(view, { page: 0 }, change)
  }
  async function changePage(page: number) {
    update({ page })
    await tick()
    const heading = document.getElementById('cp-count')
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
  function submit() {
    const target = document.querySelector<HTMLElement>('#cp-list a, #cp-none button')
    if (visible.length === 1) target?.click()
    else target?.focus()
  }
</script>

<Seo
  {title}
  {description}
  jsonLd={[
    collectionSchema({
      name: title,
      description,
      path: $link('/chapters'),
      items: data.chapters.map((c) => ({
        name: c.number + ' · ' + c.title,
        path: $link('/chapters/' + c.number),
      })),
    }),
    publisherSchema(),
  ]}
/>

<Reader>
  <Cover {ready} query={view.query} search={(query) => update({ query })} {submit} />
  <section
    id="cp-index"
    class="cp-wrap"
    class:ready
    aria-label={fr ? 'Liste des chapitres' : 'List of chapters'}
  >
    {#if limit !== null && limit !== data.spoilerFilter.chapters?.last}
      <div class="cp-capped">
        <Icon name="hide" /><span
          >{fr ? 'Lecture limitée au chapitre' : 'Reading up to chapter'} {limit}</span
        >
        <button type="button" disabled={!ready} onclick={editLimit}
          >{fr ? 'Modifier' : 'Change'}</button
        >
      </div>
    {/if}
    {#if total}
      <div class="cp-filter">
        <h2 id="cp-count" tabindex="-1" aria-live="polite">
          {visible.length}{#if filtered}{fr ? ' sur ' : ' of '}{total}{/if}
          {fr ? 'chapitre' : 'chapter'}{total === 1 ? '' : 's'}
        </h2>
        <div class="cp-actions" inert={!ready}>
          <label class="cp-person" class:cp-on={!!selected}>
            <span id="cp-avatar">
              {#if selected}<Portrait id={selected.id} name={selected.name} />{:else}<AboutIcon
                  name="people"
                />{/if}
            </span>
            <span id="cp-selected">{selected?.name ?? all}</span>
            <Icon name="down" />
            <select
              aria-label={fr ? 'Personnage cité' : 'Character referenced'}
              value={view.person}
              onchange={(e) => update({ person: e.currentTarget.value })}
            >
              <option value="">{all} ({data.characters.length})</option>
              {#each data.characters as person (person.id)}
                <option value={person.id}>{person.name}</option>
              {/each}
            </select>
          </label>
          <button
            id="cp-faves"
            class="cp-chip"
            type="button"
            aria-pressed={view.saved}
            aria-label={fr ? 'Marque-pages' : 'Bookmarks'}
            onclick={() => update({ saved: !view.saved })}
          >
            <Action name="star" fill={view.saved} size={19} /><span
              >{fr ? 'Marque-pages' : 'Bookmarks'}</span
            >
          </button>
          <button
            id="cp-order"
            class="cp-round"
            type="button"
            aria-pressed={view.descending}
            aria-label={view.descending
              ? fr
                ? 'Du premier chapitre au dernier'
                : 'Oldest first'
              : fr
                ? 'Du dernier chapitre au premier'
                : 'Newest first'}
            onclick={() => update({ descending: !view.descending })}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M9 5H3m9 6H3m13 6H3M19 3v17m-3.5-3.5L19 20l3.5-3.5" />
            </svg>
          </button>
        </div>
      </div>
    {/if}
    <ol id="cp-list" start={start + 1}>
      {#each rows as chapter, i (chapter.number)}
        <li>
          <a class="cp-read" href={$link('/chapters/' + chapter.number)}>
            <Illustration number={chapter.number} lazy={i > 2} />
            <Meta number={chapter.number} count={chapter.count} />
            <h3 class="cp-title">{chapter.title}</h3>
            <p class="cp-summary">{chapter.summary}</p>
          </a>
          <Bookmark {ready} number={chapter.number} />
        </li>
      {/each}
    </ol>
    {#if !visible.length}
      <div id="cp-none">
        <Icon name="book" />
        {#if !total}
          <h2>{fr ? 'Le voyage commence au chapitre 359' : 'The voyage begins in chapter 359'}</h2>
          <p>
            {fr
              ? 'Votre limite de lecture précède le départ du navire.'
              : 'Your reading limit is before the ship’s departure.'}
          </p>
          <button type="button" disabled={!ready} onclick={editLimit}
            >{fr ? 'Modifier ma limite' : 'Change my limit'}</button
          >
        {:else}
          {#if noMarks}
            <h3>{fr ? 'Aucun marque-page' : 'No bookmarks'}</h3>
            <p>
              {fr
                ? 'Utilise le marque-page à côté d’un chapitre pour le retrouver ici.'
                : 'Use the bookmark next to a chapter to find it here.'}
            </p>
          {:else}
            <h3>{fr ? 'Aucun chapitre trouvé' : 'No chapters found'}</h3>
            <p>
              {fr
                ? 'Essaie un autre nom ou un autre numéro de chapitre.'
                : 'Try another name or chapter number.'}
            </p>
          {/if}
          <button type="button" onclick={() => update(initialView())}
            >{fr ? 'Voir tous les chapitres' : 'Show all chapters'}</button
          >
        {/if}
      </div>
    {/if}
    {#if pages > 1}
      <nav inert={!ready} class="cp-pager" aria-label="Pagination">
        <span id="cp-range" aria-live="polite"
          >{start + 1}–{end}{fr ? ' sur ' : ' of '}{visible.length}</span
        >
        <button
          class="cp-round"
          type="button"
          aria-label={fr ? 'Page précédente' : 'Previous page'}
          disabled={!current}
          onclick={() => changePage(current - 1)}><Icon name="prev" /></button
        >
        <label class="cp-pick">
          <span>Page {current + 1}</span><Icon name="down" />
          <select
            aria-label={fr ? 'Aller à la page' : 'Go to page'}
            value={current}
            onchange={(e) => changePage(Number(e.currentTarget.value))}
          >
            {#each Array(pages) as _, i (i)}
              <option value={i}
                >Page {i + 1} · {visible[i * perPage].number}–{visible[
                  Math.min((i + 1) * perPage, visible.length) - 1
                ].number}</option
              >
            {/each}
          </select>
        </label>
        <button
          class="cp-round"
          type="button"
          aria-label={fr ? 'Page suivante' : 'Next page'}
          disabled={current === pages - 1}
          onclick={() => changePage(current + 1)}><Icon name="next" /></button
        >
      </nav>
    {/if}
  </section>
</Reader>
