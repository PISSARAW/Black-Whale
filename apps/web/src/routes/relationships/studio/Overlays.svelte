<script lang="ts">
  import type { Gestures } from './gestures.svelte'
  import { inks } from './document'
  let { g, fr }: { g: Gestures; fr: boolean } = $props()
  const edit = $derived(g.edit)
  const z = $derived(g.camera.zoom)
  const conflicts = $derived(edit.items.filter((i) => i.conflict))
  function focus() {
    const item = conflicts[0]
    edit.select(item.id)
    g.look({ x: item.x + item.w / 2, y: item.y + item.h / 2, w: item.w + 180, h: item.h + 240 })
  }
</script>

{#each edit.peers as peer (peer.slot)}
  {#if peer.cursor}
    <div
      class="peer"
      style:--paint={inks[2 + (peer.slot % 4)]}
      style:transform={'translate(' +
        (peer.cursor.x * z + g.camera.pan.x) +
        'px,' +
        (peer.cursor.y * z + g.camera.pan.y) +
        'px)'}
    >
      <svg width="19" height="22" viewBox="0 0 19 22" fill="currentColor"
        ><path d="M1 1L17 14L9 14L5 21Z" stroke="white" stroke-width="1.5" /></svg
      >
      <span>{fr ? 'Éditeur' : 'Editor'} {peer.slot}</span>
    </div>
  {/if}
{/each}
{#if conflicts.length && !g.presenting}
  <button class="versions" onclick={focus}
    >{fr ? 'Versions à vérifier' : 'Review versions'} · {conflicts.length}</button
  >
{/if}

<style>
  .peer {
    position: absolute;
    left: 50%;
    top: 50%;
    z-index: 1;
    pointer-events: none;
    color: var(--paint);
    transition: transform 90ms linear;
  }
  .peer span {
    display: block;
    color: white;
    background: var(--paint);
    font-size: 11px;
    font-weight: 550;
    padding: 2px 6px;
    border-radius: 3px;
    margin: -5px 0 0 10px;
    white-space: nowrap;
  }
  .versions {
    position: absolute;
    left: 12px;
    bottom: 82px;
    background: #fff2cf;
    color: #7e4800;
    border: 1px solid #e8c783;
    border-radius: 6px;
    font-size: 13px;
    padding: 6px 10px;
  }
  @media (max-width: 780px) {
    .versions {
      bottom: 128px;
    }
  }
</style>
