<script lang="ts">
  import { theoryEdition, theoryChapter } from '$lib/i18n'
  import type { EditorialReviewData } from '$lib/server/theories/editorialReviews'
  let { review, fr }: { review: EditorialReviewData; fr: boolean } = $props()
  const lang = $derived(fr ? 'fr' : 'en')
  const origins = {
    post: {
      fr: 'Le billet ne développe pas cette piste dans son texte. Explore Black Whale examine ici la prédiction.',
      en: 'The post does not develop this claim in writing. Explore Black Whale examines the prediction here.',
    },
    summary: {
      fr: 'Cette relecture distingue le résumé fourni de la vidéo et les vérifications de la rédaction.',
      en: 'This review distinguishes the supplied video summary from our editorial checks.',
    },
    parallel: {
      fr: 'Le direct de The Hunter Society reste à vérifier. Les pistes ci-dessous proviennent de publications indépendantes et ne sont pas attribuées au vidéaste.',
      en: 'The Hunter Society stream remains unverified. These leads come from independent publications and are not attributed to the video creator.',
    },
  }
</script>

<section aria-labelledby="editorial-review">
  <h2 id="editorial-review">{fr ? 'Analyse de la rédaction' : 'Editorial analysis'}</h2>
  <p>
    {origins[review.origin][lang]}
    {fr ? 'Le score reste inchangé.' : 'The score is unchanged.'}
  </p>
  {#each review.notes as note (note.title.en)}
    <div class="reading">
      <small
        >{#if $theoryEdition === 'ja'}{$theoryChapter(note.since)}時点の解釈{:else}{fr
            ? 'Lecture au chapitre'
            : 'Reading at chapter'}
          {note.since}{/if}</small
      >
      <h3>{note.title[lang]}</h3>
      <p>{note.reading[lang]}</p>
      <p>
        <strong>{fr ? 'Limites et vérification' : 'Limits and checks'}</strong> · {note.limit[lang]}
      </p>
      {#each note.links as link (link.url)}
        <a href={link.url} rel="noreferrer">{link.label} ↗</a>
      {/each}
    </div>
  {/each}
</section>

<style>
  .reading {
    border-top: 1px solid var(--line-subtle);
    padding: 1rem 0;
  }
  h3 {
    margin: 0.25rem 0;
    font-size: 1.1rem;
  }
  small,
  p {
    color: var(--text-secondary);
  }
  p {
    max-width: 70ch;
    margin: 0.5rem 0;
  }
  a {
    display: inline-block;
    margin-right: 1rem;
    text-underline-offset: 0.2em;
    color: inherit;
  }
</style>
