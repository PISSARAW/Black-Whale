<script lang="ts">
  import { BASHO_HAIKU, BASHO_LINE, BASHO_TIMING } from '$lib/fighting/victory/bashoTrack'

  export let elapsed: number
  export let language: 'fr' | 'en'

  $: age = elapsed * 60
  $: writing = age >= BASHO_TIMING.writing + 36 && age < BASHO_TIMING.approach
  $: lineCount = 1 + Number(age >= 318) + Number(age >= 443)
</script>

{#if writing}
  <div class="haiku" data-basho-haiku>
    {#each BASHO_HAIKU[language].split('\n').slice(0, lineCount) as line (line)}
      <span>{line}</span>
    {/each}
  </div>
{:else if age >= BASHO_TIMING.quote && age < BASHO_TIMING.verdict}
  <p class="haiku quote" data-basho-line>{BASHO_LINE[language]}</p>
{/if}

<style>
  .haiku {
    position: absolute;
    bottom: 11%;
    left: 5%;
    right: 5%;
    display: grid;
    gap: 0.18em;
    text-align: center;
    color: #fbf3e6;
    font:
      italic 600 clamp(14px, 1.62vw, 26px)/1.22 Georgia,
      serif;
    text-shadow:
      0 2px 6px #000,
      0 0 18px #090806;
    pointer-events: none;
  }
  .quote {
    bottom: 12%;
    font-size: clamp(17px, 2vw, 32px);
  }
  @media (max-width: 600px) {
    .haiku {
      bottom: 17%;
    }
  }
</style>
