<script lang="ts">
  import { onMount } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { collectionSchema, publisherSchema } from '$lib/seo/schema'
  import type { PageData } from './$types'
  import { Notebook } from './notebook.svelte'
  import { records, frequent, suggested } from './model'
  import Tools from './Tools.svelte'
  import Finder from './Finder.svelte'
  import Rows from './Rows.svelte'
  import Directory from './Directory.svelte'
  import './questions.css'
  let { data }: { data: PageData } = $props()
  const index = $derived(data.index)
  const rows = $derived(records(index))
  const fr = $derived($locale === 'fr')
  const notebook = new Notebook()
  onMount(() => notebook.connect())
  const title = $derived(fr ? 'Questions sur le Black Whale' : 'Black Whale questions')
  const description = $derived(
    fr
      ? 'Retrouve une scène de la guerre de succession, vérifie un détail dans son chapitre ou explore la carte du navire.'
      : 'Find a Succession War scene, check a detail against its chapter or explore the ship map.',
  )
  const picks = $derived(frequent(rows, notebook.book.counts))
  const more = $derived(suggested(rows, notebook.book.recent, picks))
</script>

<Seo
  {title}
  {description}
  jsonLd={[
    collectionSchema({
      name: title,
      description,
      path: $link('/questions'),
      items: index.folders.map((t) => ({ name: t.title, path: $link(t.path) })),
    }),
    publisherSchema(),
  ]}
/>
<div class="aq" data-hatsu-pass>
  <div class="aq-cover">
    <img src="/voyage/black-whale-at-sea.jpg" alt="" fetchpriority="high" />
  </div>
  <div class="aq-wrap">
    <Tools {rows} {notebook} cap={index.cap} />
    <header>
      <div class="aq-kicker">
        {rows.length} questions · {index.cap === null
          ? index.folders.length + (fr ? ' dossiers' : ' topics')
          : (fr ? 'Jusqu’au ch. ' : 'Through ch. ') + index.cap}
      </div>
      <h1>
        {#if fr}Questions sur le <br />Black Whale{:else}Black Whale <br />questions{/if}
      </h1>
    </header>
    {#if rows.length}
      {#key index.cap}
        <Finder {rows} cap={index.cap}>
          <Directory {index} plan={data.plan} />
          <div class="lists">
            <section>
              <div class="aq-heading">
                <h2>{fr ? 'Questions fréquentes' : 'Frequently asked questions'}</h2>
              </div>
              <Rows items={picks} {notebook} />
            </section>
            {#if more.length}
              <section>
                <div class="aq-heading"><h2>{fr ? 'Pour toi' : 'For you'}</h2></div>
                <Rows items={more} {notebook} />
              </section>
            {/if}
          </div>
        </Finder>
      {/key}
    {:else}
      <p>
        {fr
          ? 'Les premières questions s’ouvrent au chapitre 359. Tu peux modifier ta limite de lecture dans le menu du site.'
          : 'The first questions unlock at chapter 359. You can change your reading limit in the site menu.'}
      </p>
    {/if}
    <footer class="aq-footer">
      <a href={$link('/')}>Explore Black Whale</a><a href={$link('/cite')}
        >{fr ? 'Dossiers et sources' : 'Research briefs'}</a
      >
      <a href={$link('/timeline')}>Timeline</a><a href={$link('/ship')}>Ship</a><a
        href={$link('/tour')}>Black Whale Tour</a
      >
    </footer>
  </div>
</div>

<style>
  header {
    padding: 27px 0;
  }
  h1 {
    margin-top: 14px;
  }
  .lists {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 5%;
    margin-top: 34px;
  }
  @media (max-width: 850px) {
    .lists {
      grid-template-columns: 1fr;
      gap: 22px;
      margin-top: 22px;
    }
  }
  @media (max-width: 640px) {
    header {
      padding: 22px 0;
    }
    h1 {
      margin-top: 9px;
    }
  }
</style>
