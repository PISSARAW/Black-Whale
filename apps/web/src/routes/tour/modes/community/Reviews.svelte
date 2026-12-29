<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { club } from '$lib/games/client.svelte'
  import { read } from '$lib/games/api'
  import type { GameId } from '$lib/games/library'
  import type { Reviews } from '$lib/games/platform'
  let { game, limit }: { game: GameId; limit: number | null } = $props()
  const fr = $derived($locale === 'fr')
  const model = club()
  let data = $state<Reviews>()
  let rating = $state(5)
  let body = $state('')
  let chapter = $state(0)
  let open = $state(false)
  let failed = $state(false)
  const summary = $derived(data ?? model.boards?.ratings[game])
  async function load() {
    failed = false
    try {
      data = await read<Reviews>('reviews', { game })
      rating = data.own?.rating ?? 5
      body = data.own?.body ?? ''
      chapter = data.own?.chapter ?? 0
    } catch {
      failed = true
    }
  }
  async function publish(action: string) {
    if (!(await model.run({ action, game, rating, body: body.trim(), chapter }))) return
    await load()
    await model.loadBoards().catch((e) => model.fail(e))
  }
  async function report(item: string) {
    if (!confirm(fr ? 'Signaler et masquer cet avis ?' : 'Report and hide this review?')) return
    if (await model.run({ action: 'report', kind: 'review', item })) {
      await load()
      await model.loadBoards().catch((e) => model.fail(e))
    }
  }
  $effect(() => {
    if (open) void load()
  })
</script>

<details class="club-ui" bind:open>
  <summary>
    {fr ? 'Avis des joueurs' : 'Player reviews'}
    {#if summary?.count}<span
        >★ {summary.average?.toLocaleString($locale, { maximumFractionDigits: 1 })} / 5</span
      > <small>({summary.count})</small>
    {:else}<small>{fr ? 'Donner mon avis' : 'Write a review'}</small>{/if}
  </summary>
  {#if failed}<button class="text-action" onclick={load}>{fr ? 'Réessayer' : 'Retry'}</button>
  {:else if data}
    {#if model.dashboard}
      <form
        onsubmit={(e) => {
          e.preventDefault()
          void publish('rate')
        }}
      >
        <div class="line">
          <label
            >{fr ? 'Ma note' : 'My rating'}
            <select bind:value={rating}
              >{#each [5, 4, 3, 2, 1] as value (value)}<option {value}>{value} / 5</option
                >{/each}</select
            >
          </label>
          <label
            >{fr
              ? 'Spoilers jusqu’au chapitre (0 si aucun)'
              : 'Spoilers through chapter (0 for none)'}
            <input
              type="number"
              bind:value={chapter}
              min="0"
              max={Math.min(9999, limit ?? 9999)}
              required
            />
          </label>
        </div>
        <textarea
          aria-label={fr ? 'Mon avis' : 'My review'}
          placeholder={fr
            ? 'Ton avis, en 500 caractères maximum'
            : 'Share your thoughts in up to 500 characters'}
          rows="2"
          maxlength="500"
          bind:value={body}></textarea>
        <div class="line">
          <button class="action" disabled={model.busy}
            >{data.own
              ? fr
                ? 'Modifier mon avis'
                : 'Update review'
              : fr
                ? 'Publier mon avis'
                : 'Publish review'}</button
          >
          {#if data.own}<button type="button" class="quiet" onclick={() => publish('unrate')}
              >{fr ? 'Supprimer mon avis' : 'Delete review'}</button
            >{/if}
        </div>
      </form>
    {:else}<a href={$link('/hunter')} class="text-action"
        >{fr
          ? 'Connecte ton Hunter ID pour noter ce jeu'
          : 'Sign in with Hunter ID to rate this game'}</a
      >{/if}
    {#each data.items as review (review.id)}
      <article>
        <div class="line">
          <strong>{review.alias}</strong><span>★ {review.rating}/5</span>
          {#if review.chapter}<small>Ch. {review.chapter}</small>{/if}
          <small>{new Date(review.updated).toLocaleDateString($locale)}</small>
          {#if model.dashboard && review.id !== data.own?.id}
            <button class="quiet" onclick={() => report(review.id)}
              >{fr ? 'Signaler' : 'Report'}</button
            >
          {/if}
        </div>
        <p>{review.body}</p>
      </article>
    {:else}<p class="note">{fr ? 'Aucun avis publié pour le moment.' : 'No reviews yet.'}</p>{/each}
  {/if}
</details>

<style>
  details {
    margin-top: 1.55rem;
    border-top: 1px solid var(--stroke);
  }
  summary {
    font-weight: 650;
    font-size: 0.95rem;
    cursor: pointer;
    padding: 1rem 0;
  }
  summary small,
  summary span {
    margin-left: 0.5rem;
  }
  span {
    color: #efc674;
    font-size: 0.9rem;
  }
  input[type='number'] {
    width: 5.5rem;
  }
  article {
    border-top: 1px solid var(--stroke);
    padding: 0.4rem 0 1rem;
  }
  article p {
    overflow-wrap: anywhere;
    white-space: pre-line;
  }
</style>
