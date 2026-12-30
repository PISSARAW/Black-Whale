<script lang="ts">
  import Section from '$lib/archive/Section.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { page } from '$app/stores'
  import { parsePathname } from '$lib/i18n/config'
  $: fr = parsePathname($page.url.pathname).locale === 'fr'
  $: title = fr ? 'Lire la carte de Hunter × Hunter' : 'Reading the Hunter × Hunter map'
  $: intro = fr
    ? 'Apprends à utiliser la carte interactive de Hunter × Hunter pour explorer les villes, estimer les distances et retrouver une scène du manga.'
    : 'Learn how to use the interactive Hunter × Hunter map to explore cities, estimate distances and find scenes from the manga.'
</script>

<Seo
  canonicalPath="/earth/guide"
  appendSiteName={false}
  title={fr
    ? 'Guide Hunter Earth – Lire la carte de Hunter × Hunter'
    : 'Hunter Earth Guide – How to Read the Hunter × Hunter Map'}
  description={intro}
/>
<Section view="earth"
  ><article>
    <header>
      <img src="/earth/globe-preview.webp" alt="" />
      <div>
        <small class="ar-tag">EXPLORE BLACK WHALE / HUNTER EARTH</small>
        <h1>{title}</h1>
        <p>{intro}</p>
        <a class="ar-primary" href={fr ? '/fr/earth' : '/earth'}
          >{fr ? 'Explorer le monde' : 'Explore the world'} ↗</a
        >
      </div>
    </header>
    <div class="steps">
      <section>
        <span aria-hidden="true">01</span>
        <h2>{fr ? 'Du globe à la rue' : 'From globe to street'}</h2>
        <p>
          {fr
            ? 'Recherche un lieu depuis l’accueil ou ouvre les plans locaux. Dans une ville, ouvre le plan puis descends dans la rue. Utilise les flèches ou les commandes tactiles.'
            : 'Search from the homepage or open local maps. In a city, open the plan and enter street level. Use the arrow keys or touch controls.'}
        </p>
      </section>
      <section>
        <span aria-hidden="true">02</span>
        <h2>{fr ? 'Comment lire les distances ?' : 'How accurate are distances?'}</h2>
        <p>
          {fr
            ? 'Le relief et les rues sont simulés. Les cartes locales ont chacune leur échelle. Dans le laboratoire, modifie la durée ou la vitesse et compare les zones compatibles avec les indices cités.'
            : 'Terrain and streets are simulated. Local maps use independent scales. In the lab, change duration or speed to compare areas consistent with the cited clues.'}
        </p>
      </section>
      <section>
        <span aria-hidden="true">03</span>
        <h2>{fr ? 'Retrouver une scène' : 'Return to a scene'}</h2>
        <p>
          {fr
            ? 'Depuis la chronologie, ouvre Hunter Earth pour retrouver la scène. Les liens respectent la limite de lecture du destinataire. Les parcours restent sur cet appareil.'
            : 'Open Hunter Earth from Timeline to revisit the scene. Links respect the recipient’s chapter limit. Routes stay on this device.'}
        </p>
      </section>
    </div>
  </article></Section
>

<style>
  header {
    display: flex;
    flex-direction: row-reverse;
    align-items: center;
    gap: 5%;
    margin-bottom: clamp(36px, 6vw, 80px);
  }
  img {
    width: 42%;
    aspect-ratio: 1;
    object-fit: cover;
    border-radius: 50%;
    mask-image: radial-gradient(circle, #000 63%, transparent 71%);
  }
  header div {
    flex: 1;
  }
  a {
    margin-top: 24px;
  }
  .steps {
    display: grid;
    gap: clamp(22px, 3.8vw, 52px);
    grid-template-columns: repeat(3, 1fr);
  }
  section {
    border-top: 1px solid var(--edge);
    padding-top: 18px;
  }
  span {
    color: var(--link);
    font-size: 14px;
    font-weight: 600;
    letter-spacing: 0.1em;
  }
  h2 {
    margin: 12px 0;
  }
  @media (max-width: 800px) {
    .steps {
      grid-template-columns: 1fr;
    }
    header {
      display: block;
    }
    img {
      width: min(60%, 260px);
      margin: 0 auto 24px;
      display: block;
    }
  }
</style>
