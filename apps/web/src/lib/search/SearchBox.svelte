<script lang="ts">
  import { page } from '$app/stores'
  import { goto } from '$app/navigation'
  import { link, locale } from '$lib/i18n'
  import { SiteSearchState } from './SiteSearchState.svelte'
  import { sectionOf, sections } from './sections'
  let { initial = '' }: { initial?: string } = $props()
  let query = $derived(initial)
  let active = $state(-1)
  let open = $state(false)
  const search = new SiteSearchState(false)
  const cap = $derived($page.data.spoilerFilter?.limit ?? null)
  const fr = $derived($locale === 'fr')
  const label = $derived(fr ? 'Rechercher' : 'Search')
  const matches = $derived(search.responseFor(query, $locale, cap)?.results.slice(0, 5) ?? [])

  $effect(() => {
    const value = query.trim(),
      language = $locale,
      limit = cap
    active = -1
    if (!open || value.length < 2) return
    const timeout = setTimeout(() => void search.run(value, language, limit), 300)
    return () => {
      clearTimeout(timeout)
      search.clear()
    }
  })
  function keys(event: KeyboardEvent) {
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
  }
</script>

<form
  role="search"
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
      void goto($link(selected.href))
    }
    open = false
  }}
  onfocusout={(e) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) open = false
  }}
>
  <input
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
    placeholder={fr ? 'Personnage, lieu, pouvoir, chapitre…' : 'Character, room, ability, chapter…'}
  />
  <button aria-label={label} type="submit"
    ><svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="M15 15L22 22" /></svg
    ></button
  >
  <ul id="bw-list" role="listbox" aria-label={label} hidden={!open || !matches.length}>
    {#each matches as item, i (item.id)}
      <li role="option" aria-selected={i === active} id={'bw-' + i}>
        <a href={$link(item.href)} tabindex="-1" onmousedown={(e) => e.preventDefault()}
          >{item.title}<small>{sections[sectionOf(item)][fr ? 1 : 0]}</small></a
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
  a:hover,
  [aria-selected='true'] a {
    background: #30404a;
  }
  small {
    color: #efd198;
  }
</style>
