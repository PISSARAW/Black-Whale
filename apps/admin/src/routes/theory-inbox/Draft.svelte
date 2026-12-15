<script lang="ts">
  import type { PageData, ActionData } from './$types'
  let {
    item,
    form,
    enabled,
    cap,
  }: { item: PageData['items'][number]; form: ActionData; enabled: boolean; cap: number } = $props()
  const draft = $derived(item.report ?? item.draft)
  const labels = {
    support: 'Indice favorable',
    objection: 'Objection',
    context: 'Contexte',
    confirm: 'Confirmation',
    refute: 'Réfutation',
  }
</script>

{#if draft}
  <section class="space-y-3 border-l-2 border-bw-gold pl-3">
    <h3 class="font-bold">
      Brouillon IA · Ch. {draft.chapter} · {draft.model} · {draft.at.slice(0, 10)}
    </h3>
    {#if draft.claims.length}
      <p>
        {draft.score === null
          ? 'Indices insuffisants'
          : 'Plausibilité provisoire · ' + draft.score + '/100'} · {draft.covered}/{draft.claims
          .length} hypothèse(s) avec indices
      </p>
      <small>Interprétations à vérifier. Le score ne mesure pas une probabilité statistique.</small>
      {#if item.report}<p>
          {item.report.source} · {item.report.count} passage(s) analysé(s). Les comparaisons ci-dessous
          ne modifient pas le score des scènes.
        </p>{/if}
      {#each draft.claims as claim, i (claim)}
        {@const detail = item.report?.claims[i]}
        <div class="space-y-1">
          <small
            >{detail
              ? 'Passage ' + detail.passage
              : item.title.includes(claim.excerpt)
                ? 'Extrait du titre'
                : 'Extrait du texte saisi par la rédaction'}</small
          >
          <blockquote>« {claim.excerpt} »</blockquote>
          <p>
            {claim.people.map((p) => p.name).join(' · ') || 'Personnage à préciser'} · {claim.score ===
            null
              ? 'Sans score'
              : claim.score + '/100'}
          </p>
          <p>À vérifier · {claim.test}</p>
          {#if detail}
            {#if detail.quote}<p>Argument · « {detail.quote} »</p>{/if}
            <details>
              <summary
                >Confrontation au chapitre {draft.chapter} · {detail.references.length} référence(s)</summary
              >
              {#each detail.references as ref (ref)}
                <div class="my-2 border-l border-gray-500 pl-2">
                  <strong>{ref.actor} · {ref.kind} · Ch. {ref.chapter}</strong>
                  <p>{ref.detail}</p>
                  {#if ref.comment}<p class="text-bw-gold">Lecture IA · {ref.comment}</p>{/if}
                  {#each ref.citations as citation (citation)}
                    <a
                      class="underline block break-all"
                      target="_blank"
                      rel="noreferrer"
                      href={'https://exploreblackwhale.com/' +
                        (ref.kind === 'Nen' ? 'abilities/' : 'events/') +
                        encodeURIComponent(citation)}>{citation} ↗</a
                    >
                  {/each}
                </div>
              {:else}<p>Aucune donnée exploitable pour les personnages identifiés.</p>{/each}
              <small
                >Une donnée absente ne permet pas de trancher. LAST_KNOWN indique une position
                historique.</small
              >
            </details>
          {/if}
          {#each claim.evidence as proof (proof)}
            <details>
              <summary>{labels[proof.effect]} · Ch. {proof.chapter} · {proof.scene.title}</summary>
              <p>{proof.reason.fr}</p>
              <p lang="en" class="text-sm text-gray-300">{proof.scene.summary}</p>
              <a
                class="underline"
                target="_blank"
                rel="noreferrer"
                href={'https://exploreblackwhale.com' + proof.href}>Consulter la scène ↗</a
              >
            </details>
          {:else}<p>Aucune scène retenue.</p>{/each}
        </div>
      {/each}
    {:else}<p>
        Aucune prédiction explicite extraite. Précisez la proposition dans vos propres mots.
      </p>{/if}
  </section>
{/if}
{#if form && 'issue' in form && form.key === item.key}<p role="alert">{form.issue}</p>{/if}
{#if draft || (enabled && item.state !== 'dismissed' && cap >= 359)}
  <form method="POST" action={'#' + item.key} class="space-y-2">
    <input type="hidden" name="key" value={item.key} />
    <input type="hidden" name="version" value={item.version} />
    <input type="hidden" name="from" value={item.state} />
    {#if enabled && item.state !== 'dismissed' && cap >= 359}
      <details>
        <summary class="cursor-pointer">Analyser la proposition avec Ollama</summary>
        <p>
          Utilisez un résumé autorisé, sans données privées. Les extraits retenus seront conservés
          avec la piste. Une nouvelle analyse remplace le brouillon.
        </p>
        <label
          >Proposition<textarea
            class="block w-full bg-gray-900 p-2"
            name="text"
            rows="4"
            maxlength="3000"
            required
            value={item.title}></textarea></label
        >
        <label
          >Chapitre limite <input
            class="bg-gray-900 p-2"
            name="chapter"
            type="number"
            min="359"
            max={cap}
            required
            value={cap}
          /></label
        >
        <button class="underline" name="draft" value="analyze">Générer le brouillon</button>
      </details>
    {/if}
    {#if draft}<button name="draft" value="erase" formnovalidate class="underline"
        >Effacer le brouillon</button
      >{/if}
  </form>
{/if}
