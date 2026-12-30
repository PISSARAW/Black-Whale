<script lang="ts">
  import { locale } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { passengerPhoto } from '$lib/photos'
  import { part, visibleCast } from './mapPeople'
  import { project, type Projection } from './mapFrame'
  import type { Track } from './track'
  import type { Stage } from './journeyReader'

  let {
    stage,
    observer,
    geometry,
    choices,
    follow,
    pause,
    active = $bindable(''),
  }: {
    stage: Stage
    observer?: string
    geometry: Projection
    choices: Track['choices']
    follow?: (id: string) => void
    pause?: () => void
    active?: string
  } = $props()
  let fr = $derived($locale === 'fr')
  let actors = $derived(visibleCast(stage, observer))
  let selected = $derived(actors.find((p) => p.characterId === active))
  let target = $derived(choices.find((p) => p.id === active)?.target.stage)
  let photo = $derived(active && passengerPhoto(active))
  let trigger: HTMLButtonElement | undefined
  function select(e: MouseEvent, id: string) {
    pause?.()
    trigger = e.currentTarget as HTMLButtonElement
    active = id === active ? '' : id
  }
  function close() {
    active = ''
    trigger?.focus({ preventScroll: true })
  }
  function escape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !active) return
    e.preventDefault()
    close()
  }
</script>

<svelte:window onkeydown={escape} />
{#each actors as actor (actor.characterId)}
  {@const pos = project(geometry, actor.at)}
  {@const id = actor.characterId}
  {#if pos.x > 0 && pos.x < geometry.width && pos.y > 0 && pos.y < geometry.height}
    <button
      class="person-pin"
      class:raised={actor.raised}
      class:documented={actor.source === 'panel'}
      style:left={pos.x + 'px'}
      style:top={pos.y + 'px'}
      style:--size={Math.min(36, Math.max(24, geometry.k * 1.08)) + 'px'}
      title={actor.name}
      aria-label={(fr ? 'Identifier ' : 'Identify ') + actor.name}
      aria-pressed={active === id}
      onclick={(e) => select(e, id)}
    ></button>
  {/if}
{/each}
{#if selected}
  <section class="witness" aria-label={selected.name} aria-live="polite">
    <div class="who">
      {#if photo}<img src={photo} alt="" />{/if}
      <div>
        <strong>{selected.name}</strong>
        <small
          >{selected.source === 'panel'
            ? fr
              ? 'Placement d’après le manga'
              : 'Based on a manga view'
            : fr
              ? 'Placement estimé'
              : 'Estimated position'}</small
        >
      </div>
      <button onclick={close} aria-label={fr ? 'Fermer le repère' : 'Close marker'}
        ><ShipIcon name="close" /></button
      >
    </div>
    <p>{part(selected, stage, fr)}</p>
    {#if target && follow}
      <button
        class="pick"
        onclick={() => {
          follow?.(active === observer ? '' : active)
          active = ''
        }}
      >
        <ShipIcon name="character" />
        {#if target !== stage}
          {fr ? 'Rejoindre' : 'Join'} {selected.name} · Ch. {target.chapter}
        {:else if active === observer}
          {fr ? 'Arrêter le suivi' : 'Stop following'}
        {:else}
          {fr ? 'Suivre' : 'Follow'} {selected.name}
        {/if}
      </button>
    {/if}
  </section>
{/if}

<style>
  .person-pin {
    position: absolute;
    width: var(--size);
    height: var(--size);
    border-radius: 50%;
    transform: translate(-50%, -50%);
    display: grid;
    place-items: center;
    z-index: 1;
  }
  .person-pin::before {
    content: '';
    border-radius: 50%;
    width: clamp(10px, 1.5cqw, 14px);
    aspect-ratio: 1;
    background: #edeada;
    border: 1px solid #142932;
  }
  .person-pin.raised::before {
    background: #ffc74e;
  }
  .person-pin.documented::before {
    border-radius: 2px;
    box-shadow: 0 0 0 1px #fff9;
  }
  .person-pin:is(:focus-visible, :hover, [aria-pressed='true'])::before {
    box-shadow:
      0 0 0 2px #122932,
      0 0 0 4px #f4c559;
  }
  .witness {
    position: absolute;
    bottom: 0.6rem;
    left: 0.6rem;
    z-index: 4;
    background: #09171df7;
    color: #efeee5;
    width: min(255px, calc(100% - 4.3rem));
    border: 1px solid #ffffff36;
    box-shadow: 0 4px 16px #03080966;
    border-radius: 0.45rem;
    padding: 0.65rem 0.8rem 0.35rem;
    font: 400 0.85rem/1.35 var(--font-sans);
    max-height: calc(100% - 1.2rem);
    overflow: auto;
  }
  .who,
  .witness .pick {
    display: flex;
    align-items: center;
    gap: 0.55rem;
  }
  .who img {
    width: 32px;
    height: 32px;
    object-fit: cover;
    background: #31434d;
    border-radius: 50%;
  }
  .who small {
    display: block;
    color: #aab8bf;
    font-size: 0.73rem;
  }
  .who button {
    margin-left: auto;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
  }
  .witness p {
    margin: 0.46rem 0;
    color: #dde2e4;
  }
  .witness .pick {
    color: #f3d37e;
    min-height: 34px;
    border-top: 1px solid #ffffff20;
    width: 100%;
    font-weight: 550;
  }
  .witness :global(svg) {
    width: 17px;
  }
</style>
