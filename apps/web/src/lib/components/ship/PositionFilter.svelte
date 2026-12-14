<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import { mapState } from '$lib/state/mapState.svelte'
  import { displayName } from '$lib/utils/displayNames'
  import { positionCopy, positionVisual } from '../map/projection/worldFilter'
  import type { MapPresence } from '../map/markerProjection'

  let {
    positions,
    bodies,
    locations,
  }: {
    positions: MapPresence[] | null
    locations: { id: string; name: string }[]
    bodies: { id: string; label: string }[]
  } = $props()
  let copy = $derived(positionCopy[$locale])
  let places = $derived(new Map(locations.map((place) => [place.id, place.name])))
  let names = $derived(new Map(bodies.map((body) => [body.id, body.label])))
  let unplaced = $derived(positions?.filter((row) => !row.locationId) ?? [])
</script>

<section>
  <label>
    <input
      type="checkbox"
      checked={positions !== null}
      onchange={(event) => {
        mapState.positionFilter = event.currentTarget.checked ? 'ALL' : null
        mapState.showEntities = true
        mapState.closeExplainPanel()
      }}
    />
    {copy.toggle}
  </label>
  {#if positions}
    <select
      aria-label={$t.mapUi.certaintyLabel}
      bind:value={mapState.positionFilter}
      onchange={() => mapState.closeExplainPanel()}
    >
      {#each Object.entries(copy.labels) as [key, label] (key)}
        <option value={key}>{label}</option>
      {/each}
    </select>
    <p aria-live="polite">{positions.length ? copy.note : copy.empty}</p>
    {#if unplaced.length}
      <details>
        <summary>{copy.unmapped} ({unplaced.length})</summary>
        {#each unplaced as item (item.entityId)}
          {#if item.reconstruction}
            {@const visual = positionVisual(item.reconstruction, $locale)}
            {@const place =
              item.certainty === 'LAST_KNOWN' && item.reconstruction.locationId
                ? places.get(item.reconstruction.locationId)
                : null}
            <p>
              <strong
                >{displayName(names.get(item.entityId), $locale) || $t.map.unidentifiedIndividual} · {visual.label}{place
                  ? ' · ' + place
                  : ''}</strong
              ><br />{visual.detail}
            </p>
          {/if}
        {/each}
      </details>
    {/if}
  {/if}
</section>

<style>
  section {
    margin-bottom: 1.25rem;
  }
  label {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.8rem;
    color: var(--text-primary);
  }
  input {
    accent-color: var(--accent-gold-bright);
  }
  select {
    width: 100%;
    margin-top: 0.65rem;
    background: var(--surface-panel);
    color: var(--text-primary);
    border: 1px solid var(--line-strong);
    padding: 0.6rem;
    border-radius: 0.35rem;
    font-size: 0.8rem;
  }
  summary,
  label,
  select {
    cursor: pointer;
  }
  p,
  details {
    font-size: 0.75rem;
    line-height: 1.6;
    color: var(--text-secondary);
  }
  strong {
    color: var(--text-primary);
  }
</style>
