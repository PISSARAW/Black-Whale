<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { displayName } from '$lib/utils/displayNames'
  import type { StateRow } from '$lib/worldStates'

  import { stateStatus } from '$lib/worldStates'

  let { rows }: { rows: StateRow[] } = $props()
  let open = $state(false)
  let selected = $state('')
  let fr = $derived($locale === 'fr')
  let people = $derived.by(() => {
    const names = new Map(rows.map((row) => [row.slug, displayName(row.name, $locale)]))
    return [...names].sort((a, b) => a[1].localeCompare(b[1], $locale, { numeric: true }))
  })
  let current = $derived(people.some(([slug]) => slug === selected) ? selected : people[0]?.[0])
  let states = $derived(rows.filter((row) => row.slug === current))
</script>

{#if rows.length}
  <details bind:open>
    <summary>{fr ? 'État des personnages' : 'Character states'}</summary>
    {#if open}
      <label>
        {fr ? 'Personnage' : 'Character'}
        <select value={current} onchange={(event) => (selected = event.currentTarget.value)}>
          {#each people as [slug, name] (slug)}
            <option value={slug}>{name}</option>
          {/each}
        </select>
      </label>
      <dl aria-live="polite">
        {#each states as row (row)}
          <div>
            <dt>
              {fr ? row.labelFr : row.label}
              <span data-status={row.status}>{stateStatus[row.status][fr ? 0 : 1]}</span>
            </dt>
            <dd>
              {fr ? row.textFr : row.text}
              {#if row.sources.length}
                <ul aria-label="Sources">
                  {#each row.sources as source (source.href)}
                    <li><a href={$link(source.href)}>Ch. {source.chapter}</a></li>
                  {/each}
                </ul>
              {/if}
            </dd>
          </div>
        {/each}
      </dl>
    {/if}
  </details>
{/if}

<style>
  details {
    margin-block: 0.75rem;
    color: var(--text-secondary);
    font-size: 0.8rem;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  summary {
    padding-block: 0.65rem;
    color: var(--text-primary);
    font-weight: 600;
    cursor: pointer;
  }
  select {
    display: block;
    box-sizing: border-box;
    margin-top: 0.25rem;
    width: 100%;
    min-height: 2.75rem;
    padding: 0.5rem;
    border: 1px solid var(--line-strong);
    border-radius: 0.35rem;
    background: var(--surface-panel);
    color: var(--text-primary);
    cursor: pointer;
  }
  dl,
  dd,
  ul {
    margin: 0;
  }
  dl > div {
    padding-block: 0.7rem;
    border-bottom: 1px solid var(--line-strong);
  }
  dt,
  ul {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.25rem 0.65rem;
  }
  dt {
    justify-content: space-between;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 0.3rem;
  }
  span {
    font-size: 0.72rem;
    color: var(--text-secondary);
    font-weight: 500;
  }
  [data-status='CONFIRMED'] {
    color: #74dacc;
  }
  [data-status='PERSISTING'],
  a {
    color: var(--accent-gold-bright);
  }
  [data-status='CONFLICT'] {
    color: #f59b83;
  }
  ul {
    padding: 0;
    list-style: none;
  }
  a {
    display: inline-block;
    padding-block: 0.4rem;
    text-underline-offset: 0.15rem;
    font: 0.75rem var(--font-mono);
  }
  @media (pointer: coarse) {
    select {
      font-size: 1rem;
    }
    a {
      padding-block: 0.75rem;
    }
  }
</style>
