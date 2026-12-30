<script lang="ts">
  import { tick } from 'svelte'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import { recent, withRecent, remember } from '$lib/search/recent'
  import { liveView, homeOrigin, currentNavigation } from '$lib/search/currentView'
  import { choicePrompt, suggestionHref } from '$lib/search/choice'
  import { page } from '$app/stores'
  import { goto } from '$app/navigation'
  import { link, locale } from '$lib/i18n'
  import { SiteSearchState } from './SiteSearchState.svelte'
  import { resultMeta } from './resultMeta'
  let { initial = '', home = false }: { initial?: string; home?: boolean } = $props()
  let query = $derived(initial)
  let active = $state(-1)
  let open = $state(false)
  const nav = $derived(currentNavigation($page.url, $liveView, $homeOrigin))
  const search = new SiteSearchState(false, () => nav)
  const cap = $derived($page.data.spoilerFilter?.limit ?? null)
  const fr = $derived($locale === 'fr')
  const label = $derived(fr ? 'Rechercher' : 'Search')
  const response = $derived(
    withRecent(
      search.responseFor(query, $locale, cap),
      $page.url.searchParams.get('neutral') === '1' ? [] : $recent,
    ),
  )
  const groupSize = $derived(response?.ambiguousCount ?? 0)
  const matches = $derived(response?.results.slice(0, Math.max(5, groupSize)) ?? [])

  $effect(() => {
    const value = query.trim(),
      language = $locale,
      limit = cap,
      origin = nav
    active = -1
    if (!open || value.length < 2) return
    const timeout = setTimeout(() => {
      if (origin === nav) void search.run(value, language, limit)
    }, 300)
    return () => {
      clearTimeout(timeout)
      search.clear()
    }
  })
  async function keys(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      open = false
      return
    }
    if (!open || !matches.length || !['ArrowDown', 'ArrowUp'].includes(event.key)) return
    event.preventDefault()
    active =
      event.key === 'ArrowDown'
        ? (active + 1) % matches.length
        : active <= 0
          ? matches.length - 1
          : active - 1
    await tick()
    if (open)
      document
        .getElementById('bw-' + active)
        ?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }
</script>

<form
  role="search"
  class:home
  data-hatsu-pass
  action={$link('/results')}
  method="GET"
  onsubmit={(event) => {
    if (!query.trim()) {
      event.preventDefault()
      return
    }
    const selected = open && matches[active]
    if (selected) {
      event.preventDefault()
      const href = suggestionHref(query, response, selected)
      remember(selected.id)
      void goto($link(href))
    }
    open = false
  }}
  onfocusout={(e) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) open = false
  }}
>
  {#if nav}<input type="hidden" name="nav" value={nav} />{/if}
  <input
    id={home ? 'home-search' : undefined}
    type="search"
    role="combobox"
    name="q"
    value={query}
    oninput={(e) => {
      query = e.currentTarget.value
      open = true
    }}
    onkeydown={keys}
    autocomplete="off"
    required
    maxlength="160"
    aria-label={label}
    aria-expanded={open && matches.length > 0}
    aria-autocomplete="list"
    aria-controls="bw-list"
    aria-activedescendant={open && matches[active] ? 'bw-' + active : undefined}
    placeholder={fr ? 'Un nom, un lieu, une question…' : 'A name, a place, a question…'}
  />
  <button aria-label={label} type="submit"
    >{#if home}<VoyageIcon name="lens" size={27} />{:else}<svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="M15 15L22 22" /></svg
      >{/if}</button
  >
  <ul id="bw-list" role="listbox" aria-label={label} hidden={!open || !matches.length}>
    {#if groupSize}<li role="presentation" class="hint">
        {choicePrompt(matches.slice(0, groupSize), $locale)}
      </li>{/if}
    {#each matches as item, i (item.id)}
      <li class:choice={i < groupSize} role="option" aria-selected={i === active} id={'bw-' + i}>
        <a
          href={$link(suggestionHref(query, response, item))}
          onclick={() => {
            if (i >= groupSize) remember(item.id)
          }}
          tabindex="-1"
          onmousedown={(e) => e.preventDefault()}
          >{item.title}<small>{resultMeta(item, $locale)}</small></a
        >
      </li>
    {/each}
  </ul>
</form>

<style>
  form {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    max-width: 42rem;
    margin: auto;
    background: #111b23f5;
    border: 1px solid #89969c;
    border-radius: 2rem;
    padding: 0.35rem;
    box-shadow: 0 6px 24px #0004;
    color: #fff;
    text-align: left;
  }
  form:focus-within {
    border-color: #f0cd88;
    box-shadow: 0 0 0 3px #f0cd8833;
    z-index: 5;
  }
  input {
    flex: 1;
    min-width: 0;
    font: inherit;
    padding: 0 1rem;
    background: none;
    color: inherit;
    outline: none;
    border: none;
  }
  @media (max-width: 370px) {
    input {
      padding-inline: 0.45rem;
    }
    input::placeholder {
      font-size: 0.875rem;
    }
  }
  input::placeholder {
    color: #c3ccd2;
  }
  button {
    background: #efd198;
    color: #101920;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 0;
    cursor: pointer;
    display: grid;
    place-items: center;
  }
  ul {
    position: absolute;
    top: calc(100% + 0.4rem);
    left: 0;
    right: 0;
    z-index: 10;
    background: #111b23;
    border: 1px solid #63717a;
    border-radius: 1rem;
    box-shadow: 0 14px 36px #0008;
    padding: 0.35rem;
    list-style: none;
    margin: 0;
    max-height: 40svh;
    overflow: auto;
  }
  a {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding: 0.8rem;
    color: inherit;
    text-decoration: none;
    overflow-wrap: anywhere;
    border-radius: 0.65rem;
  }
  .hint {
    color: var(--text-secondary);
    font-size: 0.8rem;
    padding: 0.5rem 0.8rem;
  }
  .choice a {
    background: rgba(200, 169, 86, 0.06);
    margin-bottom: 2px;
    align-items: flex-start;
    flex-direction: column;
    gap: 0.2rem;
  }
  .choice a:hover,
  .choice[aria-selected='true'] a,
  a:hover,
  [aria-selected='true'] a {
    background: #30404a;
  }
  small {
    color: #efd198;
  }
  form.home {
    border: 0;
    color: #263238;
    background: #f8fafd;
    padding: 0.45rem 0.65rem;
    box-shadow:
      0 2px 6px #0004,
      0 1px 2px #0003;
  }
  .home input::placeholder {
    color: #485159;
  }
  @media (max-width: 760px) and (orientation: landscape) {
    .home input::placeholder {
      font-size: 0.85rem;
    }
  }
  .home input {
    padding-inline: 1rem 0.35rem;
    color-scheme: light;
  }
  .home button {
    background: none;
    color: #111d26;
    border-radius: 0;
    flex-shrink: 0;
  }
  .home button:is(:hover, :focus-visible) {
    color: #8b5a04;
  }
  .home:focus-within {
    outline: 3px solid #edc370;
    outline-offset: 2px;
  }
  .home ul {
    background: #f8fafd;
    border: 0;
    border-radius: 1rem;
    max-height: min(40svh, 24rem);
  }
  .home small {
    color: #495665;
    flex-shrink: 0;
    max-width: 42%;
  }
  .home a:hover,
  .home [aria-selected='true'] a {
    background: #dce9ff;
  }
  .home .hint {
    color: #4a545a;
  }
  .home a {
    border-radius: 0.2rem;
  }
  @media (max-width: 760px), (max-aspect-ratio: 11/10) {
    .home a {
      min-height: 44px;
      font-size: 0.9rem;
      line-height: 1.3;
      padding: 0.4rem 0.65rem;
    }
    form.home {
      padding: 0.3rem 0.4rem;
    }
  }
</style>
