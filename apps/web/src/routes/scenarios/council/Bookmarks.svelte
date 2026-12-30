<script lang="ts">
  import { onMount } from 'svelte'
  import type { Model, Tie } from '$lib/scenarios/model'
  import { storyText } from '../decisions'
  import { decode, type Saved } from './simulation'
  import Icon from '../../theories/workspace/Icon.svelte'
  let {
    fr,
    chapter,
    model,
    story,
    stories,
    restore,
    close,
  }: {
    fr: boolean
    chapter: number
    model: Model
    story: Tie
    stories: Tie[]
    restore: (s: Saved) => void
    close: () => void
  } = $props()
  let modal: HTMLDialogElement
  let records = $state.raw<Saved[]>([])
  let error = $state(false)
  const key = $derived('bw.scenarios.v1.' + chapter)
  const current = $derived({
    story: story.id,
    model: {
      source: model.source,
      steps: model.steps,
      stance: model.stance,
      response: model.response,
      omitted: model.omitted,
    },
  })
  const saved = $derived(records.some((r) => JSON.stringify(r) === JSON.stringify(current)))
  onMount(() => {
    modal.showModal()
    try {
      records = decode(localStorage.getItem(key) ?? '[]', stories)
    } catch {
      error = true
    }
    return () => modal.close()
  })
  function persist(list: Saved[]) {
    try {
      localStorage.setItem(key, JSON.stringify(list))
      records = list
      error = false
    } catch {
      error = true
    }
  }
</script>

<dialog
  bind:this={modal}
  aria-labelledby="bookmarks-title"
  oncancel={close}
  onclick={(e) => {
    if (e.target === modal) close()
  }}
>
  <div class="sheet">
    <div class="line">
      <h2 id="bookmarks-title">{fr ? 'Mes scénarios' : 'My scenarios'}</h2>
      <button class="mini push" onclick={close} aria-label={fr ? 'Fermer' : 'Close'}
        ><Icon name="close" /></button
      >
    </div>
    <p>{fr ? 'Sur cet appareil · Chapitre' : 'On this device · Chapter'} {chapter}</p>
    <button
      class="apply"
      disabled={saved || records.length >= 20}
      onclick={() => persist([current, ...records])}
    >
      <Icon name={saved ? 'check' : 'bookmark'} />{saved
        ? fr
          ? 'Scénario enregistré'
          : 'Scenario saved'
        : fr
          ? 'Enregistrer ce scénario'
          : 'Save this scenario'}
    </button>
    {#if error}<p role="alert">
        {fr ? 'Le stockage local est indisponible.' : 'Local storage is unavailable.'}
      </p>{/if}
    {#if records.length >= 20}<p>
        {fr
          ? 'Supprime un scénario pour en enregistrer un autre.'
          : 'Remove a scenario to save another.'}
      </p>{/if}
    {#each records as entry, i (entry)}
      {@const t = stories.find((t) => t.id === entry.story)!}
      {@const copy = storyText(t, fr)}
      <div class="line">
        <button class="fact" onclick={() => restore(entry)}>
          <span
            >{copy.question}<small
              >{entry.model.omitted ? copy.cut : copy.keep} · {fr ? 'Étape' : 'Step'}
              {entry.model.steps} · {entry.model.stance > 0 ? '+100' : '−100'} · {entry.model
                .response * 100}%</small
            ></span
          >
        </button>
        <button
          class="mini push"
          aria-label={(fr ? 'Supprimer' : 'Remove') + ' ' + (i + 1)}
          onclick={() => persist(records.filter((r) => r !== entry))}><Icon name="close" /></button
        >
      </div>
    {/each}
  </div>
</dialog>

<style>
  dialog {
    width: min(410px, calc(100vw - 28px));
    background: var(--paper);
    color: var(--ink);
    border: 1px solid var(--line);
    border-radius: 16px;
    margin: auto;
    padding: 20px;
    max-height: calc(100dvh - 40px);
    overscroll-behavior: contain;
  }
  dialog::backdrop {
    background: #01081885;
  }
  :global(#hs-influence) .sheet p {
    margin: 10px 0;
    color: var(--sub);
  }
  :global(#hs-influence) .sheet .apply {
    padding: 10px 15px;
    background: var(--active);
    color: var(--blue);
    margin: 7px 0 15px;
    border-radius: 6px;
  }
  :global(#hs-influence) .sheet .fact {
    flex: 1;
    padding: 13px 0;
    text-align: left;
    justify-content: flex-start;
    border-radius: 0;
  }
  small {
    display: block;
    color: var(--sub);
    margin-top: 5px;
  }
</style>
