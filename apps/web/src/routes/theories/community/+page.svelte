<script lang="ts">
  import { page } from '$app/state'
  import { locale, link } from '$lib/i18n'
  import { directoryMetadata } from '$lib/seo/creator'
  import { foldSearch } from '$lib/search/text'
  import Seo from '$lib/components/Seo.svelte'
  import Gallery from '../gallery/Gallery.svelte'
  import Icon from '../../community/Icon.svelte'
  import { byWork, profilePath } from '../gallery/catalog'
  import Emblem from '../gallery/Emblem.svelte'
  import Library from './Library.svelte'
  import Rankings from './Rankings.svelte'
  import International from './International.svelte'
  import '../gallery/surface.css'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const meta = $derived(directoryMetadata(data.creators, $locale))
  const tabs = $derived([
    { id: 'directory', name: fr ? 'Annuaire' : 'Directory' },
    { id: 'feed', name: fr ? 'Mon fil' : 'Feed' },
    { id: 'favorites', name: fr ? 'Favoris' : 'Saved' },
    { id: 'ranking', name: fr ? 'Palmarès' : 'Rankings' },
    { id: 'international', name: fr ? 'Vidéos' : 'Videos' },
  ])
  const tab = $derived(tabs.find((t) => t.id === page.url.hash.slice(1))?.id ?? 'directory')
  let query = $state('')
  let selected = $state('')
  let platform = $state('')
  let sort = $state('work')
  const platforms = $derived([...new Set(data.creators.map((c) => c.platform))].sort())
  const terms = $derived(foldSearch(query).split(' ').filter(Boolean))
  const authors = $derived([...data.creators].sort(byWork))
  const results = $derived.by(() => {
    if (tab !== 'directory') return authors
    const rows = authors.filter((c) => {
      if (platform && c.platform !== platform) return false
      const text = foldSearch(
        [c.author, c.platform, ...c.aliases, ...c.topics.flatMap((t) => [t.en, t.fr])].join(' '),
      )
      return terms.every((t) => text.includes(t))
    })
    if (sort === 'recent') rows.sort((a, b) => b.last.localeCompare(a.last))
    if (sort === 'alpha') rows.sort((a, b) => a.author.localeCompare(b.author, $locale))
    return rows
  })
  const focus = $derived(results.find((c) => c.slug === selected) ?? results[0])
  const latest = $derived(data.shelf.find((s) => s.slug === focus?.slug))
  function profile(slug: string) {
    return $link(profilePath(slug, data.suffix))
  }
  function visit(slug: string) {
    selected = slug
  }
</script>

<Seo {...meta} translateJsonLd={false} />
<div class="creator-hall">
  <Gallery artists={results} selected={focus?.slug ?? ''} select={visit} suffix={data.suffix} />
  <section class="ledger" aria-label={fr ? 'Répertoire des créateurs' : 'Creator directory'}>
    <header>
      <div class="trail">
        <a href={$link('/theories' + data.suffix)}
          ><Icon name="arrow" size={16} />{fr ? 'Théories de fans' : 'Fan theories'}</a
        ><small>Ch. {data.chapter}</small>
      </div>
      <h1>{fr ? 'Créateurs' : 'Creators'} <span>{data.creators.length}</span></h1>
    </header>
    <nav class="tabs" aria-label={fr ? 'Collections' : 'Collections'}>
      {#each tabs as item (item.id)}<a
          href={'#' + item.id}
          aria-current={tab === item.id ? 'page' : undefined}>{item.name}</a
        >{/each}
    </nav>
    {#if tab === 'directory'}
      <div id="directory">
        <div class="filters">
          <label
            ><Icon name="search" size={17} /><input
              type="search"
              aria-label={fr
                ? 'Nom, pseudo, plateforme ou sujet'
                : 'Name, handle, platform or topic'}
              placeholder={fr ? 'Rechercher un créateur, un sujet…' : 'Find a creator or topic…'}
              bind:value={query}
            /></label
          >
          <select aria-label={fr ? 'Plateforme' : 'Platform'} bind:value={platform}>
            <option value="">{fr ? 'Toutes les plateformes' : 'All platforms'}</option>
            {#each platforms as p (p)}<option value={p}>{p}</option>{/each}
          </select>
          <select aria-label={fr ? 'Trier par' : 'Sort by'} bind:value={sort}>
            <option value="work">{fr ? 'Publications' : 'Publications'}</option>
            <option value="recent">{fr ? 'Plus récents' : 'Most recent'}</option>
            <option value="alpha">A – Z</option>
          </select>
        </div>
        {#if focus}
          <div class="spotlight">
            <div class="row">
              <Emblem author={focus.author} slug={focus.slug} large />
              <div>
                <small class="upper"
                  >{fr ? 'Dans la galerie' : 'On display'} · {focus.platform}</small
                >
                <h2><a href={profile(focus.slug)}><bdi>{focus.author}</bdi></a></h2>
              </div>
            </div>
            {#if latest}
              <p><a href={$link(latest.path + data.suffix)}>{latest.title[$locale]}</a></p>
            {/if}
            <div class="links">
              <a class="command primary" href={profile(focus.slug)}
                >{fr ? 'Ouvrir le profil' : 'Open profile'} <Icon name="arrow" size={15} /></a
              >
              <small
                >{focus.count}
                {fr
                  ? focus.count > 1
                    ? 'théories'
                    : 'théorie'
                  : focus.count > 1
                    ? 'theories'
                    : 'theory'}</small
              >
            </div>
          </div>
        {/if}
        <div class="section-title">
          <span class="upper">{fr ? 'Répertoire' : 'Directory'}</span><small aria-live="polite"
            >{results.length} / {authors.length}</small
          >
        </div>
        {#each results as person (person.slug)}
          <div class="row collection" class:here={focus?.slug === person.slug}>
            <button
              class="approach"
              aria-pressed={focus?.slug === person.slug}
              aria-label={(fr ? 'Voir dans la galerie · ' : 'View in gallery · ') + person.author}
              title={fr ? 'Voir dans la galerie' : 'View in gallery'}
              onclick={() => visit(person.slug)}
              ><Emblem slug={person.slug} author={person.author} /></button
            >
            <div>
              <a class="name" href={profile(person.slug)}
                ><strong><bdi>{person.author}</bdi> {person.following ? '★' : ''}</strong>
                <small
                  >{person.platform} · {person.count}
                  {fr
                    ? person.count === 1
                      ? 'théorie'
                      : 'théories'
                    : person.count === 1
                      ? 'theory'
                      : 'theories'}</small
                >
                <small class="subjects">{person.topics.map((t) => t[$locale]).join(' · ')}</small>
              </a>
            </div>
            <a
              class="open"
              href={profile(person.slug)}
              aria-label={(fr ? 'Profil de ' : 'Profile of ') + person.author}
              ><Icon name="arrow" size={17} /></a
            >
          </div>
        {:else}<p>
            {fr ? 'Aucun profil trouvé à ce chapitre.' : 'No profiles found at this chapter.'}
          </p>
          {#if query || platform}<button
              class="command"
              onclick={() => {
                query = ''
                platform = ''
              }}>{fr ? 'Effacer les filtres' : 'Clear filters'}</button
            >{/if}
        {/each}
      </div>
    {:else if tab === 'ranking'}
      <Rankings {data} />
    {:else if tab === 'international'}
      {#if data.videos.length}<International videos={data.videos} suffix={data.suffix} />{:else}<p>
          {fr ? 'Aucune vidéo disponible à ce chapitre.' : 'No videos at this chapter.'}
        </p>{/if}
    {:else}
      <Library {data} saved={tab === 'favorites'} />
    {/if}
  </section>
</div>

<style>
  h1 span {
    color: var(--muted);
    font: 500 16px system-ui;
    vertical-align: middle;
  }
  .filters {
    display: grid;
    grid-template-columns: 1.28fr 1fr;
    gap: 8px;
    margin: 17px 0;
  }
  .filters label {
    position: relative;
    grid-column: 1/-1;
  }
  .filters label :global(svg) {
    position: absolute;
    left: 13px;
    top: 13px;
    color: var(--muted);
  }
  .filters label input[type='search'] {
    padding-left: 39px;
  }
  .filters select {
    font-size: 13px;
  }
  .spotlight {
    padding: 18px;
    border-radius: 16px;
    background: linear-gradient(120deg, #eee7da, #f6f1e9);
    border: 1px solid #e1d8cc;
  }
  .spotlight h2 {
    margin: 4px 0 0;
  }
  .spotlight h2 a,
  .spotlight p a,
  .name {
    color: var(--ink);
    text-decoration: none;
  }
  .spotlight p {
    font: 19px/1.26 var(--font-display);
    margin: 14px 0;
  }
  .spotlight .links {
    gap: 15px;
  }
  .approach,
  .open {
    display: grid;
    place-items: center;
    flex: none;
    border: 0;
    background: transparent;
    padding: 0;
    border-radius: 50%;
  }
  .here .approach,
  .approach:hover {
    outline: 2px solid #ad6d56;
    outline-offset: 3px;
  }
  .open {
    height: 36px;
    width: 36px;
    border: 1px solid var(--edge);
  }
  .open:hover {
    background: #f0e9df;
  }
  .subjects {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-top: 3px;
  }
  .name {
    display: block;
  }
  .here .name strong {
    color: var(--wine);
  }
</style>
