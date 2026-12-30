<script lang="ts">
  import { theoryLabel } from '../workspace/labels'
  import { theoryChapter, locale, link } from '$lib/i18n'
  import type { PageData } from './$types'
  import EvidenceLinks from '../EvidenceLinks.svelte'
  let { entry, suffix }: { entry: PageData['entry']; suffix: string } = $props()
  const fr = $derived($locale === 'fr')
  const effects = {
    context: ['Contexte', 'Context'],
    support: ['Indice favorable', 'Supporting clue'],
    objection: ['Objection', 'Objection'],
    confirm: ['Confirmation', 'Confirmation'],
    refute: ['Réfutation', 'Refutation'],
  }
  const filters = [
    { name: ['Tout', 'All'], effects: [] as string[] },
    { name: ['Pour', 'For'], effects: ['support', 'confirm'] },
    { name: ['Contre', 'Against'], effects: ['objection', 'refute'] },
    { name: ['Contexte', 'Context'], effects: ['context'] },
  ]
  let active = $state(0)
  const claims = $derived(entry.assessment.claims)
  const all = $derived(claims.flatMap((c) => c.evidence))
  function accepts(effect: string, index: number) {
    return index === 0 || filters[index].effects.includes(effect)
  }
</script>

{#if all.length}
  <div role="group" aria-label={fr ? 'Filtrer les arguments' : $theoryLabel('Filter arguments')}>
    {#each filters as filter, i (filter.name[0])}
      {@const count = all.filter((e) => accepts(e.effect, i)).length}
      <button
        type="button"
        disabled={!count}
        aria-pressed={i === active}
        onclick={() => (active = i)}>{filter.name[fr ? 0 : 1]} · {count}</button
      >
    {/each}
  </div>
{/if}
{#each entry.current.hypotheses as claim, i (claim.id)}
  {@const items = claims[i].evidence.filter((e) => accepts(e.effect, active))}
  <section>
    {#if claim.claim[$locale] !== entry.current.title[$locale]}<h3>{claim.claim[$locale]}</h3>{/if}
    <p><strong>{fr ? 'À vérifier' : 'Test'} · </strong>{claim.test[$locale]}</p>
    {#each items as item (item)}
      <div
        class="evidence"
        class:positive={accepts(item.effect, 1)}
        class:negative={accepts(item.effect, 2)}
      >
        <strong>{effects[item.effect][fr ? 0 : 1]}</strong> ·
        <a href={$link(item.href + suffix)}>{$theoryChapter(item.chapter)} ↗</a>
        <p>{item.reason[$locale]}</p>
        <EvidenceLinks links={item.links} {suffix} />
      </div>
    {:else}
      <p>
        {active
          ? fr
            ? 'Aucun argument de ce type.'
            : 'No argument of this kind.'
          : fr
            ? 'Aucune scène reliée à cette hypothèse à ce chapitre.'
            : 'No scene linked to this claim at this chapter.'}
      </p>
    {/each}
  </section>
{/each}

<style>
  [role='group'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }
  button {
    color: inherit;
    background: transparent;
    border: 1px solid var(--text-muted);
    border-radius: 1.6rem;
    cursor: pointer;
    padding: 0.65rem 0.95rem;
    font: inherit;
    font-size: 0.88rem;
  }
  button[aria-pressed='true'] {
    background: var(--accent-gold-bright);
    color: #171512;
  }
  button:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .evidence {
    --tone: var(--accent-gold-bright);
    border-left: 3px solid var(--tone);
    background: #ffffff06;
    padding: 1rem 1.15rem;
    margin: 1rem 0;
    border-radius: 0 0.6rem 0.6rem 0;
  }
  .positive {
    --tone: #92d8c0;
  }
  .negative {
    --tone: #ffb29f;
  }
  .evidence strong,
  a {
    color: var(--tone);
  }
  .evidence p {
    margin: 0.4rem 0;
  }
</style>
