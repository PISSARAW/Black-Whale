<script lang="ts">
  import { onMount } from 'svelte'
  import { createReplayDirector } from '$lib/fighting/replayDirector'
  import FightReplayDirector from '$lib/components/fighting/FightReplayDirector.svelte'
  const director = createReplayDirector()
  let paused = true
  onMount(() => {
    const source = document.createElement('canvas')
    source.width = 640
    source.height = 360
    const gl = source.getContext('webgl')!
    let frame = 0
    function render(time: number) {
      gl.clearColor(0.9, 0.2 + 0.1 * Math.sin(time / 100), 0.1, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      director.draw(source)
      frame = requestAnimationFrame(render)
    }
    render(0)
    return () => {
      cancelAnimationFrame(frame)
      director.destroy()
    }
  })
</script>

{#if paused}<FightReplayDirector
    {director}
    canRecord
    language="fr"
    resume={() => (paused = false)}
  />
{:else}<button
    onclick={() => {
      director.end()
      paused = true
    }}>Pause</button
  >{/if}
