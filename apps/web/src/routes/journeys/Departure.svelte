<script lang="ts">
  import Ship from '$lib/assets/maps/black-whale-overview.svelte'
  import { locale } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  let { mini, jump }: { mini: boolean; jump?: (i: number) => void } = $props()
  let fr = $derived($locale === 'fr')
</script>

<div class="section-view" class:mini>
  <div class="drawing" inert aria-hidden="true"><Ship /></div>
  {#if !mini}
    <span>Black Whale 01</span>
    <button onclick={() => jump?.(1)}
      >{fr ? 'Chambre 1014' : 'Room 1014'}<ShipIcon name="arrow" /></button
    >
  {/if}
</div>

<style>
  .section-view {
    height: 100%;
    width: 100%;
    position: relative;
    background: radial-gradient(ellipse at 42% 52%, #1d3b47, #091923);
    overflow: hidden;
  }
  .drawing {
    height: 100%;
    width: 100%;
    pointer-events: none;
  }
  .drawing :global(svg) {
    width: 100%;
    height: 100%;
  }
  .drawing :global(.hull) {
    fill: #0a1c24;
    stroke: #e6c46e;
  }
  .drawing :global(.room) {
    fill: #275062;
    stroke: #99c3cb;
  }
  .drawing :global(.gap) {
    fill: #183641;
  }
  .drawing :global(.deck-rule) {
    stroke: #98bec6;
  }
  .drawing :global(.sea) {
    fill: #10252e;
  }
  .drawing :global(text) {
    display: none;
  }
  .mini .drawing :global(.room) {
    stroke-width: 3;
  }
  .mini .drawing :global(.hull) {
    stroke-width: 10;
  }
  .section-view span,
  .section-view button {
    position: absolute;
    background: #09161be8;
    color: #faf5eb;
    font: 500 0.83rem var(--font-sans);
    border-radius: 5px;
    left: 10px;
    padding: 0.6rem 0.72rem;
  }
  .section-view span {
    bottom: 10px;
  }
  .section-view button {
    left: 58%;
    transform: translateX(-50%);
    bottom: 69%;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    color: var(--accent-gold-bright);
    min-height: 38px;
    white-space: nowrap;
  }
  .section-view button::after {
    content: '';
    position: absolute;
    bottom: -9px;
    left: calc(50% - 5px);
    height: 10px;
    width: 10px;
    border: 2px solid #182229;
    border-radius: 50%;
    background: #ffcf63;
    box-shadow: 0 0 0 4px #f6cc6350;
  }
</style>
