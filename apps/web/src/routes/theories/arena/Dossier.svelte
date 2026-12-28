<script lang="ts">
  import { commentLink } from '$lib/redditComment'
  import { chapterAbbreviation, link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  type Side = NonNullable<PageData['match']>['sides'][number]
  let { side, chapter }: { side: Side; chapter: number } = $props()
  const fr = $derived($locale === 'fr')
  const lang = $derived(fr ? 0 : 1)
  const labels = {
    supported: ['Étayée', 'Supported'],
    contradicted: ['Contredite', 'Contradicted'],
    undecided: ['Indécidable', 'Undecided'],
  }
  const stances = {
    support: ['Argument', 'Argument'],
    objection: ['Objection', 'Objection'],
    alternative: ['Autre lecture', 'Alternative'],
  }
  const args = $derived(side.current.sourceArguments ?? [])
</script>

<div class="dossier">
  <h3>{fr ? 'Hypothèses confrontées au manga' : 'Hypotheses checked against the manga'}</h3>
  {#if !side.assessment.claims.some((c) => c.evidence.length)}
    <p>
      {fr
        ? 'Aucune scène indexée pour cette théorie. Les chapitres cités servent à examiner chaque hypothèse.'
        : 'No indexed scene for this theory. Chapter references provide context for individual checks.'}
    </p>
  {/if}
  {#each side.points as point, i (point.id)}
    <details open={i === 0}>
      <summary>{point.claim[$locale]}</summary>
      {#if point.review}
        <small>{labels[point.review.verdict][lang]}</small>
        <p>{point.review.reason[$locale]}</p>
        <p><strong>Objection</strong> · {point.review.objection[$locale]}</p>
        <div class="refs">
          {#each point.review.references as ref (ref.number)}
            {#if ref.path}<a href={$link(ref.path + '?chapter=' + chapter)}
                >{$chapterAbbreviation} {ref.number}</a
              >
            {:else}{ref.number === 'volume-0'
                ? fr
                  ? 'Tome 0'
                  : 'Volume 0'
                : $chapterAbbreviation + ' ' + ref.number}{/if}
          {/each}
        </div>
      {:else}<p>
          {fr ? 'Analyse indisponible à ce chapitre.' : 'No review available at this chapter.'}
        </p>{/if}
      <p><strong>{fr ? 'À vérifier' : 'Test'}</strong> · {point.test[$locale]}</p>
      {#if point.distinction}<p>{point.distinction[$locale]}</p>{/if}
      {#each point.related as reason (reason)}<p>{reason[$locale]}</p>{/each}
    </details>
  {:else}<p>
      {fr
        ? 'Pas encore d’analyse détaillée à ce chapitre.'
        : 'No detailed review yet at this chapter.'}
    </p>{/each}
  {#if side.current.redditReview?.comment}<a
      href={commentLink(side.current.sources[0].url, side.current.redditReview.comment)}
      rel="noreferrer">{fr ? 'Commentaire d’origine' : 'Original comment'} ↗</a
    >{/if}
  {#if side.current.redditReview?.note}<p>{side.current.redditReview.note[$locale]}</p>{/if}
  {#if args.length}
    <details>
      <summary
        >{side.current.redditReview
          ? fr
            ? 'Billet et commentaires'
            : 'Post and comments'
          : fr
            ? 'Arguments de la source'
            : 'Source arguments'} · {args.length}</summary
      >
      {#if args.some((a) => a.passage.kind === 'timed-summary')}<p>
          {fr
            ? 'Minutages et arguments issus d’un résumé fourni. Vidéo non vérifiée directement.'
            : 'Timestamps and arguments come from a supplied summary. Video not independently verified.'}
        </p>{/if}
      {#each args as arg (arg.id)}
        <small>{stances[arg.stance][lang]}</small>
        <p>{arg.premise[$locale]}</p>
        <p>{arg.reasoning[$locale]}</p>
        {#if 'startSeconds' in arg.passage}
          {@const t = arg.passage.startSeconds}
          <a
            href={arg.sourceUrl + (arg.sourceUrl.includes('?') ? '&' : '?') + 't=' + t + 's'}
            rel="noreferrer">{Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')} ↗</a
          >
        {:else}<a href={commentLink(arg.sourceUrl, arg.passage.comment)} rel="noreferrer"
            >{arg.passage.section} ↗</a
          >{/if}
      {/each}
    </details>
  {:else}<p>
      {fr
        ? 'Aucun argument détaillé vérifié dans la source.'
        : 'No detailed argument verified in the source.'}
    </p>{/if}
  {#if side.notes}
    <details>
      <summary>{fr ? 'Notes de la rédaction' : 'Editorial notes'}</summary>
      {#if side.notes.origin === 'parallel'}<p>
          {fr
            ? 'Direct non vérifié. Ces pistes viennent de publications indépendantes.'
            : 'Unverified stream. These leads come from independent publications.'}
        </p>{/if}
      {#each side.notes.notes as note (note.title.en)}
        <h4>{note.title[$locale]}</h4>
        <p>{note.reading[$locale]}</p>
        <p>{note.limit[$locale]}</p>
        {#each note.links as source (source.url)}<a href={source.url} rel="noreferrer"
            >{source.label} ↗</a
          >{/each}
      {/each}
    </details>
  {/if}
</div>

<style>
  details {
    border-top: 1px solid var(--line);
    padding: 0.8rem 0;
  }
  summary {
    cursor: pointer;
    font-weight: 600;
  }
  small {
    margin-top: 0.8rem;
  }
  .refs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.7rem;
  }
  a {
    display: inline-block;
    margin-right: 0.4rem;
  }
</style>
