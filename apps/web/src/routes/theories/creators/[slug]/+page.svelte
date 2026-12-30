<script lang="ts">
  import CreatorPanel from './CreatorPanel.svelte'
  import { goto } from '$app/navigation'
  import { page } from '$app/state'
  import { tick } from 'svelte'
  import Gallery from '../../gallery/Gallery.svelte'
  import { profilePath } from '../../gallery/catalog'
  import Works from './Works.svelte'
  import Activity from './Activity.svelte'
  import Compare from './Compare.svelte'
  import TheoryLanguages from '$lib/components/TheoryLanguages.svelte'
  import CitableAnswers from '$lib/components/CitableAnswers.svelte'
  import { creatorAnswers, questionSchema } from '$lib/seo/theoryAnswers'
  import { locale, link as localLink } from '$lib/i18n'
  import ShareKit from '$lib/components/ShareKit.svelte'
  import { SITE_URL } from '$lib/seo/config'
  import { shareKit } from '$lib/seo/share'
  import Seo from '$lib/components/Seo.svelte'
  import { creatorMetadata } from '$lib/seo/creator'
  import type { PageData, ActionData } from './$types'
  import '../../gallery/surface.css'
  let { data, form }: { data: PageData; form: ActionData } = $props()
  const fr = $derived($locale === 'fr')
  const profile = $derived(data.profile)
  const hash = $derived(page.url.hash.slice(1))
  const tab = $derived(
    hash.startsWith('qa-')
      ? 'share'
      : ['activity', 'compare', 'share'].includes(hash)
        ? hash
        : 'publications',
  )
  function open(slug: string) {
    void goto($localLink(profilePath(slug, data.suffix)), { keepFocus: true, noScroll: true })
  }
  let gallery = $state<Gallery>()
  let ledger = $state<HTMLElement>()
  $effect(() => {
    const target = hash
    const node = ledger
    const current = profile.slug
    if (!node || !current) return
    if (!target) {
      node.scrollTop = 0
      return
    }
    void tick().then(() => {
      const section = document.getElementById(target)
      if (!section || !node.contains(section)) return
      if (target === 'share') section.querySelector('details.share')?.setAttribute('open', '')
      section.scrollIntoView({ block: 'start' })
    })
  })
  const meta = $derived(creatorMetadata(profile, $locale))
  const origins = {
    publication: { fr: 'D’après la publication', en: 'From the publication' },
    channel: { fr: 'Chaîne YouTube', en: 'YouTube channel' },
    declared: { fr: 'Lien indiqué par le créateur', en: 'Shared by the creator' },
    index: { fr: 'Chaîne trouvée dans un annuaire', en: 'Channel listed in a directory' },
  }
  const kit = $derived(
    shareKit(
      {
        kind: 'creator',
        path: '/theories/creators/' + profile.slug,
        author: profile.author,
        platform: profile.platform,
        title: meta.title,
        chapter: data.chapter,
        historical: !!data.suffix,
      },
      $locale,
    ),
  )
  const answers = $derived(creatorAnswers(profile.items, $locale, kit.url))
</script>

<svelte:head>
  <link
    rel="describedby"
    type="application/ld+json"
    href={$localLink('/theories/graph.jsonld' + data.suffix)}
  />
  <link
    rel="alternate"
    type="text/markdown"
    href={$localLink('/theories/creators/' + profile.slug + '/source.md' + data.suffix)}
  />
</svelte:head>

<Seo
  image={kit.card}
  imageAlt={kit.alt}
  title={meta.title}
  description={meta.description}
  jsonLd={{ ...meta.jsonLd, hasPart: questionSchema(answers) }}
  translateJsonLd={false}
/>

<div class="creator-hall">
  <Gallery
    artists={data.artists}
    selected={profile.slug}
    select={open}
    suffix={data.suffix}
    bind:this={gallery}
    works={profile.items}
  />
  <section bind:this={ledger} class="ledger" aria-label={profile.author}>
    <CreatorPanel {data} {tab} />
    {#if form?.busy}<p role="alert">
        {fr
          ? 'Trop de demandes. Réessayez dans une minute.'
          : 'Too many requests. Try again in a minute.'}
      </p>{/if}
    {#key profile.slug}
      <div hidden={tab !== 'publications'}>
        <Works
          {data}
          project={gallery?.available() ? (work) => gallery?.project(work) : undefined}
        />
        <p class="notice">
          {fr
            ? 'Un vote par version et par navigateur. Les votes et abonnements restent liés à ce navigateur. Les liens externes peuvent contenir des spoilers.'
            : 'One vote per version and browser. Votes and subscriptions are tied to this browser. External links may contain spoilers.'}
        </p>
      </div>
      {#if tab === 'activity'}<Activity {data} />{/if}
      {#if tab === 'compare'}<Compare {data} />{/if}
      <div hidden={tab !== 'share'} id="share">
        <h2>{fr ? 'Profil et partage' : 'Profile & sharing'}</h2>
        <TheoryLanguages path={'/theories/creators/' + profile.slug} suffix={data.suffix} />

        <small>{profile.topics.map((topic) => topic[$locale]).join(' · ')}</small>
        <p>
          <time datetime={profile.first}>{profile.first}</time>
          {#if profile.last !== profile.first}
            – <time datetime={profile.last}>{profile.last}</time>{/if}
          · {profile.publications}
          {profile.publications === 1 ? 'publication' : 'publications'}
        </p>
        <p>
          {fr
            ? 'Profil éditorial des publications recensées, y compris les reprises. Les sources externes peuvent contenir des spoilers.'
            : 'Editorial profile of listed publications, including reposts. External sources may contain spoilers.'}
        </p>
        {#if profile.accounts.length}
          <ul class="accounts">
            {#each profile.accounts as account (account.url)}
              <li>
                <a href={account.url} rel="noreferrer"
                  >{account.network} {account.alias ?? profile.author} ↗</a
                >
                <small>{origins[account.origin][$locale]}</small>
              </li>
            {/each}
          </ul>
        {/if}
        <div>
          {#key kit.shareUrl}<ShareKit
              preview={kit.card.slice(SITE_URL.length).replace('/card.png?', '/card.svg?')}
              kit={{
                ...kit,
                card: kit.card.slice(SITE_URL.length),
                badge: kit.badge.slice(SITE_URL.length),
              }}
              result={profile.items.length +
                (fr ? ' théories · ' : ' theories · ') +
                profile.confirmed +
                (fr ? ' confirmées · ' : ' confirmed · ') +
                profile.refuted +
                (fr ? ' réfutées' : ' refuted')}
            />{/key}
        </div>

        <CitableAnswers {answers} />
      </div>
    {/key}
  </section>
</div>

<style>
  .accounts {
    list-style: none;
    padding: 0;
  }
  .accounts li {
    display: grid;
    gap: 3px;
    padding: 12px 0;
    border-bottom: 1px solid var(--edge);
  }
</style>
