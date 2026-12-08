<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { locale } from '$lib/i18n'
  import { consumeEmperorTimeHour } from '$lib/nen/hatsuState'
  import { BUNGEE_STEP } from './bungeeSimulation'
  import { createHatsuBay } from '$lib/voyage/hatsu/baySimulation'
  import { metersFor, readMeter } from '$lib/voyage/hatsu/bayReadout'
  import type { Exercise } from '$lib/voyage/hatsu/catalogueTypes'
  import { blinkyTargets, type BlinkyTarget } from '$lib/voyage/hatsu/blinky'
  import { entityNames, type BayEntity } from '$lib/voyage/hatsu/bayEntities'
  import type { Marker } from '$lib/voyage/hatsu/bayPicking'
  import VoyageTargets from './VoyageTargets.svelte'
  import type { mountHatsuBay } from '$lib/voyage/hatsu/bayView'

  let { exercise, color }: { exercise: Exercise; color: string } = $props()
  const labels = {
    fr: {
      stage: 'Canot, sas et treuil de la baie de mise à l’eau',
      loading: 'Ouverture de la baie…',
      failed: 'Le rendu 3D est indisponible pour le moment.',
      reset: 'Recommencer',
      aim: 'Vise un objet ou un personnage de la baie. Clique ou touche pour utiliser ton Hatsu.',
      blinky:
        'Vise les débris accrochés à l’arrière du canot. Clique ou touche chacun pour l’aspirer.',
      vacuum: 'Blinky aspire le débris…',
      clear: 'Prise d’eau dégagée. Le canot récupère sa poussée.',
      target: 'Cible',

      cap: 'Cap',
      speed: 'Vitesse',
      actor: 'Équipage',
      relief: 'Relève',
      probe: 'Éclaireur',
      charge: 'Charge',
      prediction: 'Le tracé pointillé montre la trajectoire prévue sur dix secondes.',
      instruments: 'Instruments de bord',
      controls: 'Commandes de la manœuvre',
      cancel: 'Interrompre',
    },
    en: {
      stage: 'Lifeboat, gate and winch in the launch bay',
      loading: 'Opening the launch bay…',
      failed: 'The 3D view is currently unavailable.',
      reset: 'Reset',
      aim: 'Aim at any object or person in the bay. Click or tap to use your Hatsu.',
      blinky: 'Aim at the debris caught at the stern. Click or tap each piece to vacuum it.',
      vacuum: 'Blinky is vacuuming the debris…',
      clear: 'Intake clear. The lifeboat is regaining thrust.',
      target: 'Target',

      cap: 'Heading',
      speed: 'Speed',
      actor: 'Crew',
      relief: 'Relief',
      probe: 'Scout',
      charge: 'Charge',
      prediction: 'The dashed line shows the predicted course for the next ten seconds.',
      instruments: 'Instruments',
      controls: 'Manoeuvre controls',
      cancel: 'Interrupt',
    },
  }

  const copy = $derived(labels[$locale])
  const language = $derived($locale === 'fr' ? 0 : 1)
  const meters = $derived(metersFor(exercise))
  let game = untrack(() => createHatsuBay(exercise))
  let canvas: HTMLCanvasElement
  let view: ReturnType<typeof mountHatsuBay> | undefined
  let ready = $state(false)
  let failed = $state(false)
  let pending = $state.raw(game.pending)
  let interruptible = $state(false)
  let notice = $state.raw(game.notice)
  let values = $state({ heading: 0, speed: '0.0', meters: [] as string[], forecast: false })
  let charge = $state(0)
  let actors = $state({ crew: 0, relief: 0, probe: 0, size: 1 })
  let markers = $state.raw<Marker<string>[]>([])
  let hovered = $state<string>()
  let suction = $state(false)
  let clear = $state(false)
  let pointer: { x: number; y: number } | undefined
  let accumulator = 0
  let debtTime = 0

  function sync() {
    pending = game.pending
    interruptible = game.canCancel()
    notice = game.notice
    suction = Boolean(game.intake?.draw)
    clear = Boolean(game.intake?.clear)
    const { boat } = game.world
    values = {
      heading: Math.round(((((boat.yaw * 180) / Math.PI) % 360) + 360) % 360) % 360,
      speed: Math.hypot(boat.vx, boat.vz).toFixed(1),
      meters: meters.map((meter) => readMeter(meter, game)),
      forecast: game.forecast.length > 0,
    }
    actors = {
      crew: game.animated('crew'),
      relief: game.animated('relief'),
      probe: game.animated('probe'),
      size: game.animated('clearance'),
    }
    charge = game.animated('charge')
  }

  function reset() {
    game = createHatsuBay(exercise)
    accumulator = 0
    markers = []
    hovered = undefined
    sync()
  }

  function lost() {
    view?.dispose()
    view = undefined
    markers = []
    hovered = undefined
    failed = ready = true
  }

  function chargeEmperorTime(dt: number) {
    if (!game.emperorTime) return
    debtTime += dt
    if (debtTime < 1) return
    debtTime -= 1
    if (consumeEmperorTimeHour()) game.sealNen()
  }

  function labelTarget(id: string) {
    if (exercise.direct === 'blinky')
      return blinkyTargets[id as BlinkyTarget]?.[language] ?? copy.target
    return entityNames[id as BayEntity]?.[language] ?? copy.target
  }

  function useTarget(id: string) {
    if (!markers.some((marker) => marker.id === id)) return
    if (exercise.direct === 'blinky') game.vacuum(id as BlinkyTarget)
    else game.cast(id as BayEntity)
    sync()
  }

  function aimAt(event: PointerEvent) {
    pointer = { x: event.clientX, y: event.clientY }
    hovered = view?.pick(pointer.x, pointer.y)
  }

  function aimAway() {
    pointer = undefined
    hovered = undefined
  }

  function castAt(event: MouseEvent) {
    const id = view?.pick(event.clientX, event.clientY)
    if (id !== undefined) useTarget(id)
  }

  onMount(() => {
    let closed = false
    let frame = 0
    let last = 0
    let elapsed = 0
    let lastSync = -1
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('pointermove', aimAt)
    canvas.addEventListener('pointerleave', aimAway)
    canvas.addEventListener('click', castAt)
    sync()

    function animate(now: number) {
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
      last = now
      elapsed += dt
      accumulator += dt
      while (accumulator >= BUNGEE_STEP) {
        game.step()
        accumulator -= BUNGEE_STEP
      }
      chargeEmperorTime(dt)
      if (view) markers = view.render(game, elapsed)
      if (pointer) hovered = view?.pick(pointer.x, pointer.y)
      if (elapsed - lastSync > 0.075) {
        sync()
        lastSync = elapsed
      }
      frame = requestAnimationFrame(animate)
    }

    void import('$lib/voyage/hatsu/bayView')
      .then(({ mountHatsuBay }) => {
        if (closed) return
        view = mountHatsuBay(canvas, color)
        ready = true
      })
      .catch(() => {
        if (!closed) failed = ready = true
      })

    frame = requestAnimationFrame(animate)
    return () => {
      closed = true
      cancelAnimationFrame(frame)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('pointermove', aimAt)
      canvas.removeEventListener('pointerleave', aimAway)
      canvas.removeEventListener('click', castAt)
      view?.dispose()
    }
  })
</script>

<p class="feedback">{exercise.direct === 'blinky' ? copy.blinky : copy.aim}</p>
<div class="stage" class:failed>
  <canvas bind:this={canvas} aria-label={copy.stage} class:aimed={hovered !== undefined}></canvas>
  <VoyageTargets
    {markers}
    {hovered}
    label={labelTarget}
    use={useTarget}
    showRings={exercise.direct === 'blinky'}
  />
  {#if !ready}<p class="placeholder">{copy.loading}</p>{/if}
  {#if failed}<p class="placeholder" role="status">{copy.failed}</p>{/if}
  {#if ready}
    <div class="navigation" aria-label={copy.instruments}>
      <span>{copy.cap} <b>{values.heading}°</b></span>
      <span>{copy.speed} <b>{values.speed} m/s</b></span>
    </div>
  {/if}
</div>

<div class="readouts" aria-label={copy.instruments}>
  {#each meters as meter, index (meter.label[1])}
    <span>{meter.label[language]} <b>{values.meters[index] ?? '–'}</b></span>
  {/each}
  {#if charge > 0}<span>{copy.charge} <b>{Math.round(charge * 100)} %</b></span>{/if}
</div>
{#if actors.probe > 0 || actors.relief > 0 || actors.crew !== 0.5}
  <div class="route">
    <span>{copy.actor}</span>
    <div class="rail" aria-hidden="true">
      <i style:left={`${actors.crew * 100}%`} style:--scale={actors.size}></i>
      {#if actors.relief > 0}<i class="relief" style:left={`${actors.relief * 100}%`}></i>{/if}
      {#if actors.probe > 0}<i class="probe" style:left={`${actors.probe * 100}%`}></i>{/if}
    </div>
    {#if actors.relief > 0}<span class="legend-relief">{copy.relief}</span>{/if}
    {#if actors.probe > 0}<span class="legend-probe">{copy.probe}</span>{/if}
  </div>
{/if}

{#if values.forecast}
  <p class="feedback">{copy.prediction}</p>
{/if}
<div class="action-area">
  <div class="commands" role="group" aria-label={copy.controls}>
    {#if interruptible}
      <button
        type="button"
        onclick={() => {
          game.cancel()
          sync()
        }}>{copy.cancel}</button
      >
    {/if}
    <button class="reset" type="button" onclick={reset} disabled={!ready}>{copy.reset}</button>
  </div>
  <p class="feedback" role="status">
    {#if pending}{pending.action.label[language]}…
    {:else if notice}{notice[language]}
    {:else if suction}{copy.vacuum}
    {:else if clear}{copy.clear}
    {/if}
  </p>
</div>

<style>
  .stage {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    max-height: 51dvh;
    background: #070d15;
    overflow: hidden;
  }
  .stage.failed {
    max-height: 9rem;
  }
  canvas {
    width: 100%;
    height: 100%;
    display: block;
    cursor: crosshair;
    touch-action: manipulation;
  }
  canvas.aimed {
    cursor: pointer;
  }
  .navigation {
    position: absolute;
    pointer-events: none;
    top: 0.65rem;
    left: 0.65rem;
    display: flex;
    gap: 0.8rem;
    padding: 0.42rem 0.65rem;
    color: #e8dfd3;
    background: #081519de;
  }
  .placeholder {
    position: absolute;
    top: 40%;
    left: 1rem;
    right: 1rem;
    text-align: center;
  }
  .readouts,
  .route,
  .commands {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .readouts {
    margin-top: 0.55rem;
  }
  .readouts span {
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--line-default);
  }
  .navigation,
  .readouts,
  .route,
  .feedback {
    font-size: 0.82rem;
    font-variant-numeric: tabular-nums;
  }
  .route {
    align-items: center;
    margin-top: 0.55rem;
    padding-inline: 0.25rem;
  }
  .rail {
    position: relative;
    height: 2px;
    flex: 1;
    min-width: 5rem;
    margin-inline: 0.3rem;
    background: #51666b;
  }
  .rail i {
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%) scale(var(--scale, 1));
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #f3dbb3;
  }
  .rail .relief {
    background: #92decf;
  }
  .rail .probe {
    background: #f6a5d1;
  }
  .legend-relief {
    color: #92decf;
  }
  .legend-probe {
    color: #f6a5d1;
  }
  .feedback {
    margin: 0.45rem 0;
    color: var(--text-secondary);
  }
  .feedback {
    min-height: 1.15em;
  }
  button {
    min-height: 44px;
    padding: 0.42rem 0.7rem;
    border: 1px solid #667d83;
    background: #15252a;
    color: var(--text-primary);
    font: inherit;
    cursor: pointer;
  }
  .reset {
    border-color: var(--line-default);
    background: transparent;
  }
  button:disabled {
    opacity: 0.54;
    cursor: default;
  }
  @media (max-width: 600px) {
    .stage {
      aspect-ratio: 4 / 3;
    }
  }
</style>
