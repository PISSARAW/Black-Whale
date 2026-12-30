<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { activity } from '../../gallery/catalog'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const profile = $derived(data.profile)
  const unique = $derived([
    ...new Map(profile.items.map((i) => [i.source.url, i.source.published])).values(),
  ])
  const months = $derived(activity(unique))
  const peak = $derived(Math.max(1, ...months.map((m) => m.count)))
  const format = $derived(
    new Intl.DateTimeFormat($locale, { month: 'short', year: '2-digit', timeZone: 'UTC' }),
  )
  let period = $state('')
  const entries = $derived(profile.items.filter((i) => i.source.published.startsWith(period)))
</script>

<div id="activity">
  <h2>{fr ? 'Rythme de publication' : 'Publishing activity'}</h2>
  <small
    >{fr
      ? 'Publications distinctes sur les douze mois précédant la dernière parution, mois de parution inclus.'
      : 'Distinct publications over the 12 months ending with the most recent release.'}</small
  >
  <div class="months">
    {#each months as m (m.period.toISOString())}
      {@const key = m.period.toISOString().slice(0, 7)}
      <button
        disabled={!m.count}
        aria-pressed={key === period}
        aria-label={format.format(m.period) + ' · ' + m.count}
        title={format.format(m.period) + ' · ' + m.count}
        onclick={() => (period = period === key ? '' : key)}
      >
        <b>{m.count || ''}</b><span style:height={Math.max(4, (m.count / peak) * 65) + 'px'}></span>
      </button>
    {/each}
  </div>
  {#if months.length}<div class="axis">
      <small>{format.format(months[0].period)}</small><small
        >{format.format(months[months.length - 1].period)}</small
      >
    </div>{/if}
  <div class="section-title">
    <span class="upper">{fr ? 'Chronologie' : 'Timeline'}</span>{#if period}<button
        class="command"
        onclick={() => (period = '')}>{period} ×</button
      >{/if}
  </div>
  {#each entries as item (item.id)}
    <div class="collection">
      <small>{item.source.published} · Ch. {item.changed} · V{item.version}</small>
      <h3><a href={$link(item.path + data.suffix)}>{item.title[$locale]}</a></h3>
      {#if item.score !== null}<small
          >{fr ? 'Score de la théorie' : 'Theory score'} · {item.score}/100 {item.delta
            ? '(' + (item.delta > 0 ? '+' : '') + item.delta + ')'
            : ''}</small
        >{/if}
    </div>
  {/each}
</div>

<style>
  .months {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 5px;
    height: 104px;
  }
  .months button {
    display: flex;
    flex-direction: column;
    justify-content: end;
    align-items: center;
    border: 0;
    background: transparent;
    padding: 0;
    gap: 4px;
  }
  .months span {
    width: 100%;
    border-radius: 5px 5px 0 0;
    background: #963d52;
  }
  .months [aria-pressed='true'] span {
    background: #3e6e72;
  }
  .months button:disabled span {
    background: #8c8d95;
  }
  .axis {
    display: flex;
    justify-content: space-between;
    margin: 9px 0 14px;
  }
</style>
