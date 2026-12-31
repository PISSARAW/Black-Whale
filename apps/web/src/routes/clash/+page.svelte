<script lang="ts">
  import { foldSearch } from '@black-whale/archive/search/text'
  import Section from '$lib/archive/Section.svelte'
  import FightRosterPortrait from '$lib/components/fighting/FightRosterPortrait.svelte'
  import '$lib/clash/roster.css'
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { collectionSchema } from '$lib/seo/schema'
  import ClashExplore from '$lib/clash/ClashExplore.svelte'
  import ClashNav from '$lib/clash/ClashNav.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(
    fr
      ? 'Black Whale Clash · Combattants et techniques de Nen'
      : 'Black Whale Clash · Hunter × Hunter fighters and Nen moves',
  )
  const description = $derived(
    fr
      ? 'Parcours les combattants du jeu de combat Hunter × Hunter, compare leurs techniques et joue gratuitement dans ton navigateur.'
      : 'Browse the Hunter × Hunter fighting game roster, compare Nen techniques and play free in your browser.',
  )
  const items = $derived(data.roster.map((f) => ({ name: f.name, path: $link('/clash/' + f.id) })))
  let query = $state('')
  const term = $derived(foldSearch(query))
  const fighters = $derived(
    data.roster.filter((fighter) =>
      foldSearch(fighter.name + ' ' + (fighter.special ?? '')).includes(term),
    ),
  )
</script>

<Seo
  {title}
  {description}
  card={{ app: 'fighting' }}
  translateJsonLd={false}
  jsonLd={collectionSchema({ name: title, description, path: $link('/clash'), items })}
/>
<Section view="clash">
  <ClashNav />
  <header class="roster-intro">
    <p class="ar-tag">Hunter × Hunter · {fr ? 'Jeu de combat 2D' : '2D fighting game'}</p>
    <h1>Black Whale Clash</h1>
    <p>
      {fr
        ? 'Choisis un combattant pour voir ses commandes, le coût en aura et les fenêtres d’attaque. Les valeurs sont celles de ce jeu de fans. Elles ne mesurent pas la puissance des personnages dans le manga.'
        : 'Choose a fighter to see inputs, aura costs and attack timing. These values describe this fan game. They do not rank characters in the manga.'}
    </p>
    <div class="ar-actions">
      <a href={$link('/fighting/characters')}
        >{fr ? 'Choisir mon combattant' : 'Choose a fighter'}</a
      >
      <a href={$link('/fighting/pvp')}>{fr ? 'Duel privé en ligne' : 'Private online duel'}</a>
      <a href={$link('/arena')}>{fr ? 'Arène 3D' : '3D arena'}</a>
    </div>
  </header>
  <div class="roster-tools">
    <h2>
      {fr ? 'Combattants disponibles' : 'Available fighters'} ·
      <span aria-live="polite">{fighters.length}</span>
    </h2>
    <input
      type="search"
      bind:value={query}
      aria-label={fr ? 'Rechercher un combattant' : 'Find a fighter'}
      placeholder={fr ? 'Nom ou technique…' : 'Name or move…'}
    />
  </div>
  {#if data.playable.fighters !== null}<p>
      {fr
        ? 'La limite de lecture masque les techniques et certains combattants.'
        : 'Your chapter limit hides techniques and some fighters.'}
    </p>{/if}
  <ul class="fighter-list">
    {#each fighters as fighter (fighter.id)}
      <li>
        <a href={$link('/clash/' + fighter.id)}>
          {#if fighter.special}
            <span class="fighter-photo"><FightRosterPortrait id={fighter.id} /></span>
          {/if}
          <span class="fighter-label"
            ><strong>{fighter.name}</strong>
            {#if fighter.special}<span>{fighter.special}</span>{/if}
          </span>
        </a>
      </li>
    {:else}
      <li class="roster-empty">
        {fr ? 'Aucun combattant trouvé.' : 'No fighters found.'}
        {#if query}<button type="button" class="ar-primary" onclick={() => (query = '')}
            >{fr ? 'Effacer la recherche' : 'Clear search'}</button
          >{/if}
      </li>
    {/each}
  </ul>
  <ClashExplore capped={data.spoilerFilter.limit !== null} />
</Section>
