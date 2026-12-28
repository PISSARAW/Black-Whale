<script lang="ts">
  import { onMount } from 'svelte'
  import { changed, visible, rank } from './progress'
  export let ids: string[]
  export let fr: boolean
  let count = 0
  onMount(() => {
    const refresh = () => (count = visible(ids).length)
    refresh()
    window.addEventListener(changed, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(changed, refresh)
      window.removeEventListener('storage', refresh)
    }
  })
  $: level = rank(count, fr)
</script>

<p role="status">
  <strong>{level.label}</strong> · {count}
  {fr ? 'lieux réussis sur cet appareil' : 'places mastered on this device'}
  {#if level.goal}<progress
      value={count}
      max={level.goal}
      aria-label={fr ? 'Prochain rang' : 'Next rank'}
    ></progress>{fr ? 'Prochain rang à' : 'Next rank at'}
    {level.goal}{/if}
</p>

<style>
  progress {
    display: block;
    width: 100%;
    margin: 0.3rem 0;
    accent-color: #54b5a3;
  }
</style>
