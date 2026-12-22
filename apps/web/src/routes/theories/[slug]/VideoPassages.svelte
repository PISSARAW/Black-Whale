<script lang="ts">
  import type { SourceArgument } from '$lib/server/theories/sourceArguments'

  let { points, fr }: { points: SourceArgument[]; fr: boolean } = $props()
  const summary = $derived(points.some((p) => p.passage.kind === 'timed-summary'))
  const labels = {
    support: ['Argument', 'Argument'],
    objection: ['Objection', 'Objection'],
    alternative: ['Autre lecture', 'Alternative'],
  }
  function time(seconds: number) {
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  }
</script>

<section aria-labelledby="video-passages">
  <h2 id="video-passages">{fr ? 'Raisonnement de la vidéo' : 'Reasoning in the video'}</h2>
  {#if summary}
    <p>
      {fr
        ? 'Ces arguments et minutages viennent d’un résumé fourni à la rédaction. Nous n’avons pas pu vérifier directement la vidéo. Le score éditorial reste inchangé.'
        : 'These arguments and timestamps come from a supplied summary. We could not independently verify the video. The editorial score is unchanged.'}
    </p>
  {:else}
    <p>
      {fr
        ? 'Sélection de passages reformulés à partir des sous-titres automatiques. Les minutages sont approximatifs. Ces arguments ne modifient pas le score éditorial.'
        : 'Selected passages paraphrased from automatic captions. Timestamps are approximate. These arguments do not affect the editorial score.'}
    </p>
  {/if}
  <ol>
    {#each points as point (point.id)}
      {#if point.passage.kind === 'transcript' || point.passage.kind === 'timed-summary'}
        {@const seconds = point.passage.startSeconds}
        <li>
          <a
            href={point.sourceUrl + '&t=' + seconds + 's'}
            rel="noreferrer"
            aria-label={(fr ? 'Voir sur YouTube à ' : 'Watch on YouTube at ') + time(seconds)}
            >{time(seconds)} ↗</a
          >
          <strong>{labels[point.stance][fr ? 0 : 1]}</strong>
          <p>
            {fr ? point.premise.fr : point.premise.en}
            {fr ? point.reasoning.fr : point.reasoning.en}
          </p>
        </li>
      {/if}
    {/each}
  </ol>
</section>

<style>
  ol {
    padding: 0;
    list-style: none;
  }
  li {
    border-top: 1px solid var(--line-subtle);
    padding: 0.9rem 0;
  }
  a {
    margin-right: 0.65rem;
    font-variant-numeric: tabular-nums;
    color: inherit;
    text-underline-offset: 0.2em;
  }
  p {
    color: var(--text-secondary);
    max-width: 70ch;
    margin: 0.4rem 0;
  }
</style>
