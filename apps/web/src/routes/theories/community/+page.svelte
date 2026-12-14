<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import '../community.css'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Créateurs et abonnements' : 'Creators and subscriptions')
  const ranked = $derived(data.creators.filter((c) => c.rankScore !== null))
  function profile(slug: string) {
    return $link('/theories/creators/' + slug + '?chapter=' + data.chapter)
  }
</script>

<svelte:head><title>{title} · Explore Black Whale</title></svelte:head>
<section class="community">
  <a href={$link('/theories?chapter=' + data.chapter)}
    >← {fr ? 'Théories de fans' : 'Fan theories'}</a
  >
  <h1>{title}</h1>
  <small>Black Whale 01 · Ch. {data.chapter}</small>
  <h2>{fr ? 'Mon fil' : 'My feed'} · {data.feed.length}</h2>
  {#if data.offline}<p role="alert">
      {fr ? 'Abonnements momentanément indisponibles.' : 'Subscriptions temporarily unavailable.'}
    </p>
  {:else}
    {#each data.feed as item}
      <article>
        <small
          >{item.source.author} · Ch. {item.changed}
          {#if item.delta}
            · {item.delta > 0 ? '+' : ''}{item.delta} points{/if}</small
        >
        <a href={profile(item.slug) + '#' + item.id}>{item.title[$locale]}</a>
      </article>
    {:else}
      <p>
        {fr
          ? 'Suivez une fiche ou un créateur pour retrouver ses dernières évolutions ici, dans ce navigateur.'
          : 'Follow a theory or a creator to see updates here in this browser.'}
      </p>
    {/each}
  {/if}
  <h2>{fr ? 'Classement des prédictions' : 'Prediction leaderboard'}</h2>
  <p>
    {fr
      ? 'Part des théories confirmées parmi les théories tranchées, à partir de trois résultats par profil. Les votes sont exclus.'
      : 'Share of confirmed theories among settled predictions, with at least three outcomes per profile. Votes are excluded.'}
  </p>
  <ol>
    {#each ranked as creator}
      <li>
        <a href={profile(creator.slug)}>{creator.author}</a> · {Math.round(
          (creator.rankScore ?? 0) * 100,
        )} % · {creator.confirmed}/{creator.confirmed + creator.refuted}
      </li>
    {/each}
  </ol>
  {#if !ranked.length}<p>
      {fr ? 'Aucun profil ne remplit encore ce critère.' : 'No profile meets this threshold yet.'}
    </p>{/if}
  <h2>{fr ? 'Répertoire des créateurs' : 'Creator directory'} · {data.creators.length}</h2>
  <div class="directory">
    {#each data.creators as creator}
      <a href={profile(creator.slug)}>
        <strong>{creator.author}</strong><small
          >{creator.platform} · {creator.count}
          {fr ? 'fiche(s)' : 'entries'}
          {creator.following ? '★' : ''}</small
        >
      </a>
    {/each}
  </div>
</section>
