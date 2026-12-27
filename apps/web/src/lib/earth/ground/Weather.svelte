<script lang="ts">
  export let auto: boolean
  export let rain: boolean
  export let night: boolean
  export let fr: boolean
</script>

<button aria-pressed={auto} on:click={() => (auto = !auto)}
  >{fr ? 'Cycle météo' : 'Weather cycle'}</button
>
<button
  aria-pressed={!auto && night}
  on:click={() => {
    auto = false
    night = !night
  }}>{fr ? 'Nuit' : 'Night'}</button
>
<button
  aria-pressed={!auto && rain}
  on:click={() => {
    auto = false
    rain = !rain
  }}>{fr ? 'Brume' : 'Mist'}</button
>
