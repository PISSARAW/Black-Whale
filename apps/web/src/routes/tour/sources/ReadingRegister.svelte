<script lang="ts">
  import type { Library } from './indexer'
  let { lib, fr }: { lib: Library; fr: boolean } = $props()
</script>

<section class="p-5">
  <h3 id="method">{fr ? 'Méthode' : 'Method'}</h3>
  <p>
    {fr
      ? 'Chaque fiche regroupe toutes ses sources. Elle apparaît dès que vous avez lu le dernier chapitre cité pour le lieu et son contenu.'
      : 'Each record combines all its sources. It appears once you have read the last chapter cited for the place and its contents.'}
  </p>
  <h3 id="chapters">{fr ? 'Chapitres' : 'Chapters'}</h3>
  <nav class="flex flex-wrap gap-3">
    {#each lib.chapters as n (n)}<a href={'#chapter-ref-' + n}>{n}</a>{/each}
  </nav>
  <div id="rooms">
    {#each lib.chapters as n (n)}
      <h3 id={'chapter-ref-' + n}>{fr ? 'Chapitre' : 'Chapter'} {n}</h3>
      {#each lib.byChapter.get(n) ?? [] as entry (entry.id)}
        <p><strong>{entry.title}</strong> — {entry.source}</p>
      {/each}
    {/each}
  </div>
</section>

<style>
  h3 {
    margin: 1.25rem 0 0.5rem;
    font-size: 1.25rem;
  }
  p {
    margin-bottom: 0.6rem;
  }
  a {
    text-decoration: underline;
  }
</style>
