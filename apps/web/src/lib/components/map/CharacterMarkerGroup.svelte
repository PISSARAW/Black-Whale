<script lang="ts">
  import { passengerPhoto, isApproximatePortrait } from '$lib/photos'
  import { characterDetails } from './markerDetails'
  import { mapState } from '$lib/state/mapState.svelte'
  import { t } from '$lib/i18n'
  import type { MarkerGroup } from './markerGroups'
  import { markerInitials } from './markerGroups'

  let {
    group,
    compact = false,
    small = false,
  }: { group: MarkerGroup; compact?: boolean; small?: boolean } = $props()
  let open = $state(false)
  let dialog: HTMLDialogElement
  const heading = $derived.by(() => {
    const first = group.markers[0]
    if (compact) return first?.tierLabel || $t.perspectiveUi.outsideTier
    return group.markers.every((m) => m.locationId === first?.locationId)
      ? first?.locationLabel || $t.perspectiveUi.unspecifiedLocation
      : $t.mapUi.presenceList
  })
  function portrait(marker: MarkerGroup['markers'][number]) {
    const slug = marker.profileSlug
    if (!slug || slug !== marker.characterSlug || isApproximatePortrait(slug)) return
    return passengerPhoto(slug)
  }
  let photo = $derived(group.markers.length === 1 ? portrait(group.markers[0]) : undefined)
  // Use exactly the identities that the current observer may see in the list.
  let faces = $derived.by(() => {
    const photos: string[] = []
    if (group.markers.length < 2) return []
    for (const marker of group.markers) {
      const src = portrait(marker)
      if (src && !photos.includes(src)) photos.push(src)
      if (photos.length === (compact || small ? 1 : 2)) break
    }
    return photos
  })
  let touchHandled = false
  let touchReset: ReturnType<typeof setTimeout> | undefined
  let label = $derived(markerInitials(group.markers[0]?.perceivedIdentity || ''))

  function show(marker: MarkerGroup['markers'][number]) {
    dialog.close()
    mapState.openExplainPanel(characterDetails(marker, $t))
  }

  function activate() {
    if (group.markers.length === 1 && group.markers[0]) show(group.markers[0])
    else {
      open = true
      dialog.showModal()
    }
  }

  function keepTouchFromPanning(event: PointerEvent) {
    if (event.pointerType === 'touch') event.stopPropagation()
  }

  function runTouchAction(event: PointerEvent, action: () => void) {
    if (event.pointerType !== 'touch') return
    event.preventDefault()
    event.stopPropagation()
    touchHandled = true
    action()
    clearTimeout(touchReset)
    touchReset = setTimeout(() => (touchHandled = false), 400)
  }

  function runClickAction(action: () => void) {
    if (touchHandled) {
      touchHandled = false
      clearTimeout(touchReset)
      return
    }
    action()
  }
</script>

<div
  class="marker-group"
  class:compact
  class:small
  data-follow-target={group.markers.some((m) => m.isFollowTarget) ? 'true' : undefined}
  data-certainty={group.certainty}
  style={`left:${group.x}%;top:${group.y}%;--marker-color:${group.color};`}
>
  <button
    type="button"
    class="group-badge"
    class:portraits={faces.length > 0}
    class:crowd={group.markers.length > 1}
    aria-haspopup={group.markers.length > 1 ? 'dialog' : undefined}
    aria-expanded={group.markers.length > 1 ? open : undefined}
    aria-label={$t.mapUi.presenceGroup(group.markers.length, heading)}
    onpointerdown={keepTouchFromPanning}
    onpointerup={(event) => runTouchAction(event, activate)}
    onclick={() => runClickAction(activate)}
  >
    {#if photo}<img
        src={photo}
        alt={group.markers[0].perceivedIdentity}
        width="30"
        height="30"
      />{:else if group.markers.length > 1}{#if faces.length}
        {#each faces as src (src)}<img {src} alt="" width="28" height="28" />{/each}
      {:else}<svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
          <circle cx="6" cy="5" r="3" /><path
            d="M.8 14v-1a5.2 5.2 0 0 1 10.4 0v1Zm9-12a3 3 0 0 1 0 6 4.5 4.5 0 0 0 0-6Zm1 7a4.5 4.5 0 0 1 4.4 4.5H13A7 7 0 0 0 10.8 9Z"
          />
        </svg>{/if}<span class="total"><span class="times">×</span>{group.markers.length}</span
      >{:else}{label}{/if}
  </button>
  <dialog
    class="group-dialog"
    bind:this={dialog}
    aria-label={heading}
    onclose={() => (open = false)}
  >
    {#if open}
      <section class="group-list" aria-label={$t.mapUi.presenceList}>
        <header>
          <strong>{heading}</strong>
          <button type="button" aria-label={$t.common.close} onclick={() => dialog.close()}>
            ×
          </button>
        </header>
        {#each group.markers as marker (marker.id)}
          {@const image = portrait(marker)}
          <button
            type="button"
            class="person"
            onpointerdown={keepTouchFromPanning}
            onpointerup={(event) => runTouchAction(event, () => show(marker))}
            onclick={() => runClickAction(() => show(marker))}
          >
            <span
              >{#if image}<img
                  src={image}
                  alt=""
                  width="30"
                  height="30"
                  loading="lazy"
                />{:else}{markerInitials(marker.perceivedIdentity)}{/if}</span
            >
            <span>
              <strong>{marker.perceivedIdentity}</strong><small>
                {[marker.locationLabel, marker.temporalLabel].filter(Boolean).join(' · ')}
              </small>
            </span>
          </button>
        {/each}
      </section>
    {/if}
  </dialog>
</div>

<style>
  img {
    border-radius: 50%;
    object-fit: cover;
    object-position: center 32%;
    display: block;
    width: 30px;
    height: 30px;
  }
  .group-badge:has(img) {
    height: auto;
    padding: 1px;
  }

  .marker-group {
    position: absolute;
    z-index: 8;
    transform: translate(-50%, -50%);
    pointer-events: auto;
  }
  .marker-group:is([data-certainty='PROBABLE'], [data-certainty='POSSIBLE']) .group-badge {
    border-style: dashed;
  }
  .marker-group:is([data-certainty='UNKNOWN'], [data-certainty='LAST_KNOWN']) .group-badge {
    border-style: dotted;
  }
  .group-badge:hover,
  .marker-group[data-follow-target] .group-badge {
    outline: 2px solid var(--accent-gold-bright);
    outline-offset: 2px;
  }
  .group-badge {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.18rem;
    min-width: 1.75rem;
    height: 1.75rem;
    padding-inline: 0.3rem;
    border: 1.5px solid var(--marker-color);
    border-radius: 50%;
    background: #10232b;
    color: #fffaf0;
    box-shadow: 0 1px 5px #000a;
    font: 600 0.77rem/1 var(--font-sans);
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    touch-action: manipulation;
  }
  .group-badge.crowd {
    border: 0;
    border-radius: 1.1rem;
    padding: 0 0.36rem;
  }
  .group-badge.portraits {
    padding: 0 0.5rem 0 0;
    height: 34px;
    background: transparent;
    gap: 0;
    box-shadow: none;
    filter: drop-shadow(0 1px 2px #04131bbd);
  }
  .portraits img {
    box-sizing: border-box;
    border: 1.5px solid var(--marker-color);
    background: #19333e;
    box-shadow: 0 0 0 1.5px #0e2028;
  }
  .portraits img + img {
    margin-left: -0.57rem;
  }
  .portraits .total {
    position: absolute;
    inset: auto 0 -2px auto;
    display: grid;
    place-items: center;
    padding: 0 0.22rem;
    min-width: 1.13rem;
    height: 1.13rem;
    border-radius: 1rem;
    color: #0a1a1e;
    background: var(--marker-color);
    border: 1.5px solid #0a1a1e;
    font: 750 0.68rem/1 var(--font-sans);
  }
  .marker-group:not([data-certainty='CONFIRMED']) .portraits img {
    border-style: dashed;
  }
  .crowd svg {
    color: var(--marker-color);
  }
  .times {
    position: absolute;
    clip-path: inset(50%);
  }
  .small .group-badge img {
    width: 23px;
    height: 23px;
  }
  .small .group-badge.portraits {
    height: 28px;
    padding-right: 0.6rem;
  }
  .small .group-badge::before {
    content: '';
    position: absolute;
    inset: -4px;
  }
  .small .portraits .total {
    min-width: 1rem;
    height: 1rem;
    font-size: 0.62rem;
  }
  .compact .crowd:not(.portraits) {
    height: 1.55rem;
  }
  .marker-group:not([data-certainty='CONFIRMED']) .crowd:not(.portraits) {
    border-bottom: 2px dashed var(--marker-color);
  }
  .compact .group-badge.portraits {
    background: #182f39;
    border: 1px solid #496572;
    height: 31px;
    padding: 0 0.52rem 0 0;
    gap: 0.4rem;
    filter: none;
    color: #f8f6e8;
  }
  .compact .portraits img {
    width: 28px;
    height: 28px;
    object-position: center 30%;
  }
  .compact .portraits .total {
    position: static;
    background: none;
    color: inherit;
    border: 0;
    padding: 0;
    font-size: 0.74rem;
    min-width: 0.75rem;
  }
  .compact .group-badge::after {
    content: '';
    position: absolute;
    inset: -5px;
  }
  .group-badge:focus-visible {
    outline: 2px solid var(--accent-gold-bright);
    outline-offset: 3px;
  }
  .group-dialog::backdrop {
    background: #04080a80;
  }
  .group-dialog {
    position: fixed;
    margin: auto;
    color: var(--text-primary);
    width: min(22rem, calc(100vw - 2rem));
    max-height: min(28rem, 75dvh);
    overflow-y: auto;
    overscroll-behavior: contain;
    pointer-events: auto;
    border: 1px solid var(--line-strong);
    border-radius: 0.55rem;
    padding: 0.45rem;
    background: var(--surface-panel);
    box-shadow: 0 14px 35px rgba(0, 0, 0, 0.45);
  }
  .group-list header {
    position: sticky;
    top: 0;
    background: var(--surface-panel);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    padding: 0.2rem 0.3rem 0.45rem;
    color: var(--text-primary);
  }
  .group-list header button {
    width: 2.75rem;
    height: 2.75rem;
    border: 0;
    background: transparent;
    color: var(--text-secondary);
    cursor: pointer;
  }
  .person {
    display: flex;
    width: 100%;
    min-height: 44px;
    align-items: center;
    gap: 0.6rem;
    border: 0;
    border-top: 1px solid var(--line);
    padding: 0.4rem;
    background: transparent;
    color: var(--text-secondary);
    text-align: left;
    cursor: pointer;
    touch-action: manipulation;
  }
  .person > span:first-child {
    display: grid;
    width: 1.6rem;
    height: 1.6rem;
    place-items: center;
    border-radius: 50%;
    background: var(--surface-raised);
    color: var(--accent-gold-bright);
    font: 700 0.55rem var(--font-mono);
  }
  .person > span:last-child {
    display: grid;
    gap: 0.1rem;
  }
  .person strong {
    color: var(--text-primary);
    font-size: 0.72rem;
  }
  .person small {
    color: var(--text-muted);
    font-size: 0.68rem;
  }
  .person:hover {
    background: var(--surface-raised);
  }
</style>
