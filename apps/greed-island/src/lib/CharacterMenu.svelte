<script lang="ts">
  import CharacterPreview from './CharacterPreview.svelte'
  import { tourCharacters, type TourCharacter, type TourCharacterId } from './tourCharacters'

  let {
    selection = $bindable(),
    character,
    resume,
    onStart,
  }: {
    selection: TourCharacterId
    character: TourCharacter
    resume: boolean
    onStart: () => void
  } = $props()
</script>

<section class="character-menu" aria-label="Personnages de Tour">
  <form
    onsubmit={(event) => {
      event.preventDefault()
      onStart()
    }}
  >
    <fieldset>
      <legend>Choisis ton personnage</legend>
      <div class="roster">
        {#each tourCharacters as character (character.id)}
          <label>
            <input type="radio" name="character" value={character.id} bind:group={selection} />
            <span>{character.name}</span>
          </label>
        {/each}
      </div>
    </fieldset>
    <div class="preview"><CharacterPreview {character} /></div>
    <button class="start" type="submit">
      {resume ? 'Reprendre l’exploration' : 'Commencer l’exploration'}
    </button>
  </form>
</section>

<style>
  .character-menu {
    overflow: hidden;
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--panel);
  }

  form {
    --menu-padding: clamp(1.25rem, 3.5vw, 2.3rem);
    display: grid;
    grid-template:
      'roster preview' 1fr
      'start preview' auto / minmax(0, 27rem) minmax(0, 1fr);
    row-gap: 1.4rem;
  }

  fieldset {
    grid-area: roster;
    min-width: 0;
    margin: var(--menu-padding) var(--menu-padding) 0;
    padding: 0;
    border: 0;
  }

  legend {
    margin-bottom: 1.15rem;
    padding: 0;
    font: 400 clamp(1.45rem, 3.2vw, 2rem) var(--display);
  }

  .roster {
    display: grid;
    gap: 0.5rem;
  }

  label {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-height: 46px;
    padding: 0.55rem 0.8rem;
    border: 1px solid var(--border);
    border-radius: 7px;
    background: #1d2b29;
    cursor: pointer;
  }

  label:hover {
    border-color: #9f865f;
  }

  label:has(:checked) {
    border-color: #cfad75;
    background: #3b3326;
    color: #ffebc5;
  }

  input {
    margin: 0;
    accent-color: var(--gold);
  }

  .preview {
    display: grid;
    grid-area: preview;
    min-width: 0;
    border-left: 1px solid var(--border);
  }

  .start {
    grid-area: start;
    min-height: 46px;
    margin: 0 var(--menu-padding) var(--menu-padding);
    padding: 0.6rem 1rem;
    border: 1px solid #f6dba5;
    border-radius: 7px;
    background: var(--gold);
    color: #231b10;
    font-weight: 650;
    cursor: pointer;
  }

  .start:hover {
    background: #ffe4b2;
  }

  @media (max-width: 680px) {
    form {
      grid-template: 'roster' 'preview' 'start' / minmax(0, 1fr);
    }

    .preview {
      border-left: 0;
    }
  }
</style>
