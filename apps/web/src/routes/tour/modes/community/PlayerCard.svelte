<script lang="ts">
  import { locale } from '$lib/i18n'
  import { club } from '$lib/games/client.svelte'
  import type { Game } from '$lib/games/catalog'
  import type { Player } from '$lib/games/platform'
  import GameIcon from '../GameIcon.svelte'
  let { me, games }: { me: Player; games: Game[] } = $props()
  const model = club()
  const fr = $derived($locale === 'fr')
  let avatar = $state<NonNullable<Player['avatar']>>('free')
  let tagline = $state('')
  let sharing = $state(false)
  let editing = $state(false)
  function edit() {
    avatar = me.avatar ?? 'free'
    tagline = me.tagline ?? ''
    sharing = !!me.sharing
    editing = true
  }
  async function save(event: SubmitEvent) {
    event.preventDefault()
    if (await model.run({ action: 'customize', avatar, tagline: tagline.trim(), sharing }))
      editing = false
  }
</script>

{#if editing}
  <form onsubmit={save}>
    <fieldset>
      <legend>{fr ? 'Avatar du Club' : 'Club avatar'}</legend>
      <div class="line">
        {#each games as game (game.id)}
          <button
            type="button"
            aria-pressed={avatar === game.id}
            aria-label={game.title}
            onclick={() => (avatar = game.id)}><GameIcon id={game.id} size={44} /></button
          >
        {/each}
      </div>
    </fieldset>
    <label
      >{fr ? 'Devise' : 'Tagline'}<input type="text" maxlength="72" bind:value={tagline} /></label
    >
    <label class="line"
      ><input type="checkbox" bind:checked={sharing} />{fr
        ? 'Partager mes succès et leurs dates avec mes amis'
        : 'Share achievements and unlock dates with my friends'}</label
    >
    <div class="line">
      <button class="action primary" disabled={model.busy}>{fr ? 'Enregistrer' : 'Save'}</button>
      <button type="button" class="quiet" onclick={() => (editing = false)}
        >{fr ? 'Annuler' : 'Cancel'}</button
      >
    </div>
  </form>
{:else}
  <div class="record wrap">
    <GameIcon id={me.avatar ?? 'free'} size={52} />
    <div class="grow">
      {#if me.tagline}<strong>{me.tagline}</strong>{/if}
      <p>
        <small
          >{me.sharing
            ? fr
              ? 'Succès visibles par mes amis'
              : 'Achievements visible to friends'
            : fr
              ? 'Succès privés'
              : 'Private achievements'}</small
        >
      </p>
    </div>
    <button class="text-action" onclick={edit}
      >{fr ? 'Personnaliser mon profil' : 'Customize profile'}</button
    >
  </div>
{/if}

<style>
  form {
    display: grid;
    gap: 1.15rem;
    padding: 1.6rem 0;
    border-bottom: 1px solid var(--stroke);
  }
  fieldset {
    padding: 0;
    border: 0;
    min-width: 0;
  }
  legend {
    margin-bottom: 0.8rem;
  }
  button[aria-pressed] {
    border-radius: 5px;
    opacity: 0.65;
  }
  button[aria-pressed='true'],
  button:hover {
    opacity: 1;
  }
  button[aria-pressed='true'] {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
  input[type='text'] {
    display: block;
    width: min(100%, 36rem);
    margin-top: 0.45rem;
  }
  strong {
    overflow-wrap: anywhere;
  }
</style>
