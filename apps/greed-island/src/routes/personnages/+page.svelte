<script lang="ts">
  import Metadata from '$lib/discovery/Metadata.svelte'
  import { goto } from '$app/navigation'
  import { base } from '$app/paths'
  import { page } from '$app/stores'
  import CastAudio from '$lib/cast/CastAudio.svelte'
  import CastModel from '$lib/cast/CastModel.svelte'
  import {
    appearanceSource,
    castById,
    castId,
    castVersionLabels,
    groupLabels,
    islandCast,
  } from '$lib/cast/catalogue'
  import { editionDetails } from '$lib/cast/editionLooks'
  import { hasVisualAppearance, preferredCastEdition } from '$lib/cast/preferredEdition'
  import { castNenTechniques, hasCastTen } from '$lib/cast/ten'
  import './cast.css'

  let query = $state('')
  let versionChoices = $state<Record<string, number>>({})
  let character = $derived(castById.get($page.url.searchParams.get('nom') ?? '') ?? islandCast[0])
  let preferredVersion = $derived(preferredCastEdition(character.appearances))
  let version = $derived(versionChoices[character.id] ?? preferredVersion)
  let presence = $derived(character.appearances[version])
  let modelVersion = $derived(hasVisualAppearance(presence) ? version : preferredVersion)
  let visual = $derived(editionDetails(character.id, modelVersion))
  let search = $derived(castId(query))
  let groups = $derived(
    Object.entries(groupLabels)
      .map(([id, label]) => ({
        label,
        characters: islandCast.filter((item) => item.group === id && item.id.includes(search)),
      }))
      .filter((group) => group.characters.length),
  )

  function select(event: Event & { currentTarget: HTMLSelectElement }) {
    const url = new URL($page.url)
    url.searchParams.set('nom', event.currentTarget.value)
    void goto(url, { keepFocus: true, noScroll: true })
  }

  function chooseVersion(index: number) {
    versionChoices[character.id] = index
  }
</script>

<Metadata
  path="/personnages"
  title="Registre des personnages de Greed Island"
  description="Retrouvez les personnages de Greed Island, leurs apparitions, leurs voix et leurs techniques de Nen dans Hunter × Hunter."
  kind="CollectionPage"
/>

<main class="cast-page">
  <nav aria-label="Greed Island">
    <a href={`${base}/`}>Retour à l’expédition</a>
    <a href={`${base}/lieux`}>Lieux en 3D</a>
  </nav>

  <header class="masthead">
    <div>
      <p class="region">Greed Island</p>
      <h1>Registre des personnages</h1>
    </div>
    <div class="pickers">
      <label
        >Rechercher <input
          type="search"
          bind:value={query}
          placeholder="Nom du personnage"
        /></label
      >
      <label>
        Personnage
        <select value={character.id} onchange={select} disabled={!groups.length}>
          {#if !groups.some((group) => group.characters.includes(character))}
            <option value={character.id} disabled
              >{groups.length ? 'Choisir un résultat' : 'Aucun résultat'}</option
            >
          {/if}
          {#each groups as group (group.label)}
            <optgroup label={group.label}>
              {#each group.characters as item (item.id)}
                <option value={item.id}>{item.name}</option>
              {/each}
            </optgroup>
          {/each}
        </select>
      </label>
    </div>
  </header>

  <article class="dossier" aria-labelledby="cast-name">
    <div class="portrait">
      <CastModel {character} version={modelVersion} />
      <p class="visual-note">
        {#if modelVersion !== version}Aperçu selon l’édition « {castVersionLabels[modelVersion]} ».{/if}
        {visual?.note ?? character.appearance}
        {#if visual}
          <a class="source" href={visual.source} target="_blank" rel="noreferrer"
            >Références visuelles</a
          >
        {/if}
      </p>
    </div>
    <div class="identity">
      <p class="region">{groupLabels[character.group]}</p>
      <h2 id="cast-name">{character.name}</h2>
      <div class="versions" aria-label="Versions" role="group">
        {#each castVersionLabels as label, index (label)}
          <button
            type="button"
            onclick={() => chooseVersion(index)}
            aria-pressed={version === index}
          >
            {label}
          </button>
        {/each}
      </div>
      <p class="appearance">
        {#if presence}
          <a href={appearanceSource(presence, version)} target="_blank" rel="noreferrer"
            >{presence}</a
          >
        {:else}
          Présence non relevée dans cet arc pour cette version.
        {/if}
      </p>
      <dl>
        <dt>Personnalité</dt>
        <dd>{character.personality}</dd>
        <dt>Comportement dans l’arc</dt>
        <dd>{character.behavior}</dd>
        <dt>Direction de voix</dt>
        <dd>{character.delivery}</dd>
      </dl>
      {#if character.reference}
        <a class="source" href={character.reference} target="_blank" rel="noreferrer"
          >Source du profil</a
        >
      {/if}
    </div>
  </article>
  <div class="study">
    {#key character.id}
      <CastAudio {character} {version} />
    {/key}
    <section aria-label="Techniques de Nen">
      {#if hasCastTen(character)}
        <h2>Nen de base</h2>
        <ul class="techniques">
          {#each castNenTechniques as technique (technique.mode)}
            <li>
              <h3>{technique.label}</h3>
              <p>{technique.description}</p>
            </li>
          {/each}
        </ul>
        <a
          class="source"
          href="https://www.ntv.co.jp/hunterhunter/dictionary/"
          target="_blank"
          rel="noreferrer">Source sur le Nen de base</a
        >
      {/if}
      <h2>Hatsu</h2>
      {#if character.hatsu?.length}
        <ul class="techniques">
          {#each character.hatsu as ability (ability.name)}
            <li>
              <h3>{ability.name}</h3>
              <p>{ability.description}</p>
              <a class="source" href={ability.source} target="_blank" rel="noreferrer"
                >Source de la technique</a
              >
            </li>
          {/each}
        </ul>
      {:else}
        <p>Aucun Hatsu personnel confirmé pour cette entrée.</p>
      {/if}
    </section>
  </div>
</main>
