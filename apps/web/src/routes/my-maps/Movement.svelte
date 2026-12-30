<script lang="ts">
  import type { Editor } from './editor.svelte'
  import type { Replay } from './playback'
  let { editor, replay }: { editor: Editor; replay: Replay } = $props()
  const paths = $derived(replay.moves.flatMap((m) => m.paths).filter((p) => p.deck === editor.deck))
</script>

{#key [editor.time, editor.compare, editor.deck]}
  <svg class="travel" viewBox="0 0 1000 600" aria-hidden="true">
    {#each paths as { d }, i (i)}
      <path {d} fill="none" stroke="#11212b" stroke-width="5" />
      <path {d} fill="none" stroke="#ffda82" stroke-width="2.6" stroke-dasharray="6 4" />
      <circle r="7" stroke="#14232d" stroke-width="2" fill="#ffda82">
        <animateMotion path={d} dur="1.25s" fill="freeze" />
      </circle>
    {/each}
    {#each replay.moves as move (move.to.character)}
      {#if editor.compare !== null && move.from.deck === editor.deck}
        <circle
          class="start"
          cx={move.from.x}
          cy={move.from.y}
          r="23"
          stroke="#87ede3"
          stroke-width="3"
          fill="none"
          stroke-dasharray="3 3"
        />
      {/if}
    {/each}
    {#if replay.point?.deck === editor.deck}<circle
        class="end"
        cx={replay.point.x}
        cy={replay.point.y}
        r="26"
        stroke="#ffda82"
        stroke-width="3"
        fill="none"
      />{/if}
  </svg>
{/key}

<style>
  .travel {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  @media (prefers-reduced-motion: reduce) {
    circle:not(.start, .end) {
      display: none;
    }
  }
</style>
