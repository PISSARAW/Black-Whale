<script lang="ts">
  import { DEATH_MATCH_CHAPTER_SPECS } from '@black-whale/clash/heavensDeathMatch/acts'
  import { historicalOptions } from '$lib/fighting/heavensDeathMatch/historicalSetup'
  import type { DeathMatchOptions } from '@black-whale/clash/heavensDeathMatch/scenario'
  import type { FightEnvironment } from '@black-whale/clash/fightEnvironment'
  import FightPortrait from './FightPortrait.svelte'
  import FightHistoricalLibrary from './FightHistoricalLibrary.svelte'
  import FightSetupFooter from './FightSetupFooter.svelte'
  import type { FighterId, FightState } from '@black-whale/clash/types'

  export let language: 'fr' | 'en'
  export let player: FighterId
  export let opponent: FighterId
  export let environment: FightEnvironment
  export let onOptions: (options: Partial<DeathMatchOptions>) => void
  export let onLaunch: () => void
  export let onLibraryStart: (state: FightState) => void

  $: fr = language === 'fr'
  $: options = historicalOptions(environment)
  $: experience = options.playMode === 'scripted' ? 'reconstruction' : 'player'
  $: groups = [
    {
      key: 'difficulty' as const,
      label: fr ? 'Difficulté' : 'Difficulty',
      choices: [
        {
          value: 'normal',
          name: fr ? 'Normale' : 'Normal',
          hint: fr ? '30 % de dégâts d’explosion en moins' : '30% less blast damage',
        },
        {
          value: 'canonical',
          name: fr ? 'Canonique' : 'Canonical',
          hint: fr ? 'Fidèle' : 'Faithful',
        },
        {
          value: 'free',
          name: fr ? 'Entraînement' : 'Practice',
          hint: fr ? '60 % de dégâts d’explosion en moins' : '60% less blast damage',
        },
      ],
    },
  ]
  function pick(key: 'difficulty', value: string) {
    onOptions({ [key]: value } as Partial<DeathMatchOptions>)
  }
  function pickExperience(next: 'reconstruction' | 'player') {
    onOptions({
      chrolloSide: 'opponent',
      playMode: next === 'reconstruction' ? 'scripted' : 'semi-free',
    })
  }
</script>

<section class="clash-page" aria-labelledby="historical-title">
  <p class="clash-kicker">
    {fr ? 'COMBAT HISTORIQUE / CHAPITRES 351–357' : 'HISTORICAL FIGHT / CHAPTERS 351–357'}
  </p>
  <h1 class="clash-title" id="historical-title">
    {fr ? 'Hisoka contre Chrollo.' : 'Hisoka versus Chrollo.'}
  </h1>
  <p class="clash-subtitle">
    {fr
      ? 'Un combat à mort au sommet de la Tour Céleste : sans points, sans manche, jusqu’au bout. La foule fait partie du plan.'
      : 'A death match at the top of Heavens Arena: no points, no rounds, to the end. The crowd is part of the plan.'}
  </p>
  <div class="historical-layout">
    <div class="historical-options">
      <fieldset>
        <legend>{fr ? 'Expérience' : 'Experience'}</legend>
        <div class="choices experience-choices">
          <button
            type="button"
            class:selected={experience === 'reconstruction'}
            aria-pressed={experience === 'reconstruction'}
            onclick={() => pickExperience('reconstruction')}
          >
            <strong>{fr ? 'Reconstitution canonique' : 'Canonical reconstruction'}</strong>
            <small
              >{fr
                ? 'Hisoka et Chrollo rejouent automatiquement les chapitres 351 à 357.'
                : 'Hisoka and Chrollo automatically replay chapters 351–357.'}</small
            >
          </button>
          <button
            type="button"
            class:selected={experience === 'player'}
            aria-pressed={experience === 'player'}
            onclick={() => pickExperience('player')}
          >
            <strong>{fr ? 'Jouer Hisoka' : 'Play as Hisoka'}</strong>
            <small
              >{fr
                ? 'Tu contrôles Hisoka ; Chrollo adapte son plan et ses marionnettes.'
                : 'You control Hisoka; Chrollo adapts his plan and puppets.'}</small
            >
          </button>
        </div>
      </fieldset>
      <p class="experience-note">
        {#if experience === 'reconstruction'}
          {fr
            ? 'Mode spectateur : aucune attaque manuelle n’est nécessaire.'
            : 'Spectator mode: no manual attack is required.'}
        {:else}
          {fr
            ? 'Maintiens Contexte pour engager l’action indiquée, y compris les déplacements de Bungee Gum vers le plafond et les gradins.'
            : 'Hold Context to perform the indicated action, including Bungee Gum traversal to the ceiling and stands.'}
        {/if}
      </p>
      {#if experience === 'player'}{#each groups as group (group.key)}
          <fieldset>
            <legend>{group.label}</legend>
            <div class="choices">
              {#each group.choices as choice (choice.value)}
                <button
                  type="button"
                  class:selected={options[group.key] === choice.value}
                  aria-pressed={options[group.key] === choice.value}
                  onclick={() => pick(group.key, choice.value)}
                  ><strong>{choice.name}</strong><small>{choice.hint}</small></button
                >
              {/each}
            </div>
          </fieldset>
        {/each}{/if}
      <label class="assists">
        <input
          type="checkbox"
          checked={options.deductionAssists}
          onchange={(event) => onOptions({ deductionAssists: event.currentTarget.checked })}
        />
        <span
          ><strong>{fr ? 'Déductions d’Hisoka' : 'Hisoka’s deductions'}</strong><small
            >{fr
              ? 'Fragments visuels de ce qu’il a compris.'
              : 'Visual fragments of what he has understood.'}</small
          ></span
        >
      </label>
      <FightHistoricalLibrary {language} {options} onStart={onLibraryStart} />
    </div>
    <aside class="historical-ticket" aria-label={fr ? 'Les chapitres' : 'The chapters'}>
      <div class="ticket-fighters">
        <div><FightPortrait id={player} /></div>
        <div><FightPortrait id={opponent} reverse /></div>
      </div>
      <ol>
        {#each DEATH_MATCH_CHAPTER_SPECS as spec (spec.chapter)}
          <li><b>{spec.chapter}</b><span>{fr ? spec.objectiveFr : spec.objectiveEn}</span></li>
        {/each}
      </ol>
    </aside>
  </div>
  <FightSetupFooter
    {language}
    {player}
    {opponent}
    back="/fighting"
    nextLabel={fr ? 'Entrer dans l’arène' : 'Enter the arena'}
    onNext={onLaunch}
  />
</section>

<style>
  .historical-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(260px, 0.9fr);
    gap: 2rem;
  }
  fieldset {
    border: 0;
    margin: 0 0 1.4rem;
    padding: 0;
  }
  legend {
    color: #e6d7ee;
    font-size: 0.72rem;
    letter-spacing: 0.14em;
    margin-bottom: 0.6rem;
    text-transform: uppercase;
  }
  .choices {
    display: grid;
    gap: 0.6rem;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
  .choices button {
    background: #17111e;
    border: 1px solid #5d436e;
    color: #f4ecf7;
    cursor: pointer;
    display: grid;
    gap: 0.2rem;
    padding: 0.85rem 1rem;
    text-align: left;
  }
  .choices button.selected {
    background: #2b1838;
    border-color: #d64b8c;
  }
  .experience-choices {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .experience-note {
    background: #130f18;
    border-left: 3px solid #d64b8c;
    color: #cdbfd4;
    font-size: 0.84rem;
    line-height: 1.5;
    margin: -0.5rem 0 1.4rem;
    padding: 0.7rem 0.85rem;
  }
  small {
    color: #b9a8c4;
    font-size: 0.78rem;
  }
  .assists {
    align-items: start;
    display: flex;
    gap: 0.75rem;
  }
  .assists span {
    display: grid;
  }
  .historical-ticket {
    background: #17111e;
    border: 1px solid #5d436e;
    padding: 1.2rem;
  }
  .ticket-fighters {
    display: grid;
    gap: 0.5rem;
    grid-template-columns: 1fr 1fr;
  }
  ol {
    display: grid;
    gap: 0.55rem;
    list-style: none;
    margin: 1rem 0 0;
    padding: 0;
  }
  li {
    display: grid;
    gap: 0.75rem;
    grid-template-columns: 2.6rem 1fr;
    font-size: 0.85rem;
  }
  li b {
    color: #d64b8c;
  }
  @media (max-width: 760px) {
    .historical-layout {
      grid-template-columns: 1fr;
    }
    .experience-choices {
      grid-template-columns: 1fr;
    }
  }
</style>
