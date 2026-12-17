<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import { parallelCopy } from '$lib/reading/parallelCopy'
  import type { PageData } from './$types'
  import type { Scene } from './navigation'

  let {
    rows,
    items,
    jump,
  }: { rows: PageData['parallel']; items: Scene[]; jump: (id: string) => void } = $props()
  let copy = $derived(parallelCopy[$locale])
  let visible = $derived(new Map(items.map((item) => [item.event.publicId, item.event.id])))
  let lanes = $derived([...new Set(rows.flatMap((row) => row.groups.map((group) => group.id)))])
  let panel = $state<HTMLDetailsElement>()
  function go(id: string) {
    const target = visible.get(id)
    if (!target || !panel) return
    panel.open = false
    jump(target)
  }
</script>

{#if rows.some( (row) => row.groups.some( (group) => group.events.some( (event) => visible.has(event.id) ) ) )}
  <details bind:this={panel}>
    <summary>{copy.title}</summary>
    <p>
      {copy.aligned} · {$locale === 'fr'
        ? 'Les scènes ne sont pas forcément simultanées.'
        : 'Scenes may occur at different times.'}
    </p>
    {#each rows as row (row.chapter)}
      {#if row.groups.some((group) => group.events.some((event) => visible.has(event.id)))}
        <section>
          <strong>{$t.common.chapterShort(row.chapter)}</strong>
          <div class="lanes" style:--columns={lanes.length}>
            {#each row.groups as group (group.id)}
              {#if group.events.some((event) => visible.has(event.id))}
                <div class="lane" data-lane={group.id} style:--column={lanes.indexOf(group.id) + 1}>
                  <h3>{group.label}</h3>
                  {#each group.events as event (event.id)}
                    {#if visible.has(event.id)}
                      <button onclick={() => go(event.id)}>{event.title} →</button>
                    {/if}
                  {/each}
                </div>
              {/if}
            {/each}
          </div>
          {#each row.crossings as pair (pair.key)}
            {#if visible.has(pair.from.id) && visible.has(pair.to.id)}
              <div class="crossing">
                <small>{copy.crossing}</small>
                <button onclick={() => go(pair.from.id)}>{pair.from.title}</button>
                ↔
                <button onclick={() => go(pair.to.id)}>{pair.to.title}</button>
              </div>
            {/if}
          {/each}
        </section>
      {/if}
    {/each}
  </details>
{/if}

<style>
  details {
    max-width: 1180px;
    margin: 0 auto;
    color: var(--text-secondary);
  }
  summary,
  button {
    min-height: 44px;
    padding: 0.65rem 0;
    color: var(--accent-gold-bright);
    cursor: pointer;
  }
  summary {
    font-size: 0.92rem;
  }
  section {
    border-top: 1px solid var(--line-default);
    padding: 1rem 0;
  }
  strong,
  small {
    font: 0.8rem var(--font-mono);
    color: var(--accent-gold);
  }
  p {
    font-size: 0.9rem;
    margin-bottom: 1rem;
  }
  .lanes {
    display: grid;
    grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
    gap: 1rem;
    margin-top: 0.7rem;
  }
  .lane {
    grid-column: var(--column);
    padding-left: 1rem;
    border-left: 2px solid var(--accent-gold);
  }
  [data-lane='nen-classes'] {
    border-color: var(--accent-cyan);
  }
  [data-lane='mafia-war'] {
    border-color: var(--accent-alert);
  }
  h3 {
    margin: 0;
    color: var(--text-primary);
    font: 500 1.15rem var(--font-condensed);
  }
  button {
    display: block;
    background: none;
    border: none;
    text-align: left;
    font: inherit;
    color: var(--text-secondary);
  }
  button:hover,
  button:focus-visible {
    color: var(--accent-gold-bright);
    text-decoration: underline;
  }
  .crossing {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    flex-wrap: wrap;
  }
  @media (max-width: 670px) {
    .lanes {
      display: block;
    }
    .lane {
      margin-top: 0.7rem;
    }
  }
</style>
