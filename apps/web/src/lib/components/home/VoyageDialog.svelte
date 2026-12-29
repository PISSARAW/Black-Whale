<script lang="ts">
  import { base } from '$app/paths'
  import { locale } from '$lib/i18n'
  import { localizeHatsu } from '$lib/i18n/hatsu'
  import { activeHatsu, forcedZetsuUntil, hatsuPanelOpen } from '$lib/nen/hatsuState'
  import VoyageHatsu from './VoyageHatsu.svelte'
  import { voyageCopy } from './voyageCopy'

  let {
    open = $bindable(false),
    choosing = $bindable(false),
  }: { open?: boolean; choosing?: boolean } = $props()
  let mode = $state<'film' | 'hatsu'>('film')
  let dialog: HTMLDialogElement
  let player: HTMLVideoElement
  let trigger: HTMLElement | null = null
  const copy = $derived(voyageCopy[$locale])
  const active = $derived($activeHatsu ? localizeHatsu($activeHatsu, $locale) : null)
  const media = `${base}/voyage/la-traversee`

  export function show(next: 'film' | 'hatsu') {
    trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (next === 'hatsu' && !$activeHatsu && !$forcedZetsuUntil) {
      choose()
      return
    }
    openDialog(next)
  }

  function openDialog(next: 'film' | 'hatsu') {
    mode = next
    dialog.showModal()
    open = true
    if (next === 'film') {
      if (!player.getAttribute('src')) player.src = `${media}.mp4`
      void player.play().catch(() => {})
    }
  }

  function choose() {
    if (dialog.open) dialog.close()
    choosing = true
    hatsuPanelOpen.set(true)
  }

  $effect(() => {
    if (!choosing || $hatsuPanelOpen) return
    choosing = false
    if ($activeHatsu) openDialog('hatsu')
    else trigger?.focus()
  })

  function closed() {
    player.pause()
    mode = 'film'
    open = false
    trigger?.focus()
  }
</script>

<dialog bind:this={dialog} onclose={closed} aria-labelledby="traversee-title" data-hatsu-pass>
  <div class="heading">
    <h2 id="traversee-title">{mode === 'film' ? copy.title : (active?.name ?? copy.hatsu)}</h2>
    <form method="dialog">
      <button type="submit">{copy.close}</button>
    </form>
  </div>
  <video
    bind:this={player}
    hidden={mode !== 'film'}
    class="film"
    controls
    playsinline
    preload="none"
    poster={`${media}-affiche.webp`}
  >
    <track
      kind="captions"
      src={`${media}.fr.vtt`}
      srclang="fr"
      label={copy.frenchCaptions}
      default={$locale === 'fr'}
    />
    <track
      kind="captions"
      src={`${media}.en.vtt`}
      srclang="en"
      label={copy.englishCaptions}
      default={$locale === 'en'}
    />
  </video>
  {#if mode === 'hatsu'}
    {#if $activeHatsu && active}
      {#key $activeHatsu.id}
        <VoyageHatsu profile={$activeHatsu} change={choose} />
      {/key}
    {:else if $forcedZetsuUntil}
      <p role="status">{copy.sealed}</p>
    {:else}
      <button type="button" onclick={choose}>{copy.change}</button>
    {/if}
  {/if}
</dialog>

<style>
  dialog {
    width: min(94vw, 1100px);
    max-width: none;
    max-height: 92dvh;
    padding: clamp(0.7rem, 2vw, 1.3rem);
    border: 1px solid var(--line-default);
    background: var(--surface-void);
    color: var(--text-primary);
    overflow: auto;
  }
  dialog::backdrop {
    background: #05080beb;
  }
  .heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.65rem;
  }
  h2 {
    margin: 0;
    font: 400 clamp(1.45rem, 3vw, 2.2rem)/1.1 var(--font-display);
  }
  button {
    min-height: 44px;
    padding: 0.5rem 0.8rem;
    border: 1px solid var(--line-default);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .film:not([hidden]) {
    display: block;
    width: 100%;
    max-height: 76dvh;
    aspect-ratio: 16 / 9;
    background: #05090e;
  }
</style>
