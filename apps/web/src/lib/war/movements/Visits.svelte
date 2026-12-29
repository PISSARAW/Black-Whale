<script lang="ts">
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import Face from './Face.svelte'
  import ControlIcon from './ControlIcon.svelte'
  import { colors, countLabel, status, visitsAt, type Stop } from './model'
  let {
    current,
    ids,
    hits,
    visit,
    fr,
  }: {
    current: Stop
    ids: string[]
    hits: Stop[]
    visit: (s: Stop, follow: string[]) => void
    fr: boolean
  } = $props()
  let popup: HTMLDialogElement
  let visible = $state(false)
  let visitors = $derived(visitsAt(hits, current))
  let followed = $derived(ids.length ? ids : [current.id])
  export function open() {
    visible = true
    popup.showModal()
  }
  function select(s: Stop, compare = false) {
    popup.close()
    visit(s, compare ? [...followed, s.id] : [s.id])
  }
</script>

<dialog
  bind:this={popup}
  onclose={() => (visible = false)}
  aria-labelledby="mv-visits-title"
  data-hatsu-pass
>
  <div class="visits">
    <header>
      <button onclick={() => popup.close()} aria-label={fr ? 'Fermer' : 'Close'}
        ><ShipIcon name="close" /></button
      >
      <small
        >{fr ? 'Passages' : 'Visits'} · {fr ? 'jusqu’au chapitre' : 'through chapter'}
        {current.chapter}</small
      >
      <h2 id="mv-visits-title">{current.title}</h2>
      <p>
        {countLabel(visitors.length, fr, 'person')} · {fr
          ? 'Dernier passage de chacun'
          : 'Last visit per passenger'}
      </p>
    </header>
    <div class="people">
      {#each visible ? visitors : [] as s (s.id)}
        {@const tracking = followed.includes(s.id)}
        <div class="visitor" style:--ink-color={colors[followed.indexOf(s.id)] ?? '#aec0c6'}>
          <button
            class="visit"
            onclick={() => select(s)}
            aria-label={(fr ? 'Suivre ' : 'Follow ') + s.name}
          >
            <Face person={s} size={34} />
            <span>{s.name}<small>Ch. {s.chapter} {status(s, fr)}</small></span>
            <ControlIcon name="more" />
          </button>
          {#if !tracking && followed.length < colors.length}
            <button
              class="compare"
              onclick={() => select(s, true)}
              aria-label={(fr ? 'Comparer avec ' : 'Compare with ') + s.name}
              ><ControlIcon name="plus" />{fr ? 'Comparer' : 'Compare'}</button
            >
          {/if}
        </div>
      {/each}
    </div>
    <p>
      {fr
        ? 'Les visites peuvent avoir eu lieu à des moments différents.'
        : 'Visits may have occurred at different times.'}
    </p>
  </div>
</dialog>

<style>
  dialog {
    width: min(92vw, 27rem);
    margin: auto;
    border-radius: 1.2rem;
    background: #0d1e27;
    color: inherit;
    border: 1px solid #3a5660;
    box-shadow: 0 12px 64px #0006;
  }
  dialog::backdrop {
    background: #031019aa;
    backdrop-filter: blur(4px);
  }
  .visits {
    display: flex;
    flex-direction: column;
    max-height: min(80dvh, 610px);
    padding: 1.2rem;
  }
  header button {
    float: right;
    padding: 0.4rem;
  }
  h2 {
    font-size: 1.38rem;
    line-height: 1.15;
    margin: 0.55rem 0;
  }
  small {
    display: block;
    color: var(--gold);
    font: 500 0.72rem var(--font-mono);
  }
  p {
    font-size: 0.77rem;
    line-height: 1.4;
    color: #aabfc7;
    margin: 0;
  }
  .people {
    overflow-y: auto;
    scrollbar-width: thin;
    margin: 0.8rem 0;
    border-block: 1px solid #ffffff20;
  }
  .visitor,
  .visitor button {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }
  .visitor button {
    font-size: 0.82rem;
    text-align: left;
    border-radius: 0.65rem;
  }
  .visitor .visit {
    flex: 1;
    gap: 0.7rem;
    padding: 0.7rem 0.32rem;
    font-size: 0.88rem;
  }
  .visitor span {
    flex: 1;
  }
  .visitor small {
    color: var(--ink-color);
    margin-top: 0.15rem;
  }
  .visitor .compare {
    padding: 0.52rem;
    color: #c5dadd;
    background: #1a303a;
    font-size: 0.75rem;
  }
  .visitor button:hover {
    background: #28414a;
  }
</style>
