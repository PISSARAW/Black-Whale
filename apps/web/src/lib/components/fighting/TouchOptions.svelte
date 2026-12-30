<script lang="ts">
  import { onMount } from 'svelte'
  import { duelPreferences, loadPreferences, changePreference } from '$lib/fighting/duelPreferences'
  export let language: 'fr' | 'en'
  $: fr = language === 'fr'
  onMount(loadPreferences)
</script>

<fieldset class="touch-options">
  <legend>{fr ? 'Aides de jeu' : 'Play assists'}</legend>
  <label
    ><input
      type="checkbox"
      checked={$duelPreferences.assist}
      onchange={(e) => changePreference({ assist: e.currentTarget.checked })}
    />{fr ? 'Indiquer le prochain coup du combo' : 'Show the next combo input'}</label
  >
  <label
    ><input
      type="checkbox"
      checked={$duelPreferences.vibration}
      onchange={(e) => changePreference({ vibration: e.currentTarget.checked })}
    />{fr
      ? 'Vibrations à l’impact sur appareil compatible'
      : 'Impact vibration on supported devices'}</label
  >
  <label
    ><input
      type="checkbox"
      checked={$duelPreferences.left}
      onchange={(e) => changePreference({ left: e.currentTarget.checked })}
    />{fr ? 'Boutons d’attaque à gauche' : 'Attack buttons on the left'}</label
  >
  <label
    >{fr ? 'Taille des commandes tactiles' : 'Touch control size'}
    <select
      value={$duelPreferences.scale}
      onchange={(e) => changePreference({ scale: Number(e.currentTarget.value) })}
    >
      <option value={0.9}>{fr ? 'Compacte' : 'Compact'}</option><option value={1}
        >{fr ? 'Standard' : 'Standard'}</option
      ><option value={1.15}>{fr ? 'Grande' : 'Large'}</option>
    </select></label
  >
</fieldset>

<style>
  .touch-options {
    display: grid;
    gap: 0.8rem;
    margin: 1.2rem 0;
    padding: 1rem;
    border: 1px solid #354c5b;
    color: #f6f1e5;
    font: 500 0.84rem/1.5 var(--font-sans);
  }
  legend {
    padding: 0 0.4rem;
    color: #eccc8b;
  }
  label {
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }
  input {
    accent-color: #eac67e;
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }
  select {
    margin-left: auto;
    color: inherit;
    padding: 0.45rem;
    background: #132734;
    border: 1px solid #4d6270;
  }
</style>
