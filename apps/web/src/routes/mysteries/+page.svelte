<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import { mysteryMetadata } from '$lib/seo/mystery'
  import type { PageData } from './$types'
  import IndexDesk from '../theories/workspace/IndexDesk.svelte'
  import Cover from '../theories/workspace/Cover.svelte'
  import CoverDefinitions from '../theories/workspace/CoverDefinitions.svelte'
  import Icon from '../theories/workspace/Icon.svelte'
  import { settings, bookmark } from '../theories/workspace/preferences'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Les grands mystères du Black Whale' : 'Black Whale mysteries')
  const meta = $derived(
    mysteryMetadata(
      {
        path: '/mysteries',
        title,
        description: fr
          ? 'Comparez les théories de fans sur la guerre de succession de Kakin. Retrouvez les auteurs et les chapitres qui éclairent chaque hypothèse.'
          : 'Compare fan theories about the Kakin Succession War. Find the creators and manga chapters behind each hypothesis.',
        items: data.mysteries.map((m) => ({ path: m.path, name: m.question[$locale] })),
      },
      $locale,
    ),
  )
</script>

<Seo {...meta} translateJsonLd={false} noindex={!data.mysteries.length} />
<IndexDesk view="mysteries" href={$link('/theories' + data.suffix)}>
  <CoverDefinitions />
  <header class="bw-panel">
    <small>Hunter × Hunter · Ch. {data.chapter}</small>
    <h1>{title}</h1>
    <p>{meta.description}</p>
  </header>
  <div class="mystery-grid">
    {#each data.mysteries as mystery (mystery.path)}
      {@const slug = mystery.path.split('/').pop()!}
      {@const saved = $settings.favorites.includes(slug)}
      <article class="bw-panel">
        <div class="art"><Cover {slug} /></div>
        <div class="description">
          <small
            >{mystery.count}
            {fr
              ? mystery.count === 1
                ? 'piste'
                : 'pistes'
              : mystery.count === 1
                ? 'theory'
                : 'theories'}</small
          >
          <h2><a href={$link(mystery.path + data.suffix)}>{mystery.question[$locale]} →</a></h2>
          <p>{mystery.intro[$locale]}</p>
        </div>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={(fr ? 'Favori · ' : 'Bookmark · ') + mystery.question[$locale]}
          onclick={() => bookmark(slug)}
        >
          <Icon name="bookmark" filled={saved} size={18} />
        </button>
      </article>
    {:else}
      <p class="bw-panel empty">
        {fr ? 'Aucun dossier disponible à ce chapitre.' : 'No mysteries available at this chapter.'}
      </p>
    {/each}
  </div>
</IndexDesk>

<style>
  header,
  .empty {
    padding: clamp(22px, 3vw, 36px);
  }
  header p {
    max-width: 76ch;
  }
  .mystery-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
    gap: var(--gap);
    margin-top: var(--gap);
  }
  article {
    overflow: hidden;
    isolation: isolate;
  }
  article:has(a:hover),
  article:focus-within {
    box-shadow: 0 0 0 3px #8fbffa;
  }
  .art {
    height: 140px;
  }
  .description {
    padding: 20px 22px 24px;
  }
  small {
    font-weight: 650;
    color: var(--blue);
    font-size: 13px;
  }
  h2 {
    margin: 8px 0;
    font: 700 21px/1.26 var(--font-sans);
    letter-spacing: -0.025em;
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  a::after {
    content: '';
    position: absolute;
    inset: 0;
  }
  button {
    position: absolute;
    top: 14px;
    right: 14px;
    border: 0;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--sheet);
    color: var(--ink);
    width: 40px;
    height: 40px;
    cursor: pointer;
    box-shadow: var(--shadow);
  }
  button:hover,
  button[aria-pressed='true'] {
    background: var(--active);
    color: var(--blue);
  }
</style>
