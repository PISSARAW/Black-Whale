<script lang="ts">
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { t } from '$lib/i18n'
  import { mapState } from '$lib/state/mapState.svelte'
  let {
    panel,
    togglePanel,
    filterCount,
    trackingLabel,
    expanded = $bindable(),
    expandButton = $bindable(),
    routeLabel,
    canRoute,
  }: {
    panel: string | null
    togglePanel: (next: 'route' | 'filters' | 'tracking' | 'guide', event: MouseEvent) => void
    filterCount: number
    trackingLabel: string
    expanded: boolean
    expandButton: HTMLButtonElement | undefined
    routeLabel: string
    canRoute: boolean
  } = $props()
</script>

<div class="ship-actions">
  {#if canRoute}
    <button
      class="route-action"
      title={routeLabel}
      class:active={panel === 'route'}
      aria-expanded={panel === 'route'}
      aria-controls="ship-panel"
      onclick={(event) => togglePanel('route', event)}
    >
      <ShipIcon name="route" /><span>{routeLabel}</span>
    </button>
  {/if}
  <button
    aria-label={$t.ship.workspace.presences}
    title={$t.ship.workspace.presences}
    class:active={mapState.showEntities}
    aria-pressed={mapState.showEntities}
    onclick={() => (mapState.showEntities = !mapState.showEntities)}
  >
    <ShipIcon name="eye" /> <span>{$t.ship.workspace.presences}</span>
  </button>
  <button
    title={$t.ship.workspace.filters}
    class:active={panel === 'filters'}
    aria-expanded={panel === 'filters'}
    aria-controls="ship-panel"
    onclick={(event) => togglePanel('filters', event)}
  >
    <ShipIcon name="layers" />
    <span>{$t.ship.workspace.filters}</span>{#if filterCount}<span class="ship-count">
        {filterCount}
      </span>{/if}
  </button>
  <button
    class:active={panel === 'tracking'}
    class:tracking-active={mapState.trackedTargetKind !== 'reader'}
    aria-expanded={panel === 'tracking'}
    aria-controls="ship-panel"
    title={trackingLabel}
    onclick={(event) => togglePanel('tracking', event)}
  >
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="6" /><circle cx="10" cy="10" r="2" /><path
        d="M10 1v3m0 12v3M1 10h3m12 0h3"
      />
    </svg>
    <span>{$t.ship.workspace.tracking}</span>
  </button>
  <button
    aria-label={$t.ship.workspace.guide}
    title={$t.ship.workspace.guide}
    class:active={panel === 'guide'}
    aria-expanded={panel === 'guide'}
    aria-controls="ship-panel"
    onclick={(event) => togglePanel('guide', event)}
  >
    <ShipIcon name="guide" /><span>{$t.ship.workspace.guide}</span>
  </button>
  <button
    bind:this={expandButton}
    class="ship-expand"
    aria-label={expanded ? $t.ship.workspace.exitFocus : $t.ship.workspace.focus}
    title={expanded ? $t.ship.workspace.exitFocus : $t.ship.workspace.focus}
    aria-pressed={expanded}
    onclick={() => (expanded = !expanded)}
  >
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path
        d={expanded
          ? 'M7 2v5H2m16 0h-5V2M2 13h5v5m6 0v-5h5'
          : 'M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4'}
      />
    </svg>
  </button>
</div>
