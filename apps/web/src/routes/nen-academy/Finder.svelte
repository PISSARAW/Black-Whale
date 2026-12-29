<script lang="ts">
  import Mark from './Mark.svelte'
  import type { PageData } from './$types'
  export let fr: boolean
  export let lessons: PageData['lessons']
  export let select: (index: number) => void
  let dialog: HTMLDialogElement
  let query = '',
    role = 0,
    busy = false,
    source = '',
    result = -1
  $: roles = fr
    ? ['Professeur', 'Examinateur', 'Analyste', 'Coach', 'Créateur']
    : ['Teacher', 'Examiner', 'Analyst', 'Coach', 'Designer']
  $: lesson = lessons[result]
  $: label = fr ? 'Tuteur' : 'Tutor'
  async function ask() {
    busy = true
    result = -1
    source = ''
    try {
      const res = await fetch('/nen-academy/tutor', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ fr, role, query }),
      })
      if (!res.ok) throw Error()
      const answer = await res.json()
      result = answer.index
      source = answer.source
    } catch {
      source = fr ? 'Indisponible' : 'Unavailable'
    } finally {
      busy = false
    }
  }
</script>

<button class="tutor" aria-label={label} aria-haspopup="dialog" on:click={() => dialog.showModal()}
  ><Mark name="help" size={17} /><span>{label}</span></button
>
<dialog class="desk" bind:this={dialog} aria-label={label}>
  <div class="dialog-title">
    <h2>{label}</h2>
    <button aria-label={fr ? 'Fermer' : 'Close'} on:click={() => dialog.close()}
      ><Mark name="close" /></button
    >
  </div>
  <form on:submit|preventDefault={ask}>
    <label
      >{fr ? 'Rôle' : 'Role'}<select disabled={busy} bind:value={role}>
        {#each roles as r, i (r)}<option value={i}>{r}</option>{/each}</select
      >
    </label>
    <label
      >{fr
        ? 'Question envoyée au tuteur configuré, sans données personnelles'
        : 'Question sent to the configured tutor, omit personal data'}
      <input
        maxlength="240"
        disabled={busy}
        bind:value={query}
        placeholder={fr ? 'Comment contrer In ?' : 'How do I counter In?'}
      />
    </label>
    <button disabled={busy}>{busy ? '…' : fr ? 'Trouver un cours' : 'Find lesson'}</button>
  </form>
  <div aria-live="polite">
    {#if source}<p>{source}</p>{/if}
    {#if lesson}
      <h3>{lesson.title}</h3>
      <p>
        {[
          lesson.body,
          lesson.question,
          lesson.source,
          lesson.right,
          lesson.body + ' ' + lesson.question,
        ][role]}
      </p>
      <button
        on:click={() => {
          dialog.close()
          select(result)
        }}>{fr ? 'Ouvrir la leçon' : 'Open lesson'}</button
      >
    {/if}
  </div>
</dialog>

<style>
  .tutor {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    flex-shrink: 0;
    min-height: 42px;
    font-size: 0.83rem;
    color: var(--text-secondary);
  }
  .tutor:hover {
    color: var(--gold);
  }
  @media (max-width: 360px) {
    .tutor span {
      display: none;
    }
    .tutor {
      width: 40px;
      justify-content: center;
    }
  }
</style>
