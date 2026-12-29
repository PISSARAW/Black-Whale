<script lang="ts">
  import { inks, type Peer } from './document'
  import type { Gestures } from './gestures.svelte'
  let { peers, fr, g }: { g: Gestures; peers: Peer[]; fr: boolean } = $props()
  const editors = $derived(peers.filter((p) => p.frame && p.role !== 'viewer'))
  const viewers = $derived(peers.filter((p) => p.role === 'viewer').length)
  const title = $derived(
    fr
      ? 'Autres sessions en modification · ' +
          (peers.length - viewers) +
          ' — En lecture · ' +
          viewers
      : 'Other editors · ' + (peers.length - viewers) + ' — Viewers · ' + viewers,
  )
</script>

<span class="participants" {title} role="status" aria-label={title}>
  {#each peers.slice(0, 4) as peer (peer.slot)}
    <i style:background={peer.role === 'viewer' ? '#8294a0' : inks[2 + (peer.slot % 4)]}></i>
  {/each}
  {#if g.following}↗ {g.following}{:else}{peers.length + 1}
    <span>{fr ? 'en ligne' : 'online'}</span>{/if}
  {#if editors.length}
    <select
      aria-label={fr ? 'Suivre une personne' : 'Follow participant'}
      value={g.following ?? ''}
      onchange={(ev) => (g.following = Number(ev.currentTarget.value) || undefined)}
    >
      <option value="">{fr ? 'Vue personnelle' : 'My view'}</option>
      {#each editors as peer (peer.slot)}<option value={peer.slot}
          >{fr ? 'Suivre l’éditeur ' : 'Follow editor '}{peer.slot}</option
        >{/each}
    </select>
  {/if}
</span>

<style>
  .participants {
    position: relative;
  }
  .participants:has(select) {
    cursor: pointer;
    color: var(--blue);
  }
  select {
    position: absolute;
    inset: 0;
    width: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .participants {
    display: flex;
    align-items: center;
    font-size: 12px;
    gap: 3px;
    white-space: nowrap;
    padding-left: 8px;
    color: var(--dim);
  }
  i {
    display: block;
    width: 11px;
    height: 11px;
    border: 1px solid white;
    border-radius: 50%;
    margin-left: -6px;
  }
  @media (max-width: 780px) {
    .participants span,
    i:not(:first-child) {
      display: none;
    }
  }
</style>
