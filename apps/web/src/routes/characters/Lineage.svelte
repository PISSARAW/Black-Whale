<script lang="ts">
  import { link, t } from '$lib/i18n'
  import { chapterOf } from './directory'
  import { useDirectory } from './directoryState.svelte'
  import Icon from './Icon.svelte'
  const s = useDirectory()
  const mark = $derived(s.people.find((p) => p.id === s.id)?.beyondLineage)
</script>

{#if mark}
  {@const n = chapterOf(mark.revealedInChapterId)}
  <div class="note">
    <Icon name="chart" /><b
      >{s.fr ? 'Filiation de Beyond' : 'Beyond’s lineage'} · {s.lineage(mark.status)}</b
    >
    <p class="copy">{mark.evidence}</p>
    <a href={$link('/chapters/' + n + s.suffix)}>{$t.discovery.chapter(n)}<Icon name="upRight" /></a
    >
  </div>
{/if}
