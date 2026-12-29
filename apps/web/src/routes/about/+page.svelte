<script lang="ts">
  import { base } from '$app/paths'
  import { page } from '$app/stores'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import Seo from '$lib/components/Seo.svelte'
  import { articleSchema, breadcrumbSchema, publisherSchema } from '$lib/seo/schema'
  import { SOCIAL_PROFILES } from '$lib/seo/social'
  import { catalogueUrl, licenceUrl } from '$lib/reading/citation'
  import { link, locale, t, LOCALE_TAGS } from '$lib/i18n'
  import type { PageData } from './$types'
  import Icon from './Icon.svelte'
  import ship from './ship.svg'
  import './about.css'
  import './sections.css'
  import './shell.css'

  let { data }: { data: PageData } = $props()
  const sections = [
    { id: 'project', icon: 'compass' },
    { id: 'method', icon: 'book' },
    { id: 'spoilers', icon: 'hide' },
    { id: 'contribute', icon: 'people' },
  ] as const
  type Section = (typeof sections)[number]['id']
  const copy = $derived($t.discovery.about)
  const requested = $derived($page.url.searchParams.get('section'))
  const active = $derived(sections.find(({ id }) => id === requested)?.id ?? 'project')
  const updated = $derived(
    new Intl.DateTimeFormat($t.common.intlLocale, { dateStyle: 'long', timeZone: 'UTC' }).format(
      new Date(data.modifiedAt),
    ),
  )
  let scrollY = $state(0)

  // Keep the selected section on reload, language changes and non-scripted visits.
  function sectionLink(id: Section) {
    const params = new SvelteURLSearchParams($page.url.search)
    if (id === 'project') params.delete('section')
    else params.set('section', id)
    return $link('/about') + (params.size ? '?' + params : '') + '#about-sections'
  }

  function focusMethod(event: MouseEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    document.getElementById('about-method')?.focus({ preventScroll: true })
  }

  function moveSection(event: KeyboardEvent, index: number) {
    const count = sections.length
    const keys: Record<string, number> = {
      ArrowLeft: (index + count - 1) % count,
      ArrowRight: (index + 1) % count,
      Home: 0,
      End: count - 1,
    }
    const next = keys[event.key]
    if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const anchor = document.getElementById('about-' + sections[next].id)
    anchor?.focus({ preventScroll: true })
    anchor?.click()
  }
</script>

<svelte:window bind:scrollY />

<Seo
  title={copy.title}
  description={copy.seoDescription}
  type="article"
  jsonLd={[
    articleSchema({
      name: copy.title,
      path: $link('/about'),
      description: copy.seoDescription,
      language: LOCALE_TAGS[$locale].html,
      modifiedAt: data.modifiedAt,
      type: 'AboutPage',
      mainEntity: { '@id': 'https://exploreblackwhale.com/#publisher' },
    }),
    publisherSchema(),
    breadcrumbSchema([
      { name: $t.common.home, path: $link('/') },
      { name: copy.title, path: $link('/about') },
    ]),
  ]}
/>

<article class="about-page" class:scrolled={scrollY > 24}>
  <header class="hero">
    <div class="scene">
      <img
        src="{base}/voyage/la-traversee-affiche.webp"
        alt=""
        width="960"
        height="540"
        fetchpriority="high"
      />
    </div>
    <div class="intro">
      <p class="page-label">{copy.nav}</p>
      <h1>Explore Black&nbsp;Whale</h1>
      <p class="lede">{copy.lede}</p>
      <div class="actions">
        <a
          class="primary"
          href={sectionLink('method')}
          data-sveltekit-keepfocus
          onclick={focusMethod}>{copy.ourMethod}<Icon name="arrow-down" /></a
        >
        <a class="secondary" href={$link('/tour/sources')}
          ><span>{copy.register}</span><Icon name="up-right" /></a
        >
      </div>
    </div>
  </header>

  <nav id="about-sections" aria-label={copy.nav} data-sveltekit-noscroll data-sveltekit-keepfocus>
    {#each sections as section, index (section.id)}
      <a
        id="about-{section.id}"
        href={sectionLink(section.id)}
        aria-current={active === section.id ? 'location' : undefined}
        onkeydown={(event) => moveSection(event, index)}
      >
        <Icon name={section.icon} />
        {copy.tabs[section.id]}
      </a>
    {/each}
  </nav>

  <div class="panes" aria-live="polite">
    <section class="pane project" hidden={active !== 'project'} aria-labelledby="about-project">
      <div class="orbit">
        <img
          class="planet"
          src="{base}/earth/globe-preview.webp"
          alt=""
          width="1080"
          height="1080"
          decoding="async"
        />
      </div>
      <div class="copy">
        <div class="kicker">{copy.chapters(data.coverage.first, data.coverage.last)}</div>
        <h2>{copy.scopeTitle}</h2>
        <p>{copy.scope(data.coverage.first, data.coverage.last)}</p>
        <p>{copy.maintainer}</p>
      </div>
    </section>

    <section class="pane method" hidden={active !== 'method'} aria-labelledby="about-method">
      <img class="drawing" src={ship} alt="" width="400" height="334" />
      <div class="copy">
        <h2>{copy.methodTitle}</h2>
        <p>{copy.method}</p>
        <p>{copy.uses}</p>
        <details>
          <summary>{copy.example}<Icon name="down" /></summary>
          <p>{data.example?.explanation ?? copy.restricted}</p>
        </details>
        <a class="text-link" href={$link('/tour/sources')}>
          <span>{copy.shipSources}</span><Icon name="up-right" />
        </a>
      </div>
    </section>

    <section class="pane spoilers" hidden={active !== 'spoilers'} aria-labelledby="about-spoilers">
      <div class="demo">
        <div class="demo-title"><Icon name="book" />{copy.demo}</div>
        <div class="choice" role="group" aria-label={copy.demo}>
          {#each [358, 359] as chapter (chapter)}
            <label>
              <input type="radio" name="example-limit" value={chapter} checked={chapter === 358} />
              {copy.readTo(chapter)}
            </label>
          {/each}
        </div>
        <div class="preview" aria-live="polite">
          <div class="muted-title">{copy.chapter}</div>
          <div class="veiled"><Icon name="hide" />{copy.hidden}</div>
          <div class="reveal">{data.example?.summary ?? copy.restricted}</div>
        </div>
      </div>
      <div class="copy">
        <h2>{copy.spoilersTitle}</h2>
        <p>{copy.spoilers}</p>
        <h3>{copy.uncertaintyTitle}</h3>
        <p>{copy.uncertainty}</p>
      </div>
    </section>

    <section
      class="pane contribute"
      hidden={active !== 'contribute'}
      aria-labelledby="about-contribute"
    >
      <div class="copy">
        <h2>{copy.correctionsTitle}</h2>
        <p>{copy.corrections}</p>
        <a class="primary" href={catalogueUrl} rel="noreferrer" target="_blank">
          <Icon name="git" />{copy.repository}<Icon name="up-right" />
        </a>
      </div>
      <div class="copy">
        <h2>{copy.reuse}</h2>
        <p>{copy.licences}</p>
        <a class="license" href={licenceUrl} target="_blank" rel="license noreferrer">
          <span>{copy.maps}</span><strong>CC BY 4.0 <Icon name="up-right" /></strong>
        </a>
        <a
          class="license"
          href="https://opensource.org/license/mit"
          target="_blank"
          rel="license noreferrer"
        >
          <span>{copy.code}</span><strong>MIT <Icon name="up-right" /></strong>
        </a>
      </div>
    </section>
  </div>

  <footer>
    <div class="social">
      <div class="follow">
        <h3>{copy.follow}</h3>
        <a class="community text-link" href={$link('/community')}>
          <span>{copy.community}</span><Icon name="up-right" />
        </a>
      </div>
      <nav class="social-links" aria-label={copy.social}>
        {#each SOCIAL_PROFILES as profile (profile.network)}
          <a href={profile.url} rel="me external" aria-label="{profile.network} · {profile.handle}">
            <Icon name={profile.network} /><span>{profile.handle}</span>
          </a>
        {/each}
      </nav>
    </div>
    <div class="credits">
      <p>{copy.disclaimer}</p>
      <time datetime={data.modifiedAt}>{copy.updated(updated)}</time>
    </div>
  </footer>
</article>
