<script lang="ts">
  import { theoryEdition, locale, link } from '$lib/i18n'
  import { theoryTag, theoryActorLabel } from '$lib/i18n/theoryPath'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const names: Record<string, string[]> = {
    actor: ['Personnage', 'Character'],
    faction: ['Faction actuelle', 'Current faction'],
    mystery: ['Mystère', 'Mystery'],
    author: ['Créateur', 'Creator'],
    platform: ['Plateforme', 'Platform'],
    language: ['Langue documentée', 'Documented language'],
    basis: ['Source du résumé', 'Summary source'],
    status: ['Statut', 'Status'],
    score: ['Plausibilité', 'Plausibility'],
    trend: ['Dernière variation', 'Last change'],
    year: ['Année de publication', 'Publication year'],
    unknown: ['Indices insuffisants', 'Insufficient evidence'],
    open: ['En débat', 'Open'],
    confirmed: ['Confirmée', 'Confirmed'],
    refuted: ['Réfutée', 'Refuted'],
    conflict: ['Contradiction', 'Conflict'],
    up: ['En hausse', 'Rising'],
    down: ['En baisse', 'Falling'],
    stable: ['Stable', 'Stable'],
    unrated: ['Sans comparaison', 'No comparison'],
    transcript: ['Transcription', 'Transcript'],
    description: ['Description', 'Description'],
    title: ['Titre', 'Title'],
    timestamps: ['Chapitres vidéo', 'Video chapters'],
    other: ['Autre source', 'Other source'],
    und: ['Non renseignée', 'Unspecified'],
    recent: ['Plus récentes', 'Newest'],
    oldest: ['Plus anciennes', 'Oldest'],
    updated: ['Dernière évolution', 'Latest update'],
    plausibility: ['Score décroissant', 'Highest score'],
    discussion: ['Discussions sur X', 'Discussions on X'],
  }
  const count = $derived(Object.keys(data.filters).length)
  const languages = $derived(
    new Intl.DisplayNames([$theoryEdition ? theoryTag($theoryEdition) : $locale], {
      type: 'language',
    }),
  )
  const actorLabels = $derived(
    $theoryEdition === 'ja' ||
      $theoryEdition === 'ar' ||
      $theoryEdition === 'id' ||
      $theoryEdition === 'it' ||
      $theoryEdition === 'de' ||
      $theoryEdition === 'ko' ||
      $theoryEdition === 'zh'
      ? data.localizedContent
      : undefined,
  )
  function label(key: string, value: string) {
    if (key === 'mystery') return data.mysteries.find((m) => m.slug === value)?.question[$locale]
    if (key === 'actor') return theoryActorLabel(value, actorLabels)
    if (key === 'language' && value !== 'und') return languages.of(value)
    return names[value]?.[fr ? 0 : 1] ?? value
  }
</script>

{#key data}
  <form method="get" action={$link('/theories')}>
    <input type="hidden" name="view" value={data.view} />
    <label class="query"
      >{fr ? 'Théorie, auteur ou personnage' : 'Theory, author or character'}
      <input
        name="q"
        type="search"
        maxlength="100"
        value={data.query}
        placeholder={$theoryEdition === 'zh'
          ? '例如：酷拉皮卡、沉默的多數'
          : $theoryEdition === 'ko'
            ? '예: 크라피카, 사일런트 머저리티'
            : $theoryEdition === 'de'
              ? 'Zum Beispiel Kurapika oder Silent Majority'
              : $theoryEdition === 'it'
                ? 'Ad esempio Kurapika o Silent Majority'
                : $theoryEdition === 'id'
                  ? 'Misalnya Kurapika atau Silent Majority'
                  : $theoryEdition === 'ar'
                    ? 'مثل كورابيكا أو الأغلبية الصامتة'
                    : $theoryEdition === 'ja'
                      ? 'クラピカ、サイレントマジョリティーなど'
                      : 'Kurapika, Silent Majority…'}
        list="suggestions"
      /></label
    >
    <datalist id="suggestions"
      >{#each data.options.filter( (o) => ['author', 'actor'].includes(o.key) ) as option (option.key)}
        {#each option.choices as value (value)}<option value={label(option.key, value)}
          ></option>{/each}
      {/each}</datalist
    >
    <label
      >{fr ? 'Chapitre' : 'Chapter'}<input
        type="number"
        name="chapter"
        min="359"
        max={data.max}
        value={data.chapter}
        required
      /></label
    >
    <label
      >{fr ? 'Trier par' : 'Sort by'}<select name="sort">
        {#each ['recent', 'oldest', 'updated', 'plausibility', 'discussion'] as sort (sort)}<option
            selected={sort === data.sort}
            value={sort}>{label('sort', sort)}</option
          >{/each}
      </select></label
    >
    <button>{fr ? 'Rechercher' : 'Search'}</button>
    <details open={count > 0}>
      <summary
        >{fr ? 'Filtres avancés' : 'Advanced filters'}{count ? ' (' + count + ')' : ''}</summary
      >
      <div>
        {#each data.options as option (option.key)}
          <label
            >{names[option.key][fr ? 0 : 1]}
            <select name={option.key}>
              <option value="">{fr ? 'Tous' : 'All'}</option>
              {#each option.choices as choice (choice)}<option
                  value={choice}
                  selected={data.filters[option.key] === choice}>{label(option.key, choice)}</option
                >{/each}
            </select></label
          >
        {/each}
        <button>{fr ? 'Appliquer' : 'Apply'}</button>
      </div>
    </details>
    {#if count || data.query || data.sort !== 'recent'}<a
        href={$link('/theories?chapter=' + data.chapter + '&view=' + data.view)}
        >{fr ? 'Réinitialiser' : 'Reset'}</a
      >
    {/if}
  </form>
{/key}

<style>
  form,
  div {
    display: flex;
    align-items: end;
    gap: 0.8rem;
    flex-wrap: wrap;
    margin: 1.2rem 0 0.4rem;
  }
  form {
    display: grid;
    grid-template-columns: 1fr 7rem 12rem auto;
  }
  details {
    grid-column: 1/-2;
    min-width: 0;
  }
  label {
    display: grid;
    gap: 0.35rem;
    color: var(--text-secondary);
    min-width: 0;
    font-size: 0.88rem;
  }
  div label {
    flex: 1 1 14rem;
  }
  input,
  select,
  button {
    width: 100%;
    min-width: 0;
    background: var(--surface-void);
    color: var(--text-primary);
    border: 1px solid var(--text-muted);
    border-radius: 0.5rem;
    height: 2.9rem;
    padding: 0 0.7rem;
    box-sizing: border-box;
    font: inherit;
  }
  button {
    color: #171512;
    background: var(--accent-gold-bright);
    font-weight: 700;
    cursor: pointer;
    width: auto;
  }
  a,
  summary {
    color: var(--accent-gold-bright);
    font-size: 0.92rem;
    cursor: pointer;
  }
  a {
    text-align: right;
  }
  @media (max-width: 800px) {
    form {
      grid-template-columns: 7rem 1fr;
    }
    .query,
    form > button {
      grid-column: 1/-1;
    }
    details {
      grid-column: 1/-1;
    }
    a {
      text-align: left;
      grid-column: 1/-1;
    }
  }
</style>
