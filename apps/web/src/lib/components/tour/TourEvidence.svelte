<script lang="ts">
  import { onMount } from 'svelte'
  import { t, link } from '$lib/i18n'
  import type { Space } from '@black-whale/scene-kit/tour/types'
  import type { TierPlan } from '$lib/tour/blueprint'
  import { viewsForSpace } from '$lib/tour/mangaViews'
  import { evidenceInk } from '$lib/tour/canonEvidence'
  import type { createViewport } from '$lib/tour/canonViewport'
  let {
    space,
    plan,
    french,
    cap,
    close,
    capture,
  }: {
    space: Space
    plan: TierPlan
    french: boolean
    cap: number | null
    close: () => void
    capture: (() => Promise<Blob | null>) | null
  } = $props()
  const tr = (fr: string, en: string) => (french ? fr : en)
  let dialog: HTMLDialogElement
  let canvas = $state<HTMLCanvasElement>()
  let strict = $state(false)
  let selection = $state('')
  let angle = $state('')
  let photo = $state(''),
    reference = $state(''),
    error = $state('')
  let overlay = $state(false),
    opacity = $state(0.45),
    snapshot = $state(false)
  let viewport = $state.raw<ReturnType<typeof createViewport>>()
  let failed = $state(false)
  let generation = 0
  const items = $derived(
    [space, ...plan.structures.filter((s) => s.spaceId === space.id)].filter(
      (s) => !strict || s.provenance === 'panel',
    ),
  )
  const current = $derived(items.find((s) => s.id === selection) ?? items[0])
  const views = $derived(
    viewsForSpace(space.id).filter((v) => v.spaceId === space.id && v.chapter <= (cap ?? Infinity)),
  )
  const chosen = $derived(views.find((v) => v.id === angle))
  const localOnly = $derived(cap !== null)
  function release(url: string) {
    if (url) URL.revokeObjectURL(url)
  }
  async function loadReference(file?: File) {
    if (!file) return
    const token = ++generation
    error = ''
    const fail = () => {
      error = tr(
        'Choisissez une image PNG, JPEG ou WebP valide de 16 Mo maximum.',
        'Choose a valid PNG, JPEG or WebP up to 16 MB.',
      )
    }
    if (
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      file.size > 16 * 1024 * 1024
    )
      return fail()
    const url = URL.createObjectURL(file)
    const probe = new Image()
    probe.src = url
    try {
      await probe.decode()
    } catch {
      release(url)
      if (token === generation) fail()
      return
    }
    if (token !== generation) return release(url)
    release(reference)
    reference = url
  }
  onMount(() => {
    dialog.showModal()
    let alive = true
    capture?.()
      .then((blob) => {
        if (alive && blob) photo = URL.createObjectURL(blob)
      })
      .catch(() => {})
    return () => {
      alive = false
      generation++
      release(photo)
      release(reference)
    }
  })
  $effect(() => {
    const target = canvas,
      only = strict
    if (!target) return
    let alive = true
    let instance: ReturnType<typeof createViewport> | undefined
    import('$lib/tour/canonViewport')
      .then(({ createViewport }) => {
        if (!alive) return
        instance = createViewport(target, {
          plan,
          space,
          strict: only,
          select: (id) => (selection = id),
        })
        viewport = instance
      })
      .catch(() => {
        if (alive) failed = true
      })
    return () => {
      alive = false
      instance?.dispose()
      viewport = undefined
    }
  })
  $effect(() => {
    viewport?.aim(chosen)
  })
  $effect(() => {
    viewport?.focus(current?.id ?? '')
  })
  function reset() {
    angle = ''
    viewport?.aim()
  }
  function toggle() {
    strict = !strict
    selection = ''
    snapshot = false
    reset()
  }
</script>

<dialog bind:this={dialog} onclose={close} aria-labelledby="evidence-heading">
  <header>
    <div>
      <small
        >{tr('ATLAS DES SOURCES', 'SOURCE ATLAS')} · {french
          ? plan.tier.nameFr
          : plan.tier.name}</small
      >
      <h2 id="evidence-heading">{french ? space.nameFr : space.name}</h2>
    </div>
    <button onclick={() => dialog.close()}>{tr('Fermer', 'Close')} ×</button>
  </header>
  <div class="bar">
    <button aria-pressed={strict} onclick={toggle}>{tr('Canon strict', 'Strict canon')}</button>
    <button onclick={reset} disabled={snapshot}>{tr('Vue d’ensemble', 'Overview')}</button>
    {#if photo && !strict}<button aria-pressed={snapshot} onclick={() => (snapshot = !snapshot)}
        >{tr('Capture de la visite', 'Tour snapshot')}</button
      >{/if}
    {#if views.length}
      <select
        aria-label={tr('Angle de la planche', 'Panel angle')}
        bind:value={angle}
        disabled={snapshot}
      >
        <option value="">{tr('Angle de la planche', 'Panel angle')} · {views.length}</option>
        {#each views as v (v.id)}<option value={v.id}
            >Ch. {v.chapter}{v.pages ? ' · p. ' + v.pages : ''} · {french
              ? v.labelFr
              : v.label}</option
          >{/each}
      </select>
    {/if}
  </div>
  <div class="compare" class:split={reference && !overlay}>
    <div class="model">
      <canvas bind:this={canvas} aria-label={tr('Volumes de la salle', 'Room volumes')}></canvas>
      {#if snapshot}<img src={photo} alt={tr('Capture de la visite', 'Tour snapshot')} />
      {:else if failed}<p>
          {tr(
            'WebGL indisponible. Consultez les fiches ci-dessous.',
            'WebGL unavailable. See the records below.',
          )}
        </p>
      {:else if !items.length}<p>
          {tr(
            'Aucun volume directement attesté sur une planche.',
            'No volume directly documented in a panel.',
          )}
        </p>
      {/if}
    </div>
    {#if reference}<img
        class:layer={overlay}
        style:opacity={overlay ? opacity : 1}
        src={reference}
        alt={tr('Planche locale', 'Local panel')}
      />{/if}
  </div>
  <div class="legend">
    {#each Object.entries(evidenceInk) as [key, ink] (key)}
      <span style:color={ink}>● {$t.tour.provenance[key as keyof typeof evidenceInk]}</span>
    {/each}
  </div>
  <p>
    {strict
      ? tr(
          'Seuls les volumes classés « montré sur une planche » restent visibles.',
          'Only volumes marked as shown in a panel remain.',
        )
      : tr(
          'Faites tourner la maquette et sélectionnez un volume.',
          'Rotate the model and select a volume.',
        )}
    {tr(
      'Dimensions et faces cachées estimées. La visite reste inchangée.',
      'Dimensions and hidden faces are estimated. The walk is unchanged.',
    )}
  </p>
  <div class="bar">
    <label class="file"
      >{tr('Comparer une planche locale', 'Compare a local panel')}<input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onchange={(e) => {
          void loadReference(e.currentTarget.files?.[0])
          e.currentTarget.value = ''
        }}
      /></label
    >
    {#if reference}
      <button aria-pressed={overlay} onclick={() => (overlay = !overlay)}
        >{tr('Superposer', 'Overlay')}</button
      >
      {#if overlay}<input
          type="range"
          min="0"
          max="1"
          step=".01"
          bind:value={opacity}
          aria-label={tr('Opacité', 'Opacity')}
        />{/if}
      <button
        onclick={() => {
          generation++
          release(reference)
          reference = ''
          overlay = false
        }}>{tr('Retirer', 'Remove')}</button
      >
    {:else}<span>{tr('L’image reste sur votre appareil.', 'The image stays on your device.')}</span
      >{/if}
  </div>
  {#if error}<p role="alert">{error}</p>{/if}
  {#if current}
    <section>
      <div class="bar">
        <select
          aria-label={tr('Élément', 'Element')}
          value={current.id}
          onchange={(e) => (selection = e.currentTarget.value)}
        >
          {#each items as item (item.id)}<option value={item.id}
              >{french ? item.nameFr : item.name}</option
            >{/each}
        </select>
        <strong style:color={evidenceInk[current.provenance]}
          >{$t.tour.provenance[current.provenance]}</strong
        >
        {#if 'size' in current}<span
            >≈ {current.size[0]} × {current.size[1]} × {current.height} m</span
          >{/if}
      </div>
      <p>
        {localOnly
          ? tr(
              'Texte intégral masqué par votre limite de lecture.',
              'Full notes hidden by your reading limit.',
            )
          : french
            ? current.sourceFr
            : current.source}
      </p>
    </section>
  {/if}
  {#if chosen && !snapshot}<a
      href={$link('/tour') + '?world=free&mangaView=' + encodeURIComponent(chosen.id)}
      >{tr('Ouvrir cet angle dans la visite', 'Open this angle in the tour')} ↗</a
    >{/if}
  {#if !localOnly}
    <a
      class="history"
      href="https://github.com/PISSARAW/Black-Whale/blob/main/data/ship/canon-history.csv"
      target="_blank"
      rel="noreferrer">{tr('Historique des corrections', 'Revision history')} ↗</a
    >
  {/if}
</dialog>

<style>
  .history {
    display: block;
    margin-top: 12px;
    font-size: 12px;
  }
  dialog {
    width: min(1040px, 95vw);
    max-height: 92dvh;
    background: #10171e;
    color: #e8eef5;
    border: 1px solid #41505c;
    border-radius: 12px;
    padding: clamp(12px, 2vw, 24px);
    margin: auto;
    font-size: 14px;
    overflow: auto;
    overscroll-behavior: contain;
  }
  dialog::backdrop {
    background: #010509db;
  }
  header,
  .legend,
  .bar {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  header {
    justify-content: space-between;
  }
  header div {
    flex: 1;
  }
  h2 {
    font-size: clamp(18px, 3vw, 26px);
    font-weight: 650;
    line-height: 1.2;
  }
  small,
  a {
    color: #f5c46e;
    letter-spacing: 0.06em;
  }
  button,
  select,
  .file {
    position: relative;
    padding: 0.58rem 0.8rem;
    border: 1px solid #425466;
    background: #172330;
    border-radius: 6px;
    max-width: 100%;
    min-height: 42px;
    cursor: pointer;
  }
  button[aria-pressed='true'],
  button:hover,
  .file:focus-within {
    color: #071816;
    background: #69dfc3;
  }
  button:disabled {
    opacity: 0.55;
  }
  .bar {
    margin: 0.75rem 0;
  }
  .file {
    overflow: hidden;
    display: inline-flex;
    align-items: center;
  }
  .file input {
    position: absolute;
    inset: 0;
    opacity: 0;
    width: 100%;
    cursor: pointer;
  }
  .compare {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    background: #0a121b;
    border: 1px solid #334455;
    overflow: hidden;
    border-radius: 6px;
  }
  .split {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .model,
  img,
  canvas {
    height: clamp(245px, 44dvh, 530px);
    width: 100%;
    object-fit: contain;
    display: block;
  }
  .model {
    position: relative;
  }
  .model img,
  .model p,
  .layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .model img {
    background: #0a121b;
  }
  .model p {
    display: grid;
    place-items: center;
    padding: 1rem;
  }
  .legend {
    font-size: 12px;
    gap: 12px;
    margin: 12px 0;
  }
  p,
  .bar span {
    font-size: 13px;
    color: #b8c6d4;
    line-height: 1.55;
  }
  section {
    border-top: 1px solid #344351;
    margin-bottom: 12px;
  }
  @media (max-width: 620px) {
    .split {
      grid-template-columns: minmax(0, 1fr);
    }
    .split .model,
    .split img,
    .split canvas {
      height: 27dvh;
    }
    select {
      width: 100%;
    }
  }
</style>
