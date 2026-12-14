<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema, collectionSchema, publisherSchema } from '$lib/seo/schema'
  import type { PageData } from './$types'
  import '../../chapters/guide.css'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const index = $derived(fr ? 'Parcours du Black Whale' : 'Black Whale journeys')
  const groups = $derived(
    [
      {
        title: fr ? 'Retrouver les faits' : 'Check the evidence',
        links: [
          [data.paths.chapter, (fr ? 'Chapitre ' : 'Chapter ') + data.chapter],
          [data.paths.event, fr ? 'Fiche de l’événement' : 'Event dossier'],
          [data.paths.person, data.person],
          [data.paths.ability, 'Nen · ' + data.ability],
          [data.paths.question, data.question],
          [data.brief?.href, data.brief?.title],
        ],
      },
      {
        title: fr ? 'Situer la scène' : 'Locate the scene',
        links: [
          [
            data.paths.map,
            (fr ? 'Carte · Niveau ' : 'Map · Tier ') + data.tier + ' · ' + data.place,
          ],
          [data.paths.view, fr ? 'Reconstitution 3D' : '3D reconstruction'],
        ],
      },
      {
        title: fr ? 'Créations de fans' : 'Fan adaptations',
        links: [
          [
            data.paths.film,
            (data.project ? (fr ? 'Projet de film' : 'Film project') : 'Film') + ' · ' + data.film,
          ],
          [data.paths.game, (fr ? 'Jeu' : 'Game') + ' · ' + data.game],
        ],
      },
      {
        title: fr ? 'Tester une hypothèse' : 'Test a hypothesis',
        links: [
          [
            data.paths.simulation,
            (fr
              ? 'Laboratoire · Partir de l’événement du chapitre '
              : 'Lab · Start from the event in chapter ') + data.chapter,
          ],
          [
            data.paths.scenario,
            fr ? 'Simuler les réactions politiques' : 'Simulate political reactions',
          ],
        ],
      },
    ]
      .map((group) => ({
        ...group,
        links: group.links.flatMap(([href, name]) =>
          href && name ? [{ path: $link(href), name }] : [],
        ),
      }))
      .filter((group) => group.links.length),
  )
</script>

<Seo
  title={data.title + ' · ' + index}
  description={data.focus}
  jsonLd={[
    collectionSchema({
      name: data.title,
      path: $link(data.href),
      description: data.focus,
      items: groups.flatMap((g) => g.links),
    }),
    breadcrumbSchema([
      { name: index, path: $link('/journeys') },
      { name: data.title, path: $link(data.href) },
    ]),
    publisherSchema(),
  ]}
/>
<article class="voyage" data-hatsu-pass>
  <nav>
    <a href={$link('/journeys')}>← {index}</a><a href={$link(data.paths.chapter)}
      >Ch. {data.chapter} →</a
    >
  </nav>
  <header>
    <small>Black Whale 01 · Ch. {data.chapter}</small>
    <h1>{data.title}</h1>
    <p>{data.focus}</p>
  </header>
  {#each groups as group, i (group.title)}
    <section>
      <h2><small>0{i + 1}</small> {group.title}</h2>
      <ul>
        {#each group.links as item (item.path)}
          <li><a href={item.path}>{item.name}<span aria-hidden="true">→</span></a></li>
        {/each}
      </ul>
    </section>
  {/each}
  <footer>
    <p>
      {fr
        ? 'Les plans et la 3D comportent des estimations. Les créations de fans et les scénarios simulés ne constituent pas des sources du manga.'
        : 'Maps and 3D scenes include estimates. Fan works and simulated outcomes are not manga evidence.'}
    </p>
    <a href={$link('/about')}>{fr ? 'Méthode et sources' : 'Method and sources'}</a>
  </footer>
</article>

<style>
  ul {
    list-style: none;
    padding: 0;
  }
  h2 small {
    vertical-align: middle;
    margin-right: 0.65rem;
  }
  li a {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.85rem 0.65rem;
    gap: 1rem;
    text-decoration: none;
  }
  li a:hover,
  li a:focus-visible {
    background: #efc78512;
    text-decoration: underline;
  }
  footer {
    margin-top: 2rem;
    padding-block: 1rem;
  }
</style>
