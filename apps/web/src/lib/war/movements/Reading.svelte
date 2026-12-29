<script lang="ts">
  import { link } from '$lib/i18n'
  import { roomPhoto } from '$lib/photos'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import Face from './Face.svelte'
  import ControlIcon from './ControlIcon.svelte'
  import { roomImage, status, type Stop } from './model'
  let {
    current,
    fr,
    single,
    choose,
    color,
  }: {
    current: Stop
    fr: boolean
    single: boolean
    choose: (ids: string[]) => void
    color: (id: string) => string
  } = $props()
  let src = $derived(
    !current.door && (roomPhoto(roomImage(current.space)) ?? roomPhoto(current.space)),
  )
</script>

<div class="reading" class:photo={!!src} style:--ink-color={color(current.id)}>
  {#if src}{#key src}<img {src} alt="" />{/key}{/if}
  <div class="reading-text" aria-live="polite">
    <small
      >Ch. {current.chapter}{#if status(current, fr)}
        · {status(current, fr)}{/if}</small
    >
    <h2>{current.title}</h2>
  </div>
  <div class="actions">
    <a class="who" href={$link('/characters/' + current.id)}
      ><Face person={current} size={29} /><span>{current.name}</span><ControlIcon
        name="external"
      /></a
    >
    {#if !single}<button
        onclick={() => choose([current.id])}
        aria-label={fr ? 'Suivre' : 'Follow'}
        title={fr ? 'Suivre' : 'Follow'}><ShipIcon name="route" /></button
      >{/if}
    {#if current.pin}
      <a
        href={$link(
          '/ship?tier=' + current.pin.deck + '&location=' + encodeURIComponent(current.location),
        )}
        aria-label={fr ? 'Carte' : 'Map'}
        title={fr ? 'Ouvrir dans Ship' : 'Open in Ship'}><ShipIcon name="guide" /></a
      >
    {/if}
    {#if current.space && !current.door}
      <a
        href={$link('/tour?space=' + encodeURIComponent(current.space))}
        aria-label={fr ? 'Visiter' : 'Visit'}
        title={fr ? 'Visiter' : 'Visit'}
        ><ShipIcon name="eye" /><span>{fr ? 'Visiter' : 'Visit'}</span></a
      >
    {/if}
  </div>
</div>

<style>
  .reading {
    position: relative;
    isolation: isolate;
    display: grid;
    align-content: end;
    min-height: clamp(128px, 20dvh, 196px);
    padding: 1.15rem;
    gap: 0.9rem;
    background: linear-gradient(145deg, #244653, #0e2028 75%);
    border-radius: 1rem 1rem 0 0;
    overflow: hidden;
    flex: none;
  }
  .reading img,
  .reading::after {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -1;
  }
  .reading.photo::after {
    content: '';
    background:
      linear-gradient(180deg, #07151c1c 0%, #06131a88 35%, #0b1b23fa 97%),
      linear-gradient(90deg, #08101580, transparent);
  }
  small {
    color: var(--ink-color);
    font: 600 0.76rem/1.5 var(--font-mono);
    text-shadow: 0 1px 5px #000;
    letter-spacing: 0.04em;
  }
  h2 {
    color: #fffcf4;
    font-size: clamp(1.25rem, 1.7vw, 1.55rem);
    line-height: 1.12;
    letter-spacing: -0.03em;
    font-weight: 650;
    margin: 0.17rem 0 0;
    text-shadow: 0 1px 9px #000;
  }
  .actions,
  .actions > * {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
  }
  .actions > * {
    font-size: 0.8rem;
    font-weight: 620;
    white-space: nowrap;
    justify-content: center;
    min-height: 34px;
  }
  .actions > *:not(.who) {
    border-radius: 2rem;
    padding: 0.32rem 0.52rem;
    background: #1f313bb8;
    box-shadow: 0 0 0 1px #ffffff38;
    flex: none;
  }
  .actions .who {
    margin-right: auto;
    gap: 0.55rem;
    padding-left: 2px;
    color: var(--ink-color);
  }
  .who span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .who :global(svg) {
    width: 14px;
    flex: none;
  }
  .actions > *:hover {
    color: var(--gold);
  }
  @media (max-width: 760px), (max-height: 730px) {
    .reading {
      padding: 0.8rem 1rem;
      gap: 0.6rem;
      min-height: 114px;
    }
    h2 {
      font-size: 1.14rem;
    }
    .actions > * {
      min-height: 32px;
    }
  }
  @media (max-width: 760px) {
    .reading {
      padding-top: 1.1rem;
    }
    .reading-text {
      padding-right: 72px;
    }
  }
  @media (max-width: 390px) {
    .actions a:not(.who) span {
      display: none;
    }
  }
</style>
