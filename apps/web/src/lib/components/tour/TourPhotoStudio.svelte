<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import { onDestroy } from 'svelte'
  import { initialShot, type Shot, type PhotoStudio } from '$lib/tour/photoStudio'
  let { studio, french }: { studio: PhotoStudio; french: boolean } = $props()
  let modal: HTMLDialogElement
  let preview: HTMLCanvasElement
  let shot = $state({ ...initialShot })
  let active = $state(false)
  let failed = $state(false)
  let busy = $state(false)
  let grid = $state(false)
  let frame = 0
  const fields: [keyof Shot, string, string, number, number, number][] = [
    ['zoom', 'Zoom', 'Zoom', 0.7, 3, 0.05],
    ['exposure', 'Exposition', 'Exposure', -2, 2, 0.1],
    ['pan', 'Rotation', 'Pan', -180, 180, 1],
    ['tilt', 'Inclinaison', 'Tilt', -85, 85, 1],
    ['roll', 'Roulis', 'Roll', -45, 45, 1],
    ['side', 'Latéral · m', 'Side · m', -2, 2, 0.05],
    ['lift', 'Hauteur · m', 'Height · m', -1, 1, 0.05],
    ['forward', 'Avancée · m', 'Forward · m', -2, 2, 0.05],
    ['blur', 'Flou', 'Blur', 0, 6, 0.25],
    ['focus', 'Mise au point · m', 'Focus · m', 0.25, 30, 0.25],
  ]
  function show() {
    document.exitPointerLock?.()
    studio.open()
    modal.showModal()
    active = true
  }
  function close() {
    cancelAnimationFrame(frame)
    if (active) studio.close()
    active = false
  }
  onDestroy(close)
  $effect(() => {
    if (!active) return
    const settings = { ...shot }
    frame = requestAnimationFrame(() => renderShot(settings))
    return () => cancelAnimationFrame(frame)
  })
  function renderShot(settings: Shot) {
    try {
      studio.draw(preview, settings, false)
      failed = false
    } catch {
      failed = true
    }
  }
  async function save() {
    busy = true
    try {
      const output = document.createElement('canvas')
      studio.draw(output, shot, true)
      const blob = await new Promise<Blob | null>((resolve) => output.toBlob(resolve, 'image/png'))
      if (!blob) throw Error('PNG')
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'black-whale.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    } catch {
      failed = true
    } finally {
      busy = false
    }
  }
</script>

<button type="button" class="gold" onclick={dialogTrigger(show)}
  >{french ? 'Mode photo' : 'Photo mode'}</button
>
<dialog bind:this={modal} onclose={close} aria-label={french ? 'Mode photo' : 'Photo mode'}>
  <header>
    <strong>{french ? 'Mode photo' : 'Photo mode'}</strong>
    <button type="button" onclick={() => modal.close()}
      >{french ? 'Retour à la visite' : 'Back to tour'} ×</button
    >
  </header>
  <div class="layout">
    <div class="view">
      <div class:grid>
        <canvas bind:this={preview} aria-label={french ? 'Aperçu' : 'Preview'}></canvas>
      </div>
    </div>
    <div class="controls">
      {#each fields as [key, fr, en, min, max, step] (key)}
        <label
          >{french ? fr : en}<output>{shot[key]}</output>
          <input type="range" {min} {max} {step} bind:value={shot[key]} />
        </label>
      {/each}
    </div>
  </div>
  {#if failed}<p role="alert">{french ? 'Capture indisponible' : 'Capture unavailable'}</p>{/if}
  <footer>
    <button type="button" aria-pressed={grid} onclick={() => (grid = !grid)}
      >{french ? 'Grille' : 'Grid'}</button
    >
    <button type="button" onclick={() => (shot = { ...initialShot })}
      >{french ? 'Réinitialiser' : 'Reset'}</button
    >
    <button type="button" class="gold" disabled={busy} onclick={save}
      >{french ? 'Exporter' : 'Export'} PNG · 1920 px</button
    >
  </footer>
</dialog>

<style>
  dialog {
    position: fixed;
    inset: 0;
    margin: auto;
    background: #101316;
    color: #f7f3e8;
    border: 1px solid #625434;
    border-radius: 8px;
    padding: 14px;
    width: min(1140px, 96vw);
    max-height: 96dvh;
    overflow: auto;
    max-width: 96vw;
    font-size: 14px;
  }
  dialog::backdrop {
    background: #030507ee;
  }
  .layout {
    display: grid;
    grid-template-columns: 1fr 236px;
    gap: 14px;
    margin: 12px 0;
  }
  .view {
    background: #060809;
    display: grid;
    place-items: center;
    min-width: 0;
  }
  .view > div {
    position: relative;
    max-width: 100%;
  }
  canvas {
    display: block;
    max-height: 64dvh;
    max-width: 100%;
    width: auto;
    height: auto;
  }
  .grid:after {
    content: '';
    position: absolute;
    inset: 33.333%;
    box-shadow: 0 0 0 1px #fff8;
  }
  .grid:before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(to right, transparent calc(100% - 1px), #ffffff66 0) 0 0/33.333% 100%,
      linear-gradient(transparent calc(100% - 1px), #ffffff66 0) 0 0/100% 33.333%;
  }
  .controls {
    overflow: auto;
    max-height: 64dvh;
    padding: 0 8px;
  }
  label {
    display: block;
    font-size: 13px;
    margin: 4px 0;
  }
  output {
    float: right;
    color: #f1ce7b;
    font-variant-numeric: tabular-nums;
  }
  input {
    display: block;
    width: 100%;
    accent-color: #e5bc59;
    height: 25px;
  }
  header,
  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    flex-wrap: wrap;
  }
  button {
    border: 1px solid #565649;
    color: #fff9eb;
    background: #171b20;
    border-radius: 5px;
    padding: 8px 12px;
    min-height: 40px;
    font-size: 13px;
  }
  .gold,
  button[aria-pressed='true'] {
    color: #171409;
    background: #edce82;
    font-weight: 600;
  }
  @media (max-width: 720px) {
    .layout {
      grid-template-columns: 1fr;
    }
    .controls {
      max-height: 28dvh;
    }
    .view canvas {
      max-height: 35dvh;
    }
    button {
      padding: 7px;
      font-size: 12px;
    }
  }
</style>
