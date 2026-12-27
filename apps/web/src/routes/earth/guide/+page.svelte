<script lang="ts">
  import { page } from '$app/stores'
  import { parsePathname } from '$lib/i18n/config'
  $: fr = parsePathname($page.url.pathname).locale === 'fr'
  $: title = fr ? 'Lire la carte de Hunter × Hunter' : 'Reading the Hunter × Hunter map'
  $: intro = fr
    ? 'Hunter Earth rassemble les lieux du manga, les plans locaux et les événements de la traversée.'
    : 'Hunter Earth brings together manga locations, local maps and events from the crossing.'
</script>

<svelte:head
  ><title>{title} · Hunter Earth</title><meta name="description" content={intro} /></svelte:head
>
<article>
  <small>EXPLORE BLACK WHALE / HUNTER EARTH</small>
  <h1>{title}</h1>
  <p>{intro}</p>
  <h2>{fr ? 'Du globe à la rue' : 'From globe to street'}</h2>
  <p>
    {fr
      ? 'Recherche un lieu depuis l’accueil ou ouvre les plans locaux. Dans une ville, ouvre le plan puis descends dans la rue. Utilise les flèches ou les commandes tactiles.'
      : 'Search from the homepage or open local maps. In a city, open the plan and enter street level. Use the arrow keys or touch controls.'}
  </p>
  <h2>{fr ? 'Comment lire les distances ?' : 'How accurate are distances?'}</h2>
  <p>
    {fr
      ? 'Le relief et les rues sont simulés. Les cartes locales ont chacune leur échelle. Dans le laboratoire, modifie la durée ou la vitesse et compare les zones compatibles avec les indices cités.'
      : 'Terrain and streets are simulated. Local maps use independent scales. In the lab, change duration or speed to compare areas consistent with the cited clues.'}
  </p>
  <h2>{fr ? 'Retrouver une scène' : 'Return to a scene'}</h2>
  <p>
    {fr
      ? 'Depuis la chronologie, ouvre Hunter Earth pour retrouver la scène. Les liens respectent la limite de lecture du destinataire. Les parcours restent sur cet appareil.'
      : 'Open Hunter Earth from Timeline to revisit the scene. Links respect the recipient’s chapter limit. Routes stay on this device.'}
  </p>
  <a href={fr ? '/fr/earth' : '/earth'}>{fr ? 'Explorer le monde' : 'Explore the world'} ↗</a>
</article>

<style>
  article {
    max-width: 44rem;
    margin: 4rem auto;
    padding: 1.5rem;
    line-height: 1.65;
  }
  h1,
  h2 {
    font-family: var(--font-display, Georgia);
  }
  a,
  small {
    color: var(--accent-gold, #edd289);
  }
</style>
