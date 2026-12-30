<script lang="ts">
  import { link } from '$lib/i18n'
  import { dateLabel } from '$lib/components/editorial/date'
  import Icon from '$lib/components/editorial/Icon.svelte'
  import { names, route, pictos } from './journal'
  import type { Brief } from './editions'
  import type { Reader } from './reader.svelte'
  import Tools from './Tools.svelte'

  let { item, reader, small = false }: { item: Brief; reader: Reader; small?: boolean } = $props()
  const copy = $derived(item[reader.lang])
  const read = $derived(reader.library.read.includes(item.slug))
</script>

<article class={'hn-card ' + item.section} class:small class:read>
  {#if !small}
    <img
      alt=""
      loading="lazy"
      src={'/news/' + item.image + '-small.webp'}
      width="660"
      height="440"
    />
  {/if}
  <div class="hn-info">
    <div class="hn-meta">
      <span class="hn-cat"
        ><Icon name={pictos[item.section]} size={15} />{names[reader.lang][item.section]}</span
      >
      <time datetime={item.date}>{dateLabel(item.date, reader.fr)}</time>
      {#if read}<span class="hn-read" aria-label={reader.fr ? 'Lu' : 'Read'}
          ><Icon name="check" size={15} /></span
        >{/if}
    </div>
    <h3><a href={$link(route(item))}>{copy.title}</a></h3>
    {#if !small}<p>{copy.lead}</p>{/if}
    <span class="hn-by">{item.sources[0].name}</span>
  </div>
  <Tools {reader} {item} />
</article>
