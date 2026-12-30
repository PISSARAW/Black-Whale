<script lang="ts">
  import type { Snippet } from 'svelte'
  import { link, locale, t } from '$lib/i18n'
  import type { PageData } from './$types'
  import { exercises } from './exercises'
  import { stretch, type Cast, type Command, type Power } from './catalogue'
  import Icon from '../theories/workspace/Icon.svelte'
  import Artwork from './Artwork.svelte'
  import Sources from './Sources.svelte'
  import Instructions from './Instructions.svelte'
  let {
    power,
    data,
    cast = $bindable(),
    targets,
    commands,
    command,
    bookmark,
    activate,
    active,
    blocked,
    mobile,
    close,
    compare,
    canCompare,
  }: {
    power: Power
    data: PageData
    cast: Cast
    targets: Power[]
    commands: Record<Command, string>
    command: Snippet<[Command, boolean]>
    bookmark: Snippet<[Power]>
    activate: (p: Power) => void
    active: boolean
    blocked: boolean
    mobile: boolean
    close: () => void
    compare: () => void
    canCompare: boolean
  } = $props()
  const fr = $derived($locale === 'fr')
  const effect = $derived(active ? power.effect : undefined)
  const broken = $derived(cast.metres > 10)
  const presentation = $derived(data.presentations.find((p) => p.abilityId === power.id))
  const material = $derived(
    (fr ? ['Papier', 'Métal', 'Relief', 'Tissu'] : ['Paper', 'Metal', 'Relief', 'Fabric'])[
      cast.surface
    ],
  )
  const skills: Command[] = ['favorites', 'scene', 'theme']
  const fish = $derived(power.summary.split(' '))
  const victims = $derived([power, ...targets.slice(0, cast.count)])
  const chainTarget = $derived(
    data.abilities.find((p) => p.id === (cast.target ? 'indoor-fish' : 'ripper-cyclotron')),
  )
  const targetOwner = $derived(chainTarget?.owner)
  const exercise = $derived(
    effect ? exercises[effect](cast, targets.length, fish.length) : undefined,
  )
</script>

<article class="bw-panel power-detail" data-hatsu-id={power.id} aria-label={power.name}>
  {#if mobile}
    <div class="detail-back">
      <button onclick={close}><Icon name="back" size={16} />Catalogue</button>
      {@render bookmark(power)}
      <button disabled={!canCompare} onclick={compare}
        ><Icon name="columns" size={16} />{fr ? 'Comparer' : 'Compare'}</button
      >
    </div>
  {/if}
  <div class="art-wrap">
    <Artwork {power} />
    {#if !mobile}<button
        class="close-detail"
        aria-label={fr ? 'Replier l’aperçu' : 'Collapse preview'}
        onclick={close}><Icon name="collapseRight" size={16} /></button
      >{/if}
  </div>
  <div class="power-copy">
    {#if !power.profile}
      <p>{power.summary || $t.discovery.ability.capped}</p>
    {:else if effect === 'indoor-fish'}
      <p>
        {#each fish as word, i (i)}<span class:devoured={i < cast.count * 3}>{word} </span>{/each}
      </p>
    {:else}<p>{power.summary}</p>{/if}
    {#if power.effect === 'emperor-time'}
      <div class="meter">
        <span
          ><Icon name="history" size={16} />{active
            ? cast.seconds + ' s'
            : fr
              ? 'Coût par seconde'
              : 'Cost per second'}</span
        ><strong>{active ? cast.seconds : 1} {fr ? 'h de vie' : 'h of life'}</strong>
      </div>
      {#if active}<input
          type="range"
          min="1"
          max="60"
          aria-label={fr ? 'Secondes d’activation' : 'Seconds active'}
          bind:value={cast.seconds}
        />{/if}
    {:else if effect === 'bungee-gum'}
      <div class="meter" aria-live="polite">
        <span
          >{broken
            ? fr
              ? 'Fil rompu au-delà de 10 m'
              : 'Snapped beyond 10 m'
            : fr
              ? 'Tension du fil'
              : 'Strand length'}</span
        >
        <strong>{cast.metres.toLocaleString($locale)} m</strong>
      </div>
      <input
        type="range"
        min="1"
        max="11"
        step="0.1"
        value={cast.metres}
        disabled={broken}
        aria-label={fr ? 'Longueur du fil détaché' : 'Detached strand length'}
        oninput={(e) => {
          cast.metres = stretch(e.currentTarget.valueAsNumber)
          cast.contracted = cast.metres < 5
        }}
      />
    {:else if effect === 'skill-hunter'}
      <div class="stolen">
        <label
          >{fr ? 'Voler' : 'Steal'}<select
            aria-label={fr ? 'Commande à voler' : 'Command to steal'}
            value={cast.stolen ?? ''}
            onchange={(e) => (cast.stolen = (e.currentTarget.value || null) as Command | null)}
          >
            <option value="">{fr ? 'Choisir…' : 'Choose…'}</option>
            {#each skills as k (k)}<option value={k}>{commands[k]}</option>{/each}
          </select></label
        >
        {#if cast.stolen}{@render command(cast.stolen, true)}{/if}
      </div>
    {:else if effect === 'texture-surprise'}
      <div class="meter">
        <span><Icon name="folder" size={16} />{fr ? 'Matière' : 'Material'}</span><strong
          >{material}</strong
        >
      </div>
    {:else if effect === 'contagion'}
      <div class="power-status">
        <span class="infected-group"
          >{#each victims as p (p.id)}<Artwork power={p} portrait />{/each}</span
        >
        {#if targets.length}{victims.length - 1} {fr ? 'sur' : 'of'} {targets.length}{:else}{fr
            ? 'Aucun autre portrait visible.'
            : 'No other portraits visible.'}{/if}
      </div>
    {:else if effect === 'ripper-cyclotron'}
      <div class="meter">
        <span>{fr ? 'Charge du poing' : 'Charge'}</span><strong
          >{cast.turns} {fr ? 'tour' : 'turn'}{cast.turns > 1 ? 's' : ''}</strong
        >
      </div>
      <input
        type="range"
        min="1"
        max="15"
        aria-label={fr ? 'Tours de bras' : 'Arm rotations'}
        bind:value={cast.turns}
      />
    {:else if effect === 'chain-jail' && targetOwner}
      <div class="power-status">
        <span class="captive">{cast.target ? 'Chrollo' : 'Phinks'}</span> · {fr
          ? 'Zetsu forcé'
          : 'Forced Zetsu'}
      </div>
    {:else if power.note}
      <p class="limit">{power.note}</p>
    {/if}
    <Sources {power} chapters={data.chapters} />
    <div class="action-line">
      {#if power.profile}
        <button
          class="activate"
          data-hatsu-pass
          data-hatsu-release={effect ? '' : undefined}
          aria-pressed={active}
          disabled={blocked && !active}
          aria-label={active
            ? (fr ? 'Désactiver ' : 'Deactivate ') + power.name
            : $t.abilities.activateAria(power.name)}
          onclick={() => activate(power)}
        >
          {#if active}<svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"><path d="M12 2v10m-6-7a9 9 0 1 0 12 0" /></svg
            >{/if}
          {active ? (fr ? 'Désactiver' : 'Deactivate') : fr ? 'Activer' : 'Activate'}
        </button>
        {#if exercise}
          <button
            class="exercise"
            disabled={effect === 'contagion' && !targets.length}
            onclick={exercise.run}
          >
            {#if effect === 'bungee-gum'}<span aria-hidden="true">↔</span>{/if}{exercise.label[
              fr ? 0 : 1
            ]}
          </button>
        {/if}
        <Instructions {power} {presentation} />
      {:else}
        <a class="bw-soft" href={$link('/abilities/' + power.id)}
          >{fr ? 'Voir le dossier' : 'Open dossier'} →</a
        >
      {/if}
    </div>
  </div>
</article>
