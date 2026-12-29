<script lang="ts">
  import type { Investigation } from './journal.svelte'
  import Icon from './Icon.svelte'
  let { desk, fr }: { desk: Investigation; fr: boolean } = $props()
  let field: HTMLInputElement
  let root: HTMLDivElement
  let query = $state('')
  let selected = $state(0)
  let expanded = $state(false)
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
  const rows = $derived([
    ...desk.file.clues.map((c, i) => ({
      name: c.title,
      tag: (fr ? 'Chap. ' : 'Ch. ') + c.chapter,
      extra: c.detail,
      select: () => {
        desk.open('board')
        desk.focus = i
      },
    })),
    ...[...desk.file.people, ...desk.file.suspects].map((p) => ({
      name: p.name,
      tag: p.role,
      extra: '',
      select: () => {
        desk.open('board')
        desk.suspects = desk.file.suspects.some((v) => v.id === p.id)
        desk.inspect(p.id)
      },
    })),
    ...desk.file.plan.rooms
      .filter((r) => r.name)
      .map((r) => ({
        name: r.name,
        tag: desk.file.room,
        extra: '',
        select: () => {
          desk.room = r.key
          desk.open('plan')
        },
      })),
    ...desk.file.theories.map((h, i) => ({
      name: h.title,
      tag: fr ? 'Hypothèse' : 'Theory',
      extra: h.reasoning,
      select: () => {
        desk.open('compare')
        requestAnimationFrame(() => {
          const articles = document.querySelectorAll('.case-desk .compare article')
          articles[i]?.scrollIntoView({ block: 'center' })
        })
      },
    })),
  ])
  const results = $derived(
    rows.filter((r) =>
      normalize([r.name, r.tag, r.extra].join(' ')).includes(normalize(query.trim())),
    ),
  )
  const label = $derived(fr ? 'Rechercher dans ce dossier' : 'Search this case')
  const id = $props.id()
  function reset() {
    query = ''
    expanded = false
    selected = 0
    field.blur()
  }
  function choose(i: number) {
    const row = results[i]
    if (!row) return
    row.select()
    reset()
    if (window.matchMedia('(max-width:820px)').matches)
      document.querySelector('.case-desk .workspace')?.scrollIntoView({ block: 'start' })
  }
  function keyboard(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      reset()
      return
    }
    if (e.key === 'Enter') return choose(selected)
    if (!['ArrowDown', 'ArrowUp'].includes(e.key) || !results.length) return
    e.preventDefault()
    selected = (selected + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
    requestAnimationFrame(() =>
      document.getElementById(id + selected)?.scrollIntoView({ block: 'nearest' }),
    )
  }
</script>

<svelte:window
  onpointerdown={(e) => {
    if (expanded && !root.contains(e.target as Node)) reset()
  }}
/>
<div
  class="case-search"
  bind:this={root}
  onfocusout={(e) => {
    if (!root.contains(e.relatedTarget as Node)) expanded = false
  }}
>
  <Icon name="search" size={20} />
  <input
    type="search"
    bind:this={field}
    bind:value={query}
    aria-label={label}
    aria-expanded={expanded}
    aria-controls={id}
    role="combobox"
    autocomplete="off"
    aria-autocomplete="list"
    aria-activedescendant={expanded && results.length ? id + selected : undefined}
    onfocus={() => (expanded = true)}
    oninput={() => {
      expanded = true
      selected = 0
    }}
    onkeydown={keyboard}
    placeholder={label}
  />
  {#if expanded}
    <div class="matches" {id} role="listbox" aria-label={label}>
      {#each results as row, i (row)}
        <button
          id={id + i}
          role="option"
          aria-selected={selected === i}
          tabindex="-1"
          onpointerdown={(e) => e.preventDefault()}
          onclick={() => choose(i)}
        >
          <span>{row.name}</span><small>{row.tag}</small>
        </button>
      {:else}<p>{fr ? 'Aucun résultat dans ce dossier.' : 'No results in this case.'}</p>{/each}
    </div>
  {/if}
</div>
