<script lang="ts">
  import { link } from '$lib/i18n'
  import type { Investigation } from './journal.svelte'
  import { assess, two } from './model'
  import Icon from './Icon.svelte'
  let { desk, fr }: { desk: Investigation; fr: boolean } = $props()
  const file = $derived(desk.file)
  const status = $derived(
    fr
      ? { excluded: 'Contredite', supported: 'Étayée', open: 'Indéterminée', proven: 'Confirmée' }
      : {
          excluded: 'Contradicted',
          supported: 'Supported',
          open: 'Undetermined',
          proven: 'Confirmed',
        },
  )
  function inspect(i: number) {
    desk.focus = desk.focus === i ? null : i
  }
</script>

<section class="folio compare">
  <header>
    <h2>{fr ? 'Hypothèses' : 'Theories'}</h2>
    <span>{desk.active.length} / {file.clues.length} {fr ? 'indices' : 'clues'}</span>
  </header>
  <p>
    {fr
      ? 'Retirez un indice pour voir quelles pistes tiennent encore.'
      : 'Remove a clue to see which theories still hold.'}
  </p>
  {#each file.theories as theory, i (theory.title)}
    {@const state = assess(theory, desk.active)}
    {@const selected = desk.work.choice === i}
    <article>
      <span class={'verdict ' + state} aria-live="polite">{two(i + 1)} · {status[state]}</span>
      <h3>{theory.title}</h3>
      <p>{theory.reasoning}</p>
      <div class="support">
        {#each [...theory.support, ...theory.against] as n (n)}
          <button
            class:muted={!desk.active.includes(n)}
            aria-expanded={desk.focus === n}
            onclick={() => inspect(n)}
            >{theory.against.includes(n) ? (fr ? 'Contre' : 'Against') : fr ? 'Pour' : 'For'} · Ch. {file
              .clues[n].chapter}
            <Icon name="down" size={14} /></button
          >
        {/each}
        <button
          class="choose"
          aria-pressed={selected}
          onclick={() => (desk.work.choice = selected ? null : i)}
        >
          <Icon name={selected ? 'check' : 'plus'} size={15} />{selected
            ? fr
              ? 'Ma piste'
              : 'My theory'
            : fr
              ? 'Retenir'
              : 'Select'}
        </button>
      </div>
      {#if desk.focus !== null && [...theory.support, ...theory.against].includes(desk.focus)}
        {@const clue = file.clues[desk.focus]}
        <p class="excerpt">
          {clue.detail} <a href={$link('/chapters/' + clue.chapter)}>Ch. {clue.chapter} ↗</a>
        </p>
      {/if}
    </article>
  {/each}
  <div class="end-links">
    <button onclick={() => desk.open('notes')}
      ><Icon name="notes" />{fr ? 'Écrire ma théorie' : 'Write my theory'}</button
    >
    {#if file.further}<a href={$link(file.further)}
        >{fr ? 'Théories de la communauté' : 'Community theories'} ↗</a
      >{/if}
  </div>
</section>
