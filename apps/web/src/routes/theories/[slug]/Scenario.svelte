<script lang="ts">
  import { theoryEdition, theoryChapter, locale, link } from '$lib/i18n'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const base = $derived(data.path + '?chapter=' + data.chapter)
  const labels = {
    excluded: ['Incompatible', 'Incompatible'],
    required: ['Condition nécessaire', 'Required premise'],
    enabled: ['Une condition serait remplie', 'One condition would be met'],
    compatible: ['Explication complémentaire', 'Complementary explanation'],
    shared: ['Prémisse commune, à vérifier séparément', 'Shared premise, still unproven'],
  }
</script>

<section id="whatif">
  <h2>{fr ? 'Et si cette théorie était vraie ?' : 'What if this theory were true?'}</h2>
  {#if data.scenario}
    <p>
      {#if $theoryEdition === 'ja'}{$theoryChapter(data.chapter)}時点の仮定のシナリオ{:else}{fr
          ? 'Scénario fictif au chapitre'
          : 'Hypothetical scenario at chapter'}
        {data.chapter}{/if} · {fr ? 'Les scores restent inchangés.' : 'Scores stay unchanged.'}
    </p>
    {#each data.entry.current.hypotheses as h (h.id)}
      <p>
        <strong>{h.claim[$locale]}</strong><br />{fr ? 'À vérifier' : 'Test'} · {h.test[$locale]}
      </p>
    {/each}
    <h3>{fr ? 'Conséquences sur les autres théories' : 'Implications for other theories'}</h3>
    {#each data.scenario.links as item (item.id)}
      <p>
        <strong>{labels[item.kind][fr ? 0 : 1]}</strong> ·
        <a href={$link(item.path + '?chapter=' + data.chapter + '&whatif=1#whatif')}
          >{item.title[$locale]}</a
        >
        {#if item.reason}<br />{item.reason[$locale]}{/if}
        <br /><a
          href={$link(
            '/theories/arena?chapter=' + data.chapter + '&a=' + data.entry.id + '&b=' + item.id,
          )}>{fr ? 'Comparer les indices' : 'Compare evidence'} →</a
        >
      </p>
    {:else}<p>
        {fr
          ? 'Aucune conséquence directe documentée à ce chapitre.'
          : 'No direct implication documented at this chapter.'}
      </p>{/each}
    <h3>
      {fr
        ? 'Personnages, alliances et scènes à réexaminer'
        : 'Characters, alliances and scenes to revisit'}
    </h3>
    {#each data.references?.characters ?? [] as person (person.path)}
      <a class="actor" href={$link(person.path + '?chapter=' + data.chapter)}>{person.label}</a>
    {/each}
    {#each data.scenario.edges as edge (edge.id)}
      <p>{$theoryChapter(edge.chapter)} · <strong>{edge.label}</strong> · {edge.evidence}</p>
    {/each}
    {#each data.references?.events ?? [] as scene (scene.path)}
      <p>
        <a href={$link(scene.path + '?chapter=' + data.chapter)}
          >{$theoryChapter(scene.chapter)} · {scene.label}</a
        >
      </p>
    {/each}
    <a class="switch" href={$link(base + '#whatif')}
      >{fr ? 'Quitter le scénario' : 'Exit scenario'}</a
    >
  {:else}
    <a class="switch" href={$link(base + '&whatif=1#whatif')}
      >{fr ? 'Tester cette hypothèse' : 'Test this hypothesis'} →</a
    >
  {/if}
</section>

<style>
  .actor {
    margin-inline-end: 0.6em;
  }
  section {
    border-inline-start: 3px solid #8ccdd5;
    padding: 0.5rem 1.2rem;
    background: #8ccdd509;
    margin-block: 2rem;
    scroll-margin-top: 6rem;
    overflow-wrap: anywhere;
  }
  a {
    color: #92d8e0;
    text-underline-offset: 0.2em;
  }
  .switch {
    display: inline-block;
    padding: 0.8rem 0;
    color: #ffce85;
  }
  p {
    line-height: 1.55;
  }
</style>
