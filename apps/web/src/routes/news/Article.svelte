<script lang="ts">
  import { untrack } from 'svelte'
  import { link } from '$lib/i18n'
  import Icon from '$lib/components/editorial/Icon.svelte'
  import { dateLabel } from '$lib/components/editorial/date'
  import type { Brief, Source } from './editions'
  import { names, pictos, related, readTime } from './journal'
  import type { Reader } from './reader.svelte'
  import NewsCard from './NewsCard.svelte'
  import Tools from './Tools.svelte'
  let { reader, item }: { reader: Reader; item: Brief } = $props()
  const lang = $derived(reader.lang)
  const fr = $derived(reader.fr)
  const copy = $derived(item[lang])
  const topic = $derived(names[lang][item.section])
  const following = $derived(reader.library.topics.includes(item.section))
  const read = $derived(reader.library.read.includes(item.slug))
  const sourceNames = $derived(
    fr
      ? { en: 'Anglais', fr: 'Français', ja: 'Japonais' }
      : { en: 'English', fr: 'French', ja: 'Japanese' },
  )
  function sourceLabel(source: Source) {
    if (source.name !== 'Yoshihiro Togashi') return source.name
    return source.name + (fr ? ' · Archive H×H Status' : ' · H×H Status archive')
  }
  $effect(() => {
    const slug = item.slug
    if (reader.ready) untrack(() => reader.markRead(slug))
  })
</script>

<div class="hn-back">
  <a href={$link('/news')}><Icon name="left" size={18} />Hunter News</a>
  <div class="hn-actions">
    <Tools {reader} {item} share />
  </div>
</div>
<div class="hn-reader">
  <article class={'hn-article ' + item.section}>
    <div class="hn-meta">
      <span class="hn-cat"><Icon name={pictos[item.section]} size={17} />{topic}</span>
      <time datetime={item.date}>{dateLabel(item.date, fr)}</time>
      <span>{readTime(item, lang)} min</span>
    </div>
    <h1>{copy.title}</h1>
    <p class="hn-intro">{copy.lead}</p>
    <img
      alt=""
      src={'/news/' + item.image + '.webp'}
      srcset={'/news/' + item.image + '-small.webp 660w, /news/' + item.image + '.webp 1200w'}
      sizes="(max-width: 930px) 95vw, 55vw"
      width="1200"
      height="800"
    />
    <p>{copy.body}</p>
    <section class="hn-sources">
      <h2>{fr ? 'Sources de la brève' : 'Story sources'}</h2>
      <p>
        {fr
          ? 'Les liens externes peuvent révéler des éléments de l’intrigue.'
          : 'External links may contain spoilers.'}
      </p>
      {#each item.sources as source, i (source.href)}
        <a href={source.href} target="_blank" rel="noopener noreferrer" hreflang={source.lang}>
          <span
            >{sourceLabel(source)}{#if item.sources[i - 1]?.name === source.name}
              · {fr ? 'billet précédent' : 'earlier post'}{/if}</span
          >
          <small>{sourceNames[source.lang]}</small><Icon name="external" size={17} />
        </a>
      {/each}
    </section>
    <button class="hn-mark" onclick={() => reader.toggleRead(item.slug)} disabled={!reader.ready}
      ><Icon name={read ? 'check' : 'chapter'} size={18} />{read
        ? fr
          ? 'Marquer comme non lue'
          : 'Mark as unread'
        : fr
          ? 'Marquer comme lue'
          : 'Mark as read'}</button
    >
  </article>
  <aside class="hn-related">
    <h2>{fr ? 'Dans le même dossier' : 'More on this topic'}</h2>
    <button
      class="hn-follow"
      aria-pressed={following}
      disabled={!reader.ready}
      onclick={() => reader.followTopic(item.section)}
    >
      <Icon name={following ? 'check' : 'plus'} size={18} />{following
        ? fr
          ? 'Ne plus suivre'
          : 'Unfollow'
        : fr
          ? 'Suivre'
          : 'Follow'} · {topic}
    </button>
    {#each related(item) as other (other.slug)}
      <NewsCard item={other} {reader} small />
    {/each}
  </aside>
</div>
