<script lang="ts">
  import { theoryChapter, locale, link as localLink } from '$lib/i18n'
  import type { PageData } from './$types'
  import { verdicts } from '../workspace/notebook'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
</script>

<h2 id="history">{fr ? 'Historique et versions' : 'History and versions'}</h2>
<details open>
  <summary>{fr ? 'Évolution par chapitre' : 'Chapter history'}</summary>
  {#each data.entry.history as point (point.chapter)}
    <p>
      <a href={$localLink(data.path + '?chapter=' + point.chapter)}
        >{$theoryChapter(point.chapter)} · V{point.version}</a
      >
      · {verdicts[point.verdict][$locale]}{#if point.score !== null}
        · {point.score}/100{/if}
    </p>
    {#each point.prerequisites as parent (parent.id)}
      <a
        href={$localLink(
          '/theories?chapter=' + point.chapter + '&view=detail&q=' + parent.id + '#' + parent.id,
        )}>{fr ? 'Condition nécessaire' : 'Required theory'} · {parent.title[$locale]}</a
      >
    {/each}
  {/each}
</details>
