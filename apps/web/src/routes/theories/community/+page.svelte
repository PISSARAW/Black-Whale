<script lang="ts">
  import Favorite from '../Favorite.svelte'
  import { favorites } from '../favorites'
  import International from './International.svelte'
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { directoryMetadata } from '$lib/seo/creator'
  import { foldSearch } from '$lib/search/text'
  import type { PageData } from './$types'
  import '../community.css'
  let { data }: { data: PageData } = $props()
  const saved = $derived(
    data.shelf.filter((item) => $favorites.includes(item.id)).sort((a, b) => b.changed - a.changed),
  )
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Créateurs et abonnements' : 'Creators and subscriptions')
  const meta = $derived(directoryMetadata(data.creators, $locale))
  let query = $state('')
  const words = $derived(foldSearch(query).split(' '))
  const results = $derived(
    data.creators.filter((c) => {
      const text = foldSearch(
        [c.author, c.platform, ...c.aliases, ...c.topics.flatMap((t) => [t.en, t.fr])].join(' '),
      )
      return words.every((w) => text.includes(w))
    }),
  )
  const ranked = $derived(data.creators.filter((c) => c.rankScore !== null))
  function profile(slug: string) {
    return $link('/theories/creators/' + slug + data.suffix)
  }
</script>

<Seo {...meta} translateJsonLd={false} />
<section class="community">
  <a href={$link('/theories' + data.suffix)}>← {fr ? 'Théories de fans' : 'Fan theories'}</a>
  <h1>{title}</h1>
  <small>Black Whale 01 · Ch. {data.chapter}</small>
  <h2 id="favorites" style="scroll-margin-top:6rem">
    {fr ? 'Mes favoris' : 'My favorites'} · {saved.length}
  </h2>
  <p>
    {fr
      ? 'Sur ce navigateur, par dernière évolution au chapitre sélectionné.'
      : 'Saved in this browser, sorted by latest change through the selected chapter.'}
  </p>
  {#each saved as item (item.id)}
    <article>
      <small
        >Ch. {item.changed} ·
        <a href={profile(item.slug) + '#' + item.id}
          >{item.author} · {fr ? 'Gérer l’abonnement' : 'Manage subscription'}</a
        ></small
      ><a href={$link(item.path + data.suffix)}>{item.title[$locale]}</a><Favorite
        id={item.id}
        title={item.title[$locale]}
      />
    </article>
  {:else}<a href={$link('/theories' + data.suffix)}
      >{fr ? 'Choisir des favoris dans le catalogue' : 'Pick favorites from the catalogue'} →</a
    >{/each}
  <h2>{fr ? 'Mon fil' : 'My feed'} · {data.feed.length}</h2>
  {#if data.offline}<p role="alert">
      {fr ? 'Abonnements momentanément indisponibles.' : 'Subscriptions temporarily unavailable.'}
    </p>
  {:else}
    {#each data.feed as item (item.id)}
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
    {#each ranked as creator (creator.slug)}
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
  <h2>
    {fr ? 'Répertoire des créateurs' : 'Creator directory'} ·
    <span aria-live="polite">{results.length}</span>
  </h2>
  <label
    >{fr ? 'Nom, pseudo, plateforme ou sujet' : 'Name, handle, platform or topic'}
    <input type="search" bind:value={query} /></label
  >
  <div class="directory">
    {#each results as creator (creator.slug)}
      <a href={profile(creator.slug)}>
        <strong>{creator.author}</strong><small
          >{creator.platform} · {creator.count}
          {fr
            ? creator.count === 1
              ? 'fiche'
              : 'fiches'
            : creator.count === 1
              ? 'entry'
              : 'entries'}
          {creator.following ? '★' : ''}</small
        >
        {#if creator.aliases.length}<small>{creator.aliases.join(' · ')}</small>{/if}
        <small>{creator.topics.map((t) => t[$locale]).join(' · ')}</small>
      </a>
    {:else}
      <p>{fr ? 'Aucun profil trouvé.' : 'No profiles found.'}</p>
    {/each}
  </div>
  <International videos={data.videos} suffix={data.suffix} />
</section>
