<script lang="ts">
  import type { Prince } from './model'
  let { prince, peers, politics }: { prince: Prince; peers: Prince[]; politics: boolean } = $props()
  // The seven pairs share a corridor. Odd and even doors face each other.
  const door = (rank: number) => [50 + 100 * Math.floor((rank - 1) / 2), rank % 2 ? 0 : 100]
  const origin = $derived(door(prince.rank))
</script>

{#snippet paths()}
  {#each peers as peer, i (peer.id)}
    {@const destination = door(peer.rank)}
    {@const track = 50 + 19 * (i - (peers.length - 1) / 2)}
    {@const conflict =
      politics &&
      prince.ties.some((t) => t.type === 'conflict' && [t.from, t.to].includes(peer.id))}
    <path
      d={'M' + origin.join(' ') + ' V' + track + ' H' + destination[0] + ' V' + destination[1]}
      class:conflict
      vector-effect="non-scaling-stroke"
    />
  {/each}
{/snippet}
<svg class="routes horizontal" viewBox="0 0 700 100" preserveAspectRatio="none" aria-hidden="true"
  >{@render paths()}</svg
>
<svg class="routes vertical" viewBox="0 0 100 700" preserveAspectRatio="none" aria-hidden="true"
  ><g transform="matrix(0 1 1 0 0 0)">{@render paths()}</g></svg
>
