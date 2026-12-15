<script lang="ts">
  import { base } from '$app/paths'
  import type { FieldState } from './cards/effects/state'
  import Cartography from './Cartography.svelte'
  import CharacterPreview from './CharacterPreview.svelte'
  import { tourCharacters, type TourCharacter, type TourCharacterId } from './tourCharacters'

  let {
    selection = $bindable(),
    character,
    field,
    resume,
    onStart,
    title = $bindable(),
  }: {
    selection: TourCharacterId
    character: TourCharacter
    field: FieldState
    resume: boolean
    onStart: () => void
    title?: HTMLHeadingElement
  } = $props()
</script>

<section
  class="launch"
  aria-label="Accueil"
  style:--island-cover={'url(' + base + '/ile-des-brumes.webp)'}
>
  <div class="launch-atlas"><Cartography /></div>
  <form
    onsubmit={(event) => {
      event.preventDefault()
      onStart()
    }}
  >
    <div class="launch-copy">
      <h1 bind:this={title} tabindex="-1">Greed <em>Island</em></h1>
      <p>
        Explore l’île en 3D et réunis les 100 cartes imposées dans ce jeu de fans de Hunter ×
        Hunter.
      </p>
      <button class="launch-start" type="submit">
        {resume ? 'Reprendre l’exploration' : 'Commencer l’exploration'}
        <span aria-hidden="true">→</span>
      </button>
      <a class="launch-link" href={`${base}/cards`}>Cartes et sorts</a>
      <a class="launch-link" lang="en" href={`${base}/guide`}>English guide</a>
      <a class="launch-link" href={`${base}/bestiaire`}>Bestiaire</a>
      <a class="launch-link" href={`${base}/personnages`}>Registre des personnages</a>
    </div>
    <div class="launch-preview"><CharacterPreview {character} {field} /></div>
    <fieldset>
      <legend>Personnage</legend>
      <div class="launch-roster">
        {#each tourCharacters as member (member.id)}
          <label>
            <input type="radio" name="character" value={member.id} bind:group={selection} />
            <span>{member.name}</span>
          </label>
        {/each}
      </div>
    </fieldset>
  </form>
</section>

<style>
  .launch-link {
    display: inline-flex;
    margin: 0.6rem 0 0 0.9rem;
    color: #fee4ae;
    text-underline-offset: 0.2em;
  }
</style>
