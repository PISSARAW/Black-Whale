<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { RouteAtlas } from '$lib/shipRoutes'
  import RouteEndpoint from './RouteEndpoint.svelte'
  import { maxStops } from './routeLink'
  let {
    stops,
    from,
    to,
    atlas,
    update,
  }: {
    stops: string[]
    from: string
    to: string
    atlas: RouteAtlas
    update: (values: string[]) => void
  } = $props()
  let adding = $state(false)
  let fr = $derived($locale === 'fr')
  function choose(index: number, key: string) {
    const changed = [...stops]
    changed[index] = key
    adding = false
    update(changed)
  }
  function remove(index: number) {
    if (index === stops.length) adding = false
    else update(stops.filter((_, i) => i !== index))
  }
</script>

{#each adding ? [...stops, ''] : stops as value, i (i)}
  <div class="stop">
    <RouteEndpoint
      title={(fr ? 'Escale ' : 'Stop ') + (i + 1)}
      places={atlas.places}
      {value}
      exclude={[from, to, ...stops.filter((_, j) => j !== i)]}
      choose={(key) => choose(i, key)}
    />
    <button
      aria-label={(fr ? 'Supprimer l’escale ' : 'Remove stop ') + (i + 1)}
      onclick={() => remove(i)}>×</button
    >
  </div>
{/each}
{#if !adding && stops.length < maxStops}
  <button class="add" onclick={() => (adding = true)}
    >+ {fr ? 'Ajouter une escale' : 'Add stop'}</button
  >
{/if}

<style>
  .stop {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 40px;
    align-items: center;
    gap: 0.25rem;
  }
  button {
    border: 0;
    background: none;
    min-height: 44px;
    color: var(--accent-gold-bright);
    cursor: pointer;
    font-size: 1.25rem;
  }
  .add {
    font-size: 0.83rem;
    margin: -0.35rem 0 0.25rem;
    padding: 0;
  }
  .add:hover {
    text-decoration: underline;
  }
</style>
