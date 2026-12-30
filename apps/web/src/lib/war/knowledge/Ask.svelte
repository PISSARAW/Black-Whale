<script lang="ts">
  import { tick } from 'svelte'
  import { nameOf, observer } from './types'
  import type { Inquiry } from './inquiry.svelte'
  import Icon from '../desk/Icon.svelte'
  import Face from './Face.svelte'
  let { book, change }: { book: Inquiry; change: (n: number) => void } = $props()
  const fr = $derived(book.fr)
  let input: HTMLInputElement
  let root: HTMLDivElement
  let open = $state(false)
  let index = $state(-1)
  const prompt = $derived(fr ? 'Personnage, fait ou question' : 'Character, fact or question')
  const suggestions = $derived.by(() => {
    const person = book.available.find((p) => !p.collective)
    const shared = book.data.facts.find((f) => f.edges.length > 1)
    const examples = []
    if (person)
      examples.push(
        fr
          ? 'Que sait ' + nameOf(person) + ' au chapitre ' + book.range.chapter + ' ?'
          : 'What does ' + nameOf(person) + ' know in chapter ' + book.range.chapter + '?',
      )
    if (shared) {
      const pair = [...new Set(shared.edges.map((e) => nameOf(e.actor)))]
      if (pair.length > 1)
        examples.push(
          fr ? 'Comparer ' + pair[0] + ' et ' + pair[1] : 'Compare ' + pair[0] + ' and ' + pair[1],
        )
      examples.push(shared.label)
    }
    if (book.data.reader.length) examples.push(fr ? 'Révélations du lecteur' : 'Reader only')
    return examples
  })
  const matches = $derived(book.result.hits.slice(0, 12))
  const count = $derived(book.search.trim() ? matches.length : suggestions.length)
  function close() {
    open = false
    index = -1
    input.blur()
  }
  function applyQuestion(q: string) {
    const { names, remaining, reader, secret } = book.result
    book.reset(true)
    book.setMode('pov')
    book.choose('')
    if (secret) book.shelf = 'secrets'
    if (remaining.length) {
      book.query = q
      return
    }
    const ids = names.map((w) => w.id)
    if (reader && book.data.reader.length) ids.push('reader')
    if (reader && ids.length < 2) book.shelf = 'reader'
    else if (ids.length === 1) book.choose(ids[0])
    else if (ids.length > 1) {
      book.cohort = ids.slice(0, 4)
      book.setMode('compare')
    }
  }
  function perform() {
    const q = book.search.trim()
    const { at } = book.result
    if (!q) return close()
    applyQuestion(q)
    close()
    book.search = ''
    if (at !== undefined && at !== book.range.chapter) change(at)
    else if (book.query && book.filtered.length) book.drawer = 'search'
  }
  function pick(n: number) {
    if (!book.search.trim()) {
      book.search = suggestions[n]
      perform()
      return
    }
    const item = matches[n]
    if (!item) return
    book.reset(true)
    book.jump(item)
    const at = book.result.at
    if (at !== undefined && at !== book.range.chapter) change(at)
    close()
    book.search = ''
  }
  function keys(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      close()
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      if (index >= 0) pick(index)
      else perform()
      return
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key) || !count) return
    e.preventDefault()
    const step = e.key === 'ArrowDown' ? 1 : -1
    index = index < 0 && step < 0 ? count - 1 : (index + step + count) % count
    void tick().then(() =>
      root.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }),
    )
  }
</script>

<div
  class="kw-ask"
  bind:this={root}
  onfocusout={(e) => {
    if (!root.contains(e.relatedTarget as Node)) open = false
  }}
>
  <Icon name="search" size={20} />
  <input
    type="search"
    bind:this={input}
    role="combobox"
    aria-controls="kw-results"
    aria-expanded={open}
    aria-activedescendant={index >= 0 ? 'kw-result-' + index : undefined}
    aria-label={prompt}
    placeholder={prompt}
    maxlength="120"
    autocomplete="off"
    bind:value={book.search}
    onfocus={() => {
      open = true
      index = -1
    }}
    oninput={() => {
      open = true
      index = -1
    }}
    onkeydown={keys}
  />
  {#if open}
    <div class="kw-suggestions" role="listbox" id="kw-results">
      {#if book.search.trim()}
        {#each matches as e, i (e.id)}
          {@const w = book.people.find((p) => p.id === observer(e))}
          <button
            role="option"
            aria-selected={index === i}
            id={'kw-result-' + i}
            onclick={() => pick(i)}
          >
            {#if w}<Face person={w} />{/if}
            <span>{e.label}<small>{w ? nameOf(w) : ''} · Ch. {e.chapter}</small></span>
          </button>
        {:else}
          <p>{fr ? 'Aucun résultat à ce chapitre.' : 'No results at this chapter.'}</p>
        {/each}
      {:else}
        {#each suggestions as label, i (label)}
          <button
            role="option"
            aria-selected={index === i}
            id={'kw-result-' + i}
            onclick={() => pick(i)}><Icon name="search" size={16} />{label}</button
          >
        {/each}
      {/if}
    </div>
  {/if}
</div>
