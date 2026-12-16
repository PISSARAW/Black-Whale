<script lang="ts">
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
</script>

<Seo
  {title}
  {description}
  card={{ app: 'fighting' }}
  translateJsonLd={false}
  jsonLd={collectionSchema({ name: title, description, path: $link('/clash'), items })}
/>
<section class="clash-guide">
  <ClashNav />
  <p class="clash-tag">Hunter × Hunter · {fr ? 'Jeu de combat 2D' : '2D fighting game'}</p>
  <h1>Black Whale Clash</h1>
  <p>
    {fr
      ? 'Choisis un combattant pour voir ses commandes, le coût en aura et les fenêtres d’attaque. Les valeurs sont celles de ce jeu de fans. Elles ne mesurent pas la puissance des personnages dans le manga.'
      : 'Choose a fighter to see inputs, aura costs and attack timing. These values describe this fan game. They do not rank characters in the manga.'}
  </p>
  <div class="clash-actions">
    <a href={$link('/fighting/characters')}>{fr ? 'Choisir mon combattant' : 'Choose a fighter'}</a>
    <a href={$link('/fighting/pvp')}>{fr ? 'Duel privé en ligne' : 'Private online duel'}</a>
    <a href={$link('/arena')}>{fr ? 'Arène 3D' : '3D arena'}</a>
  </div>
  <h2>{fr ? 'Combattants disponibles' : 'Available fighters'} · {data.roster.length}</h2>
  {#if data.playable.fighters !== null}<p>
      {fr
        ? 'La limite de lecture masque les techniques et certains combattants.'
        : 'Your chapter limit hides techniques and some fighters.'}
    </p>{/if}
  <ul class="clash-grid">
    {#each data.roster as fighter (fighter.id)}
      <li>
        <a href={$link('/clash/' + fighter.id)}
          ><strong>{fighter.name}</strong>{#if fighter.special}<span>{fighter.special}</span
            >{/if}</a
        >
      </li>
    {/each}
  </ul>
  <ClashExplore capped={data.spoilerFilter.limit !== null} />
</section>
