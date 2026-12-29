<script lang="ts">
  import { clockLabel } from './clock'
  import { readingSearch } from './readingPosition'
  import { mapPath } from './sceneIndex'
  import { t, locale, link } from '$lib/i18n'
  import type { Scene } from './navigation'

  let { items, jump }: { items: Scene[]; jump: (id: string) => void } = $props()
  let modal: HTMLDialogElement
  let current = $state('')
  let fr = $derived($locale === 'fr')
  let index = $derived(items.findIndex((s) => s.event.id === current))
  let scene = $derived(items[index])
  let playing = $state(false)

  export function open(id: string) {
    current = id
    modal.showModal()
  }
  function step(delta: number) {
    const next = items[index + delta]
    if (next) current = next.event.id
    else playing = false
  }
  function keys(e: KeyboardEvent) {
    if (!modal.open) return
    if (e.key === 'ArrowRight') step(1)
    if (e.key === 'ArrowLeft') step(-1)
  }
  $effect(() => {
    if (!playing || !scene) return
    const delay = Math.max(7000, scene.event.summary.length * 65)
    const timer = setTimeout(() => step(1), delay)
    return () => clearTimeout(timer)
  })
</script>

<svelte:window onkeydown={keys} />
<dialog
  bind:this={modal}
  aria-label={fr ? 'Lecture cinéma' : 'Cinema reader'}
  onclose={() => {
    playing = false
    current = ''
  }}
>
  {#if scene}
    <header>
      <span>{$t.common.chapterShort(scene.chapter.number)} · {index + 1} / {items.length}</span>
      <button onclick={() => modal.close()}>{fr ? 'Fermer' : 'Close'} ×</button>
    </header>
    {#key current}
      <section aria-live="polite">
        {#if scene.event.art?.room}
          <img class="view" src={scene.event.art.room} alt="" />
        {/if}
        <div>
          <small>{clockLabel(scene.event, $locale)}</small>
          <h2>{scene.event.title}</h2>
          <p>{scene.event.summary}</p>
          {#each scene.event.art?.cast.slice(0, 3) ?? [] as person (person.src)}
            <img class="portrait" src={person.src} alt={person.name} title={person.name} />
          {/each}
        </div>
      </section>
    {/key}
    <footer>
      <button disabled={index === 0} onclick={() => step(-1)}>← {fr ? 'Avant' : 'Back'}</button>
      <button aria-pressed={playing} onclick={() => (playing = !playing)}>
        {playing ? 'Pause' : fr ? 'Lecture' : 'Play'}
      </button>
      <button disabled={index === items.length - 1} onclick={() => step(1)}>
        {fr ? 'Suite' : 'Next'} →
      </button>
    </footer>
    <nav>
      <button
        onclick={() => {
          modal.close()
          jump(current)
        }}
      >
        {fr ? 'Reprendre ici' : 'Continue here'}
      </button>
      <a href={$link(mapPath(scene.event, readingSearch()))}>{fr ? 'Carte' : 'Map'} ↗</a>
    </nav>
  {/if}
</dialog>

<style>
  dialog {
    padding: 0;
    width: min(58rem, 96vw);
    max-width: 96vw;
    max-height: 94dvh;
    margin: auto;
    background: var(--surface-void);
    border: 1px solid var(--line-strong);
    color: var(--text-primary);
  }
  dialog[open] {
    display: flex;
    flex-direction: column;
  }
  dialog::backdrop {
    background: #020405ef;
  }
  header,
  footer,
  nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 1rem;
    gap: 0.5rem;
    font: 0.85rem var(--font-mono);
  }
  footer,
  nav {
    border-top: 1px solid var(--line-subtle);
  }
  section {
    overflow: auto;
    overscroll-behavior: contain;
  }
  div {
    padding: clamp(1rem, 3vw, 2rem);
  }
  .view {
    width: 100%;
    aspect-ratio: 16 / 9;
    max-height: 51dvh;
    object-fit: contain;
  }
  .portrait {
    display: inline-block;
    width: 3rem;
    height: 3rem;
    border-radius: 50%;
    object-fit: cover;
    margin-right: 0.65rem;
  }
  h2 {
    font: 400 clamp(1.3rem, 3vw, 2rem)/1.35 var(--font-display);
    margin: 0.65rem 0;
  }
  p {
    color: var(--text-secondary);
    line-height: 1.7;
    max-width: 68ch;
    margin-bottom: 1rem;
  }
  button,
  a,
  small {
    color: var(--accent-gold-bright);
    font: 0.9rem var(--font-sans);
  }
  button {
    border: 0;
    background: none;
    cursor: pointer;
    min-height: 44px;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  @media (prefers-reduced-motion: no-preference) {
    section {
      animation: appear 0.24s ease-out;
    }
    @keyframes appear {
      from {
        opacity: 0.45;
      }
    }
  }
</style>
