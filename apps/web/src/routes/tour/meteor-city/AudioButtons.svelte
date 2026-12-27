<script lang="ts">
  let {
    fr,
    audible,
    music,
    toggleMusic,
    on,
    voices,
    ambience,
  }: {
    fr: boolean
    audible: boolean
    music: boolean
    toggleMusic: (value: boolean) => void
    on: boolean
    voices: () => void
    ambience: (on: boolean) => void
  } = $props()
  function toggle() {
    ambience(!on)
  }
</script>

<button
  data-voices
  aria-pressed={audible}
  onclick={voices}
  title={fr ? 'Voix françaises' : 'English voices'}
  >{fr ? 'Voix' : 'Voices'} {audible ? '✓' : '＋'}</button
>
<button
  data-ambience
  aria-pressed={on}
  onclick={toggle}
  title={fr ? 'Bruits ambiants et pas' : 'Ambience and footsteps'}
  >{fr ? 'Ambiance' : 'Ambience'} {on ? '✓' : '＋'}</button
>

<button
  data-music
  aria-pressed={music}
  onclick={() => toggleMusic(!music)}
  title={fr ? 'Bande originale du film' : 'Film soundtrack'}
  >{fr ? 'Musique' : 'Music'} {music ? '✓' : '＋'}</button
>

<style>
  button {
    background: transparent;
    color: inherit;
    cursor: pointer;
    border: 1px solid #ffffff38;
    border-radius: 6px;
    padding: 0 0.55rem;
    height: 42px;
  }
  button[aria-pressed='true'],
  button:hover {
    color: var(--gold, #ffd700);
    border-color: currentColor;
  }
  @media (max-width: 800px) {
    button {
      height: 36px;
      padding: 0 0.36rem;
    }
  }
</style>
