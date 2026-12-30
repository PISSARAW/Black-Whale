<script lang="ts">
  import Section from '$lib/archive/Section.svelte'
  import '$lib/archive/mission.css'
  import { onMount } from 'svelte'
  import { huntContractById } from '$lib/hunt/contracts/registry'
  import { editContract, encodeContract } from '$lib/hunt/contracts/share'
  import { validateContract } from '$lib/hunt/contracts/validate'
  import { link, locale, t } from '$lib/i18n'

  const template = huntContractById('royal-apartments')!
  let ready = $state(false)
  onMount(() => {
    ready = true
  })
  let title = $state('My pursuit')
  let titleFr = $state('Ma traque')
  let duration = $state(900)
  let lighting = $state<'normal' | 'low' | 'blackout'>('normal')
  let acoustics = $state<'clear' | 'reverberant' | 'masked'>('clear')
  let contract = $derived(
    editContract(template, {
      id: 'shared-pursuit',
      title: { en: title, fr: titleFr },
      description: {
        en: 'A player-authored Hunt contract.',
        fr: 'Un contrat de traque créé par un joueur.',
      },
      durationSeconds: duration,
      environment: { lighting, acoustics, sealableExits: lighting === 'blackout' },
    }),
  )
  let errors = $derived(validateContract(contract))
  let sharePath = $derived($link('/hunt?contract=' + encodeURIComponent(encodeContract(contract))))
</script>

<svelte:head><title>{$t.hunt.editor.seoTitle}</title></svelte:head>
<Section view="hunt-editor">
  <a class="ar-tag" href={$link('/hunt')}>← Black Whale · Hunt</a>
  <h1>{$t.hunt.editor.title}</h1>
  <section class="mission">
    <div
      class="mission-image"
      class:low={lighting === 'low'}
      class:blackout={lighting === 'blackout'}
    >
      <img src="/photos/timeline/vvip-corridor.webp" alt="" />
      <div class="preview">
        <p class="ar-tag">{$locale === 'fr' ? 'Aperçu du contrat' : 'Contract preview'}</p>
        <h2>{$locale === 'fr' ? titleFr : title}</h2>
        <span
          >{duration ?? '–'} s · {$t.hunt.editor.lightingOptions[lighting]} · {$t.hunt.editor
            .acousticsOptions[acoustics]}</span
        >
      </div>
    </div>
    <div class="mission-body">
      <fieldset disabled={!ready} aria-busy={!ready}>
        <label>{$t.hunt.editor.englishTitle}<input bind:value={title} /></label>
        <label>{$t.hunt.editor.frenchTitle}<input bind:value={titleFr} /></label>
        <label
          >{$t.hunt.editor.duration}<input
            type="number"
            min="60"
            max="1800"
            bind:value={duration}
          /></label
        >
        <label
          >{$t.hunt.editor.lighting}<select bind:value={lighting}
            ><option value="normal">{$t.hunt.editor.lightingOptions.normal}</option><option
              value="low">{$t.hunt.editor.lightingOptions.low}</option
            ><option value="blackout">{$t.hunt.editor.lightingOptions.blackout}</option></select
          ></label
        >
        <label
          >{$t.hunt.editor.acoustics}<select bind:value={acoustics}
            ><option value="clear">{$t.hunt.editor.acousticsOptions.clear}</option><option
              value="reverberant">{$t.hunt.editor.acousticsOptions.reverberant}</option
            ><option value="masked">{$t.hunt.editor.acousticsOptions.masked}</option></select
          ></label
        >
      </fieldset>
      {#if ready && errors.length}
        <p role="status">
          {$locale === 'fr'
            ? 'Renseignez les deux titres et une durée entière entre 60 et 1 800 secondes.'
            : 'Enter both titles and a whole duration between 60 and 1,800 seconds.'}
        </p>
      {:else if ready}
        <a class="ar-primary" href={sharePath}>{$t.hunt.editor.playAndShare}</a>
      {/if}
    </div>
  </section>
</Section>

<style>
  .mission-image {
    display: flex;
    align-items: end;
  }
  .low img {
    filter: brightness(0.5) saturate(0.7);
  }
  .blackout img {
    filter: brightness(0.16) saturate(0.4);
  }
  .preview {
    position: relative;
    width: 100%;
    padding: 80px clamp(20px, 3vw, 38px) 28px;
    background: linear-gradient(transparent, #060d17ed 65%);
  }
  h2 {
    margin-block: 8px;
  }
  fieldset {
    border: 0;
    padding: 0;
    margin: 0 0 24px;
    min-width: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px;
  }
  label {
    font-size: 14px;
    display: grid;
    min-width: 0;
    align-content: end;
    gap: 6px;
    color: var(--muted);
  }
  label :is(input, select) {
    font-size: 16px;
  }
  label:nth-child(3) {
    grid-column: 1/-1;
  }
  p[role='status'] {
    color: #ffc1be;
  }
  @media (max-width: 550px) {
    fieldset {
      grid-template-columns: 1fr;
    }
  }
</style>
