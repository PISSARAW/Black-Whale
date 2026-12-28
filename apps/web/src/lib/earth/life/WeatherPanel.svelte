<script lang="ts">
  import Weather from '../ground/Weather.svelte'
  import type { settings } from './settings'
  export let controls: ReturnType<typeof settings>
  export let fr: boolean
</script>

<Weather {fr} bind:auto={$controls.auto} bind:night={$controls.night} bind:rain={$controls.rain} />
