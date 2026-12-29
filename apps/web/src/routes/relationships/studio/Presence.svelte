<script lang="ts">
  import { inks, type Peer } from './document'
  let { peers, fr }: { peers: Peer[]; fr: boolean } = $props()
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
  {peers.length + 1} <span>{fr ? 'en ligne' : 'online'}</span>
</span>

<style>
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
