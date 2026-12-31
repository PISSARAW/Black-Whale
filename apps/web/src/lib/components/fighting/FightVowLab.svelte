<script lang="ts">
  import { restrictions, rewards, penalties, signLabVow, vowRefusal } from '$lib/fighting/vowLab'
  import { activeReward, type SeiyakuKind, type LabReward } from '@black-whale/clash/seiyaku'
  import type { FightState } from '@black-whale/clash/types'

  export let state: FightState
  export let language: 'fr' | 'en'
  let kind: SeiyakuKind = 'speed'
  let reward: LabReward = 'hatsu-discount'
  $: fr = language === 'fr'
  $: i = fr ? 0 : 1
  $: vow = state.player.seiyaku
  $: refusal = vowRefusal(state, { kind, reward })
</script>

{#if state.mode === 'training' && state.training}
  <details class="vow" open={state.phase === 'fighting'}>
    <summary
      >{fr ? 'Serment expérimental' : 'Experimental vow'} · {vow && !vow.breached
        ? fr
          ? 'Actif'
          : 'Active'
        : fr
          ? 'Facultatif'
          : 'Optional'}</summary
    >
    {#if vow && !vow.breached}
      <div role="status">
        {restrictions[vow.kind][i]} · {rewards[activeReward(state.player)!][i]}
      </div>
      <small>{fr ? 'En cas de rupture' : 'On breach'} · {penalties[vow.kind][i]}</small>
    {:else}
      {#if vow?.breached}<div role="status">
          {fr ? 'Serment rompu' : 'Vow broken'} · {penalties[vow.kind][i]}
        </div>{/if}
      <label
        >Restriction
        <select bind:value={kind}>
          {#each Object.entries(restrictions) as [key, label] (key)}<option value={key}
              >{label[i]}</option
            >{/each}
        </select>
      </label>
      <label
        >Bonus
        <select bind:value={reward}>
          {#each Object.entries(rewards) as [key, label] (key)}<option value={key}
              >{label[i]}</option
            >{/each}
        </select>
      </label>
      <small>{fr ? 'En cas de rupture' : 'On breach'} · {penalties[kind][i]}</small>
      {#if state.training.settings.resources.player.infiniteAura}
        <small
          >{fr
            ? 'L’aura infinie compense les pertes d’aura.'
            : 'Infinite aura offsets aura loss.'}</small
        >
      {/if}
      <button
        type="button"
        class="secondary"
        disabled={!!refusal}
        onclick={() => (state = signLabVow(state, { kind, reward }))}
        >{refusal?.[i] ?? (fr ? 'Prêter serment' : 'Take vow')}</button
      >
    {/if}
  </details>
{/if}

<style>
  .vow {
    box-sizing: border-box;
    width: min(25rem, 88vw);
    margin: 0.5rem auto;
    padding: 0.6rem 0.8rem;
    border: 1px solid #806c48;
    background: #101721;
    color: #f0e9dd;
    font: 500 0.86rem/1.45 system-ui;
    text-align: left;
    overflow-wrap: anywhere;
  }
  summary {
    color: #f6cb78;
    cursor: pointer;
    font-weight: 700;
  }
  label,
  small,
  div {
    display: block;
    margin: 0.45rem 0;
  }
  select,
  button {
    box-sizing: border-box;
    width: 100%;
    min-height: 44px;
    background: #1b2c39;
    color: #fff;
    border: 1px solid #78909c;
    padding: 0.35rem;
    font: inherit;
  }
  button {
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.7;
    cursor: default;
  }
  small {
    color: #ffcca7;
    font-size: 0.82rem;
  }
</style>
