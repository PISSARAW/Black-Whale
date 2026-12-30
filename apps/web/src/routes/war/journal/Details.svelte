<script lang="ts">
  import { link } from '$lib/i18n'
  import { observer } from '$lib/war/knowledge/types'
  import type { Log } from './book.svelte'
  import { tags, journalUrl, type Entry } from './entries'
  import Portrait from '../../theories/workspace/Portrait.svelte'
  let { book, entry }: { book: Log; entry: Entry } = $props()
  const fr = $derived(book.fr)
  const chapter = $derived(book.range.chapter)
  const records = $derived(book.panel.edition.accounts.filter((r) => r.eventId === entry.id))
  const files = $derived(
    book.panel.edition.files.filter((f) => f.evidence.some((x) => x.id === entry.id)),
  )
  const kinds = {
    observed: ['Observation', 'Observation'],
    reported: ['Information reçue', 'Report'],
    inferred: ['Déduction', 'Inference'],
    reader: ['Révélation au lecteur', 'Reader disclosure'],
  }
  const others = $derived(
    book.entries.filter((e) => e.issue === entry.issue && e !== entry).reverse(),
  )
  const choices = $derived(tags(entry, fr))
</script>

<div class="coverage">
  <h2 class="rubric">{fr ? 'Couverture complète' : 'Full coverage'}</h2>
  {#if entry.issue !== entry.number}
    <p>
      {fr ? 'Scène du chapitre' : 'Scene from chapter'}
      {entry.number}{fr ? ', révélée au chapitre' : ', revealed in chapter'}
      {entry.issue}.
    </p>
  {/if}
  {#each records as r (r.id)}
    <div class="account">
      <Portrait actor={r.actor?.id} size={46} />
      <div>
        <a
          href={$link(
            '/war/who-knows-what?chapter=' + chapter + '&focus=' + observer(r) + '&entry=' + r.id,
          )}
        >
          <strong>{r.actor?.name ?? (fr ? 'Lecteur' : 'Reader')}</strong> · {kinds[r.state][
            fr ? 0 : 1
          ]} ↗
        </a>
        <p>{r.fact}</p>
      </div>
    </div>
  {/each}
  {#if entry.id === 'ch-420-hisoka-kills-the-patrols-while-tserriednich-escapes-the-predicted-death'}
    <div class="note">
      <strong>{fr ? 'Soupçon de Tserriednich' : 'Tserriednich’s suspicion'}</strong>
      <p>
        {fr
          ? 'Le prince attribue à Hisoka la mort des patrouilles à cause des blessures. Il n’a pas assisté à l’attaque.'
          : 'The injuries lead the prince to suspect Hisoka. He did not witness the attack.'}
      </p>
    </div>
  {/if}
  {#each files as file (file.key)}
    <div class="note">
      <strong
        >{file.resolved
          ? fr
            ? 'Mystère résolu'
            : 'Solved mystery'
          : fr
            ? 'Question ouverte'
            : 'Open question'}</strong
      >
      <a href={$link('/war/mysteries?chapter=' + chapter + '&case=' + file.key)}
        >{file.question} ↗</a
      >
      {#if !file.resolved}<p>{fr ? 'Hypothèse' : 'Hypothesis'} · {file.hypothesis}</p>{/if}
    </div>
  {/each}
  {#each others as item (item.id)}
    <a class="next-report" href={$link(journalUrl(book.range, 'summary', { item }))}
      >{item.journal.heading}<span>→</span></a
    >
  {/each}
  <div class="resources">
    <a
      href={$link(
        '/timeline?chapter=' +
          entry.number +
          (entry.chapterOnly ? '#chapter-' + entry.number : '#event-' + entry.id),
      )}>Timeline ↗</a
    >
    {#if entry.number >= 358}<a href={$link(entry.ship)}
        >{fr ? 'Voir sur le navire' : 'View on ship'} ↗</a
      >{/if}
    <a href={$link('/earth?chapter=' + chapter + (entry.number >= 359 ? '&place=he-115' : ''))}
      >Hunter Earth ↗</a
    >
    {#if entry.people.length > 1}<a href={$link('/war/alliances?chapter=' + chapter)}
        >{fr ? 'Relations' : 'Relationships'} ↗</a
      >{/if}
  </div>
  <h2 class="rubric">{fr ? 'Suivre dans mon journal' : 'Follow in my news'}</h2>
  <div class="topics">
    {#each choices as tag (tag.id)}
      {@const active = book.follows.includes(tag.id)}
      <button
        aria-pressed={active}
        onclick={() => book.follow(tag.id)}
        aria-label={(active ? (fr ? 'Ne plus suivre ' : 'Unfollow ') : fr ? 'Suivre ' : 'Follow ') +
          tag.name}
      >
        <span>{active ? '✓' : '+'}</span>{tag.name}
      </button>
    {/each}
  </div>
</div>
