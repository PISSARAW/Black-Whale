<script lang="ts">
  import { theoryChapter, theoryEdition, locale, link } from '$lib/i18n'
  import { parallelTimelinePath } from '$lib/reading/storylines'
  import { warPages } from '$lib/war/pages'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const people = $derived(data.references?.characters ?? [])
  const scenes = $derived(data.references?.events ?? [])
  let selected = $state(0)
  const person = $derived(people[selected] ?? people[0])
  const id = $derived(person?.path.split('/').at(-1))
  const cap = $derived('?chapter=' + data.chapter)
</script>

<section id="investigate">
  <h2>{fr ? 'Poursuivre l’enquête' : 'Investigate further'}</h2>
  <div class="links">
    <a href={$link(parallelTimelinePath(data.chapter))}
      >{fr ? 'Chronologie parallèle' : 'Parallel timeline'}</a
    >
    <a href={$link(warPages.network.path + cap)}
      >{$theoryEdition
        ? $theoryEdition === 'zh'
          ? '同盟'
          : $theoryEdition === 'ko'
            ? '동맹'
            : $theoryEdition === 'de'
              ? 'Bündnisse'
              : $theoryEdition === 'it'
                ? 'Alleanze'
                : $theoryEdition === 'id'
                  ? 'Aliansi'
                  : $theoryEdition === 'ar'
                    ? 'التحالفات'
                    : $theoryEdition === 'ja'
                      ? '同盟関係'
                      : $theoryEdition === 'ru'
                        ? 'Союзы'
                        : $theoryEdition === 'pt-br'
                          ? 'Alianças'
                          : 'Alianzas'
        : 'Alliances'}</a
    >
    <a href={$link(warPages.cases.path + cap)}>{fr ? 'Enquêtes à bord' : 'Cases aboard'}</a>
  </div>
  {#if person}
    <label
      >{fr ? 'Personnage' : 'Character'}
      <select bind:value={selected}
        >{#each people as actor, i (actor.path)}<option value={i}>{actor.label}</option
          >{/each}</select
      >
    </label>
    <div class="links">
      <a href={$link(person.path + cap)}>{fr ? 'Fiche' : 'Profile'}</a>
      <a href={$link(warPages.positions.path + cap + '&q=' + encodeURIComponent(person.label))}
        >{fr ? 'Déplacements' : 'Movements'}</a
      >
      <a href={$link(warPages.knowledge.path + cap + '&actor=' + id)}
        >{fr ? 'Qui sait quoi ?' : 'Who knows?'}</a
      >
      <a href={$link('/results?q=' + encodeURIComponent(person.label + ' ch. ' + data.chapter))}
        >{fr ? 'Recherche globale' : 'Site search'}</a
      >
    </div>
  {/if}
  {#if scenes.length && !data.historical}
    <details>
      <summary>{fr ? 'Carte et simulations' : 'Map and simulations'} · {scenes.length}</summary>
      {#each scenes as scene (scene.path)}
        {@const event = scene.path.slice('/events/'.length)}
        <p>{$theoryChapter(scene.chapter)} · {scene.label}</p>
        <div class="links">
          <a href={$link('/ship?eventId=' + event)}>{fr ? 'Localiser la scène' : 'Locate scene'}</a>
          <a href={$link('/simulations?eventId=' + event)}
            >{fr ? 'Simuler une variante' : 'Simulate an alternative'}</a
          >
        </div>
      {/each}
    </details>
  {/if}
</section>

<style>
  section {
    border: 1px solid var(--line-subtle);
    border-radius: 0.7rem;
    padding: 1.2rem;
    margin: 1.6rem 0;
    scroll-margin-top: 6rem;
  }
  h2 {
    font: 1.5rem/1.2 var(--font-display);
    margin: 0 0 0.7rem;
  }
  .links,
  label {
    display: flex;
    align-items: center;
    gap: 0.45rem 1rem;
    flex-wrap: wrap;
  }
  a,
  summary {
    color: var(--accent-gold-bright);
    font-size: 0.94rem;
  }
  label,
  details {
    margin-top: 1rem;
  }
  select {
    max-width: 100%;
    padding: 0.55rem;
    border-radius: 0.45rem;
    color: inherit;
    background: var(--surface-void);
    font: inherit;
  }
  summary {
    cursor: pointer;
  }
</style>
