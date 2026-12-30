<script lang="ts">
  import { link } from '$lib/i18n'
  import { dateLabel } from '$lib/components/editorial/date'
  import Icon from '$lib/components/editorial/Icon.svelte'
  import { route, pictos } from './journal'
  import { editions } from './editions'
  import { cover, type Reader } from './reader.svelte'
  import Tools from './Tools.svelte'
  let { reader }: { reader: Reader } = $props()
  const fr = $derived(reader.fr)
  const headline = $derived(cover[reader.lang])
  const highlights = $derived([
    {
      slug: 'jump-420',
      label: fr ? 'Dernier chapitre publié' : 'Latest chapter',
      title: fr ? 'Chapitre 420' : 'Chapter 420',
    },
    {
      slug: 'togashi-430',
      label: fr ? 'Dans l’atelier' : 'In the studio',
      title: fr ? 'Manuscrit 430 terminé' : 'Manuscript 430 complete',
    },
    {
      slug: 'kana-39',
      label: fr ? 'En librairie en France' : 'French bookstores',
      title: fr ? 'Tome 39 chez Kana' : 'Volume 39 from Kana',
    },
  ])
</script>

<section class="hn-cover" aria-label={fr ? 'À la une' : 'Top stories'}>
  <article class="hn-lead">
    <img
      alt=""
      src={'/news/' + cover.image + '.webp'}
      srcset={'/news/' + cover.image + '-small.webp 660w, /news/' + cover.image + '.webp 1200w'}
      sizes="(max-width: 930px) 95vw, 48vw"
      fetchpriority="high"
      width="1200"
      height="800"
    />
    <div class="hn-copy">
      <div class="hn-eyebrow"><Icon name="paper" size={17} />{fr ? 'À la une' : 'Top story'}</div>
      <div class="hn-credit">
        {cover.sources[0].name} <span>·</span>
        <time datetime={cover.date}>{dateLabel(cover.date, fr)}</time>
      </div>
      <h2><a href={$link(route(cover))}>{headline.title}</a></h2>
      <p>{headline.lead}</p>
      <div class="hn-actions">
        <a class="hn-pill" href={$link(route(cover))} tabindex="-1"
          >{fr ? 'Lire la brève' : 'Read story'}<Icon name="arrow" size={18} /></a
        >
        <Tools {reader} item={cover} share />
      </div>
    </div>
  </article>
  <aside class="hn-report">
    <h2>{fr ? 'Où en est le manga ?' : 'Series at a glance'}</h2>
    {#each highlights as row (row.slug)}
      {@const item = editions.find((i) => i.slug === row.slug)}
      {#if item}
        <a href={$link(route(item))} class={'hn-stat ' + item.section}>
          <span class="hn-symbol"><Icon name={pictos[item.section]} size={23} /></span>
          <div>
            <span class="hn-cat">{row.label}</span>
            <h3>{row.title}</h3>
            <time datetime={item.date}>{dateLabel(item.date, fr)}</time>
          </div>
          <Icon name="right" size={18} />
        </a>
      {/if}
    {/each}
  </aside>
</section>
