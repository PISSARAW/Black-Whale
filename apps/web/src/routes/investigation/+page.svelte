<script lang="ts">
  import Section from '$lib/archive/Section.svelte'
  import '$lib/archive/mission.css'
  import { onMount } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import { listCases } from '$lib/investigation/catalog'
  import { caseIsUnlocked } from '$lib/investigation/continuity'
  import {
    INVESTIGATION_PORTFOLIO_KEY,
    freshPortfolio,
    parsePortfolio,
    type InvestigationPortfolio,
  } from '$lib/investigation/portfolio'

  let { data } = $props()
  let portfolio = $state<InvestigationPortfolio>(freshPortfolio())
  const cases = $derived(
    listCases($locale, data.spoilerLimit ?? undefined).filter((metadata) =>
      caseIsUnlocked(metadata, portfolio),
    ),
  )

  const copy = $derived(
    $locale === 'fr'
      ? {
          eyebrow: 'Black Whale · Bureau des Hunters',
          title: 'Salle des affaires',
          intro: 'Choisissez un dossier, reprenez une enquête ou consultez une affaire résolue.',
          chapter: 'Chapitre requis',
          duration: 'Durée estimée',
          investigator: 'Enquêteur',
          difficulty: 'Difficulté',
          available: 'Disponible',
          inProgress: 'En cours',
          solved: 'Résolu',
          open: 'Ouvrir le dossier',
          resume: 'Reprendre',
        }
      : {
          eyebrow: 'Black Whale · Hunter Office',
          title: 'Case room',
          intro: 'Choose a case, resume an investigation, or review a solved file.',
          chapter: 'Required chapter',
          duration: 'Estimated time',
          investigator: 'Investigator',
          difficulty: 'Difficulty',
          available: 'Available',
          inProgress: 'In progress',
          solved: 'Solved',
          open: 'Open case',
          resume: 'Resume',
        },
  )

  onMount(() => {
    try {
      portfolio = parsePortfolio(localStorage.getItem(INVESTIGATION_PORTFOLIO_KEY))
    } catch {
      // Storage can be disabled. Keep the fresh portfolio for this visit.
    }
  })

  function statusFor(caseId: string) {
    return portfolio.cases[caseId]?.status ?? 'available'
  }
</script>

<svelte:head>
  <title>{copy.title} · Black Whale</title>
  <meta name="description" content={copy.intro} />
</svelte:head>

<Section view="investigation">
  <header>
    <p class="ar-tag">{copy.eyebrow}</p>
    <h1>{copy.title}</h1>
    <p>{copy.intro}</p>
  </header>
  <section class="case-grid" aria-label={copy.title}>
    {#each cases as investigationCase (investigationCase.slug)}
      {@const status = statusFor(investigationCase.slug)}
      <article class="mission">
        {#if investigationCase.slug === 'eleven-seconds'}
          <div class="mission-image"><img src="/photos/timeline/woble-wide.webp" alt="" /></div>
        {/if}
        <div class="mission-body">
          <div class="case-heading">
            <p>{investigationCase.location}</p>
            <span class:solved={status === 'solved'}
              >{status === 'solved'
                ? copy.solved
                : status === 'in-progress'
                  ? copy.inProgress
                  : copy.available}</span
            >
          </div>
          <h2>{investigationCase.title}</h2>
          <p class="teaser">{investigationCase.teaser}</p>
          <dl>
            <div>
              <dt>{copy.investigator}</dt>
              <dd>{investigationCase.investigator}</dd>
            </div>
            <div>
              <dt>{copy.chapter}</dt>
              <dd>{investigationCase.requiredChapter}</dd>
            </div>
            <div>
              <dt>{copy.duration}</dt>
              <dd>~{investigationCase.estimatedMinutes} min</dd>
            </div>
            <div>
              <dt>{copy.difficulty}</dt>
              <dd>
                {investigationCase.difficulty === 'advanced'
                  ? 3
                  : investigationCase.difficulty === 'intermediate'
                    ? 2
                    : 1} / 3
              </dd>
            </div>
          </dl>
          <a class="ar-primary" href={$link(`/investigation/${investigationCase.slug}`)}
            >{status === 'in-progress' ? copy.resume : copy.open}
            <span aria-hidden="true">→</span></a
          >
        </div>
      </article>
    {:else}
      <p class="empty">
        {$locale === 'fr'
          ? 'Aucune affaire disponible à ce chapitre.'
          : 'No cases are available at this chapter.'}
      </p>
    {/each}
  </section>
</Section>

<style>
  .case-heading {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    font-size: 14px;
  }
  .case-heading span {
    background: #123756;
    color: #b1dfff;
    padding: 4px 12px;
    border-radius: 99px;
  }
  .case-heading span.solved {
    background: #143f36;
    color: #a6f5dc;
  }
  .teaser {
    margin-top: 12px;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    margin: 24px 0;
    gap: 18px;
    padding-block: 20px;
    border-block: 1px solid var(--edge);
  }
  dt {
    font-size: 14px;
    color: var(--muted);
  }
  dd {
    font-size: 17px;
    font-weight: 600;
    margin: 2px 0 0;
  }
  a {
    gap: 12px;
  }
  .empty {
    margin-top: 40px;
  }
</style>
