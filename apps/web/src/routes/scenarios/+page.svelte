<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import Scenario from './Scenario.svelte'
  import './scene.css'
  import './panels.css'
  import './controls.css'
  import './responsive.css'

  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
</script>

{#key data}
  {#if data.panel && data.chapter !== undefined && data.max !== undefined && data.panel.model.source}
    <Scenario panel={data.panel} chapter={data.chapter} max={data.max} />
  {:else}
    <Seo title="Hunter Scenario" noindex />
    <div class="scenario-stage scenario-empty" data-hatsu-pass>
      <section class="sc-paper">
        <h1>Hunter Scenario</h1>
        {#if !data.panel}
          <p>
            {fr ? 'Catalogue temporairement indisponible.' : 'Catalogue temporarily unavailable.'}
          </p>
          <a href={$link('/scenarios')}>{fr ? 'Réessayer' : 'Retry'}</a>
        {:else}
          <p>
            {data.panel.actors.length
              ? fr
                ? 'Acteur indisponible à ce chapitre. Choisissez un autre acteur.'
                : 'Participant unavailable at this chapter. Select another participant.'
              : fr
                ? 'Aucune relation exploitable à ce chapitre.'
                : 'No usable relationships at this chapter.'}
          </p>
          <form action={$link('/scenarios')} method="GET">
            <label
              >{fr ? 'Chapitre' : 'Chapter'}<input
                type="number"
                name="chapter"
                min="0"
                max={data.max}
                value={data.chapter}
                required
              /></label
            >
            {#if data.panel.actors.length}
              <label
                >{fr ? 'Acteur initial' : 'Initiator'}<select name="source"
                  >{#each data.panel.actors as a (a.id)}<option value={a.id}>{a.name}</option
                    >{/each}</select
                ></label
              >
            {/if}
            <button class="primary">{fr ? 'Explorer' : 'Explore'}</button>
            <a href={$link('/scenarios')}>{fr ? 'Réinitialiser' : 'Reset'}</a>
          </form>
        {/if}
      </section>
    </div>
  {/if}
{/key}
