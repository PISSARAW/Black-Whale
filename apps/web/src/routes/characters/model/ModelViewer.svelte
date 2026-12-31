<script lang="ts">
  import { onMount } from 'svelte'
  import { isApproximatePortrait } from '$lib/photos'
  import Icon from '../Icon.svelte'
  import Portrait from '../Portrait.svelte'
  import type { Palette } from '@black-whale/clash/presentation/collection'
  import type { Outfit, Subject } from './wardrobe'
  import type { createStage } from './stage'
  import '../styles/model.css'

  let { id, name, role, restricted, fr, close }: Subject & { name: string; close: () => void } =
    $props()
  let modal: HTMLDialogElement
  let canvas: HTMLCanvasElement
  let stage = $state.raw<ReturnType<typeof createStage>>()
  let tour = $state.raw<Outfit[]>([])
  let combat = $state.raw<Outfit[]>([])
  let hasCombat = $state(false)
  let loading = $state(false)
  let clash = $state(false)
  let palette = $state<Palette>('native')
  const choices = $derived(clash ? combat : tour)
  const solo = $derived(!hasCombat && choices.length <= 1)
  let current = $state(0)
  const palettes = $derived(choices[current]?.palettes ?? [])
  let failed = $state(false)
  let attempt = $state(0)
  let portrait = $state(false)
  const title = $derived(fr ? 'Modèle 3D' : '3D model')
  const clothes = $derived(fr ? 'Apparences' : 'Looks')
  const paletteNames = $derived({
    native: fr ? 'Origine' : 'Original',
    slate: fr ? 'Ardoise' : 'Slate',
    ivory: fr ? 'Ivoire' : 'Ivory',
  })
  const colour = (hex: number) => '#' + hex.toString(16).padStart(6, '0')
  onMount(() => {
    modal.showModal()
    const lost = () => {
      failed = true
    }
    canvas.addEventListener('webglcontextlost', lost)
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      modal.close()
    }
  })

  $effect(() => {
    const subject = { id, role, restricted, fr }
    const target = canvas
    const key = attempt
    let disposed = false
    let viewer: ReturnType<typeof createStage> | undefined
    failed = false
    loading = false
    hasCombat = false
    clash = false
    combat = []
    tour = []
    palette = 'native'
    current = 0
    portrait = false
    void import('./stage')
      .then(({ createStage, outfits, supportsClash }) => {
        if (disposed || key !== attempt) return
        tour = outfits(subject)
        hasCombat = supportsClash(subject)
        viewer = createStage(target)
        viewer.show(tour[0])
        stage = viewer
      })
      .catch(() => {
        if (!disposed) failed = true
      })
    return () => {
      disposed = true
      viewer?.dispose()
      stage = undefined
    }
  })
  async function switchModel(next: boolean) {
    const viewer = stage
    if (!viewer || next === clash || loading) return
    const key = choices[current].key
    loading = true
    try {
      if (next && !combat.length) {
        const { clashOutfits } = await import('./clash')
        if (stage !== viewer) return
        combat = clashOutfits({ id, role, restricted, fr })
      }
      clash = next
      const index = choices.findIndex((choice) => choice.key === key)
      choose(Math.max(index, 0))
    } catch {
      if (stage === viewer) failed = true
    } finally {
      if (stage === viewer) loading = false
    }
  }
  function choose(index: number, colour: Palette = palette) {
    if (!stage) return
    try {
      const choice = choices[index]
      const available = choice.palettes?.some((item) => item.id === colour && !item.locked)
      stage.show(choice, available ? colour : 'native')
      palette = colour
      current = index
    } catch {
      failed = true
    }
  }
  function reset() {
    stage?.reset()
    portrait = false
  }
  function move(event: KeyboardEvent) {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => stage?.turn(-1),
      ArrowRight: () => stage?.turn(1),
      '+': () => stage?.zoom(1.25),
      '=': () => stage?.zoom(1.25),
      '-': () => stage?.zoom(0.8),
      Home: reset,
    }
    const action = actions[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }
  function backdrop(event: PointerEvent) {
    if (event.target !== modal) return
    const box = modal.getBoundingClientRect()
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      modal.close()
  }
</script>

<dialog
  class="bw-model"
  class:solo
  bind:this={modal}
  aria-labelledby="model-title"
  onclose={close}
  onpointerdown={backdrop}
  onkeydown={move}
>
  <header>
    <Portrait {id} {name} />
    <div>
      <h2 id="model-title">{name}</h2>
      <p>
        {title}{#if isApproximatePortrait(id)}
          · {fr ? 'Apparence indicative' : 'Approximate likeness'}{/if}
      </p>
    </div>
    <button
      type="button"
      class="bw-circle"
      aria-label={fr ? 'Fermer' : 'Close'}
      onclick={() => modal.close()}><Icon name="x" /></button
    >
  </header>
  <div class="model-content">
    <div class="model-left">
      <div class="model-frame" aria-busy={(!stage || loading) && !failed}>
        <canvas bind:this={canvas} aria-label={title + (fr ? ' de ' : ' of ') + name}></canvas>
        {#if failed}
          <div class="model-message" role="status">
            <Portrait {id} {name} />
            <p>
              {fr
                ? 'Impossible d’afficher le modèle 3D sur cet appareil.'
                : 'This device could not display the 3D model.'}
            </p>
            <button type="button" class="bw-textbtn" onclick={() => attempt++}
              >{fr ? 'Réessayer' : 'Retry'}</button
            >
          </div>
        {:else if !stage || loading}
          <div class="model-message" role="status">
            <Icon name="box" />{fr ? 'Chargement du modèle…' : 'Loading model…'}
          </div>
        {:else}
          <button
            type="button"
            class="model-turn prev"
            aria-label={fr ? 'Tourner à gauche' : 'Turn left'}
            onclick={() => stage?.turn(-1)}><Icon name="left" /></button
          >
          <button
            type="button"
            class="model-turn next"
            aria-label={fr ? 'Tourner à droite' : 'Turn right'}
            onclick={() => stage?.turn(1)}><Icon name="right" /></button
          >
        {/if}
      </div>
      <div class="model-commands" role="group" aria-label={fr ? 'Vue du modèle' : 'Model view'}>
        <button
          type="button"
          disabled={!stage || failed}
          aria-pressed={portrait}
          onclick={() => {
            portrait = !portrait
            stage?.focus(portrait)
          }}><Icon name="face" />{fr ? 'Visage' : 'Face'}</button
        >
        <span></span>
        <button
          type="button"
          disabled={!stage || failed}
          aria-label={fr ? 'Dézoomer' : 'Zoom out'}
          onclick={() => stage?.zoom(0.8)}><Icon name="minus" /></button
        >
        <button
          type="button"
          disabled={!stage || failed}
          aria-label={fr ? 'Zoomer' : 'Zoom in'}
          onclick={() => stage?.zoom(1.25)}><Icon name="plus" /></button
        >
        <button
          type="button"
          disabled={!stage || failed}
          aria-label={fr ? 'Réinitialiser la vue' : 'Reset view'}
          onclick={reset}><Icon name="reset" /></button
        >
      </div>
    </div>
    {#if !solo}
      <section class="model-options" aria-label={clothes}>
        {#if hasCombat}
          <div class="model-mode" role="group" aria-label={fr ? 'Rendu du modèle' : 'Model style'}>
            <button
              type="button"
              aria-pressed={!clash}
              disabled={loading || failed}
              onclick={() => switchModel(false)}>Tour</button
            >
            <button
              type="button"
              aria-pressed={clash}
              disabled={loading || failed}
              onclick={() => switchModel(true)}>Clash</button
            >
          </div>
        {/if}
        {#if choices.length > 1}
          <h3>{clothes} <small>{choices.length}</small></h3>
        {/if}
        <div class="model-looks">
          {#each choices as choice, i (choice.key)}
            <button
              type="button"
              aria-pressed={current === i}
              disabled={failed || loading || !stage}
              onclick={() => current !== i && choose(i)}
            >
              <span
                class="model-swatch"
                aria-hidden="true"
                style:--jacket={colour(choice.swatch.jacket)}
                style:--shirt={colour(choice.swatch.shirt)}
                style:--trim={colour(choice.swatch.accent)}
              ></span>
              <span>{choice.label}<small>{choice.source}</small></span>
              {#if current === i}<Icon name="check" />{/if}
            </button>
          {/each}
        </div>
        {#if palettes.length}
          <div
            class="model-colours"
            role="group"
            aria-label={fr ? 'Palette de combat' : 'Combat palette'}
          >
            {#each palettes as option (option.id)}
              <button
                type="button"
                disabled={option.locked || loading || failed}
                title={option.label}
                aria-pressed={palette === option.id}
                onclick={() => choose(current, option.id)}
              >
                {#if option.locked}<Icon name="lock" />{/if}{paletteNames[option.id]}
              </button>
            {/each}
          </div>
          {#if palettes.some((item) => item.locked)}
            <p class="model-reward">
              {fr
                ? 'Terminez « Protéger et tenir » dans Clash pour débloquer Ivoire.'
                : 'Complete “Protect and hold” in Clash to unlock Ivory.'}
            </p>
          {/if}
        {/if}
      </section>
    {/if}
  </div>
  {#if stage && !failed}
    <footer>
      {#if solo}<strong>{fr ? 'Tenue principale' : 'Main outfit'} · Black Whale</strong>{/if}
      <span>{fr ? 'Faites glisser pour tourner le modèle.' : 'Drag to rotate the model.'}</span>
    </footer>
  {/if}
</dialog>
