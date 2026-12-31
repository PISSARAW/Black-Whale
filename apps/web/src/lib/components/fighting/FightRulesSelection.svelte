<script lang="ts">
  import { page } from '$app/stores'
  import type { FightSelectionMode } from '$lib/fighting/fightSetupDraft'
  import FightKameoPicker from './FightKameoPicker.svelte'
  import type { KameoPicks } from '@black-whale/clash/kameos/state'
  import type { KameoId } from '@black-whale/clash/kameos/types'
  import type { FightSide } from '@black-whale/clash/types'
  import { fightStage } from '@black-whale/clash/stages'
  import { fighterDefinition } from '@black-whale/clash/roster'
  import type { FightEnvironment } from '@black-whale/clash/fightEnvironment'
  import type { FightFormatId } from '@black-whale/clash/formats'
  import type { FighterId } from '@black-whale/clash/types'
  import { link } from '$lib/i18n'
  import { createFightState } from '@black-whale/clash/fightState'
  import FaceOff from './FaceOff.svelte'
  import Ringside from './Ringside.svelte'
  import FightFormatPicker from './FightFormatPicker.svelte'
  import FightPreparationSetup from './FightPreparationSetup.svelte'
  import FightArenaSetup from './FightArenaSetup.svelte'
  import FightIllumiEquipment from './FightIllumiEquipment.svelte'
  import FightInputSettings from './FightInputSettings.svelte'
  import FightSetupFooter from './FightSetupFooter.svelte'
  import type { FightControls } from '../../../routes/fighting/fightingControls'
  export let language: 'fr' | 'en'
  export let player: FighterId
  export let opponent: FighterId
  export let environment: FightEnvironment
  export let format: FightFormatId
  export let mode: FightSelectionMode
  export let controls: FightControls
  export let onEnvironment: (next: FightEnvironment) => void
  export let onFormat: (id: FightFormatId) => void
  export let onLaunch: () => void
  export let kameos: KameoPicks = {}
  export let onKameo: (side: FightSide, id?: KameoId) => void = () => {}
  $: fr = language === 'fr'
  $: stage = fightStage(environment.stageId)
  $: modeLabel = {
    'versus-rayxie': fr ? 'Affronter Rayxie' : 'Challenge Rayxie',
    'versus-ai': fr ? 'Contre l’IA' : 'Versus AI',
    'versus-local': fr ? 'Versus local' : 'Local versus',
    training: fr ? 'Entraînement' : 'Training',
  }[mode]
</script>

<section class="clash-page" aria-labelledby="rules-title">
  <h1 class="clash-title" id="rules-title">{fr ? 'Règles du combat' : 'Fight rules'}</h1>
  <div class="rules-layout">
    <div class="rules-main">
      <FightFormatPicker selected={format} {language} onSelect={onFormat} />
      {#if $page.data.playable?.fighters == null}<FightKameoPicker
          {language}
          picks={kameos}
          onPick={onKameo}
        />{/if}
      <div class="arena-option">
        <FightArenaSetup {environment} {language} {onEnvironment} />
        <p>
          {fr
            ? 'Les couverts peuvent être détruits et les capacités de terrain sont disponibles.'
            : 'Enable destructible cover and terrain abilities.'}
        </p>
      </div>
      <details class="clash-advanced">
        <summary
          >{fr ? 'Options avancées & équipement' : 'Advanced options & equipment'}<span
            >{fr ? 'Facultatif' : 'Optional'}</span
          ></summary
        >
        <div class="advanced-content">
          <FightIllumiEquipment
            {environment}
            {player}
            {opponent}
            {language}
            {onEnvironment}
          /><FightPreparationSetup
            {environment}
            {player}
            {opponent}
            {language}
            onChange={onEnvironment}
          />
        </div>
      </details>
      <div class="rules-controls">
        <span
          ><strong>{fr ? 'Clavier & manettes' : 'Keyboard & controllers'}</strong><small
            >{fr
              ? 'Personnalise tes touches avant de jouer.'
              : 'Customize your controls before playing.'}</small
          ></span
        ><FightInputSettings {controls} {language} />
      </div>
    </div>
    <aside class="match-ticket" aria-label={fr ? 'Récapitulatif du combat' : 'Fight summary'}>
      <div class="ticket-head"><span>{modeLabel}</span></div>
      <div class="duel-preview">
        <Ringside compact state={createFightState(player, opponent, { environment })} /><FaceOff
          confirmed
        />
      </div>
      <div class="ticket-names">
        <strong>{fighterDefinition(player).name}</strong><strong
          >{fighterDefinition(opponent).name}</strong
        >
      </div>
      <div class="ticket-stage">
        <small>{fr ? 'TERRAIN' : 'STAGE'}</small><strong>{fr ? stage.nameFr : stage.nameEn}</strong
        ><a href={$link('/fighting/stage')}>{fr ? 'Modifier' : 'Edit'}</a>
      </div>
    </aside>
  </div>
  <FightSetupFooter
    {language}
    {player}
    {opponent}
    back="/fighting/stage"
    nextLabel={fr ? 'Entrer dans l’arène' : 'Enter the arena'}
    onNext={onLaunch}
  />
</section>
