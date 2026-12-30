<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import Icon from '../community/Icon.svelte'
  import { reconstruction, type Reply, type Evidence } from './dialogue'
  let { reply, project }: { reply: Reply; project?: (record: Evidence) => void } = $props()
  let index = $state(0)
  const fr = $derived($locale === 'fr')
</script>

<article class="answer">
  <p>{reply.text}</p>
  {#if reply.evidence.length}
    {@const c = reply.evidence[index]}
    {@const replay = reconstruction(c)}
    <div class="citation">
      <a class="source" href={$link(c.href)}
        ><small>Ch. {c.chapter} <Icon name="external" size={14} /></small>{c.text}</a
      >
      {#each c.sources ?? [] as path, n (n)}
        <a href={$link(path)}>{fr ? 'Observation' : 'Sighting'} {n + 1} ↗</a>
      {/each}
      {#if project && c.pin}<button onclick={() => project?.(c)}
          ><Icon name="map" size={15} />{fr
            ? 'Voir sur la table 3D'
            : 'Show on the 3D table'}</button
        >{/if}
      {#if replay}<a href={$link(replay)}
          ><Icon name="play" size={14} />{fr ? 'Revoir la scène en 3D' : 'Replay scene in 3D'}</a
        >{/if}
    </div>
    {#if reply.evidence.length > 1}
      <div class="flip">
        <button
          aria-label={fr ? 'Indice précédent' : 'Previous clue'}
          onclick={() => (index = (index + reply.evidence.length - 1) % reply.evidence.length)}
          >‹</button
        >
        {index + 1} / {reply.evidence.length}
        <button
          aria-label={fr ? 'Indice suivant' : 'Next clue'}
          onclick={() => (index = (index + 1) % reply.evidence.length)}>›</button
        >
      </div>
    {/if}
  {/if}
  {#if reply.query}
    <a class="more" href={$link('/results?' + new URLSearchParams({ q: reply.query }))}
      >{fr ? 'Voir les archives' : 'View records'} <Icon name="arrow" size={14} /></a
    >
  {/if}
</article>
