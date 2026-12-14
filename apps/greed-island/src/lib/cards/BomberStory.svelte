<script lang="ts">
  import type { Book } from './book'
  import {
    bomberCanScout,
    bomberStage,
    countdownRemaining,
    hearAlliance,
    playBomberSideDuel,
    resolveBetrayal,
    revealCountdown,
    sideDuelProgress,
    watchBombers,
  } from './bomberStory'

  let {
    book,
    site,
    now,
    report,
  }: { book: Book; site: string; now: number; report: (message: string) => void } = $props()
  let phase = $derived(bomberStage(book))
  let sideSite: '82' | '83' | undefined = $derived(
    site === '82' || site === '83' ? site : undefined,
  )
  let step = $derived(sideSite ? sideDuelProgress(book, sideSite) : 0)
  const choices = {
    '82': [
      ['Jauger Bara sous la petite forme de Biscuit', 'Révéler sa forme avant le premier échange'],
      ['Continuer à retenir ses coups', 'Reprendre sa vraie forme et frapper Bara'],
    ],
    '83': [
      ['Avancer à mains nues', 'Forcer Sub à suivre les deux yo-yos'],
      ['Détourner son regard et lancer le second yo-yo', 'Attaquer avec le yo-yo qu’il surveille'],
    ],
  }
</script>

{#if site === '40'}
  <section aria-label="Alliance de Nickes">
    <h3>Alliance de Nickes</h3>
    {#if !phase}
      <button onclick={() => report(hearAlliance(book, site))}
        >Assister à la réunion de Nickes</button
      >
    {:else if phase === 'alliance'}
      <button onclick={() => report(revealCountdown(book, site, Date.now()))}
        >Écouter la révélation de Genthru</button
      >
    {:else if phase === 'compte'}
      <p>Compte à rebours · <output>{countdownRemaining(book, now)}</output></p>
      <p>
        Genthru a marqué les membres en les touchant et en disant « Bomber ». Les charges s’activent
        quand il explique son pouvoir. Pour retirer une charge, il faut le toucher et dire « J’ai
        attrapé le Bomber ».
      </p>
      <button onclick={() => report(resolveBetrayal(book, Date.now()))}
        >Voir l’issue du marché des Bombers</button
      >
    {:else}
      <p>
        Les Bombers ont pris les cartes. Après avoir obtenu la Parcelle de littoral, rejoins le
        poste de Goreinu près de Shiso.
      </p>
    {/if}
  </section>
{:else if site === '77' && phase === 'trahison'}
  <section aria-label="Surveillance de Goreinu">
    <h3>Longue-vue de Goreinu</h3>
    {#if bomberCanScout(book)}
      <button onclick={() => report(watchBombers(book, site, 'forêt'))}>Balayer la lisière</button>
      <button onclick={() => report(watchBombers(book, site, 'tour'))}
        >Observer la tour de Shiso</button
      >
    {:else}
      <p>Obtiens la Parcelle de littoral à Soufrabi avant de retrouver Goreinu.</p>
    {/if}
  </section>
{:else if site === '77' && phase === 'poursuite'}
  <section aria-label="Piste des Bombers">
    <h3>Piste des Bombers</h3>
    <p>
      Retrouve Biscuit et Bara sur la plage de Soufrabi, puis Killua et Sub au hameau sur pilotis.
      La clairière de Genthru est leur point de ralliement.
    </p>
  </section>
{:else if sideSite && phase === 'poursuite'}
  <section aria-label={sideSite === '82' ? 'Duel de Biscuit et Bara' : 'Duel de Killua et Sub'}>
    <h3>{sideSite === '82' ? 'Biscuit contre Bara' : 'Killua contre Sub'}</h3>
    {#if step < 2}
      {#each choices[sideSite][step] as label, index (label)}
        <button onclick={() => sideSite && report(playBomberSideDuel(book, sideSite, index))}
          >{label}</button
        >
      {/each}
    {:else}
      <p>{sideSite === '82' ? 'Bara est vaincu.' : 'Sub est vaincu.'}</p>
    {/if}
  </section>
{/if}
