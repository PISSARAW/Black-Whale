<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import { difficultyLabel } from '$lib/arena/progression'
  import { OPPONENT_DOCTRINES, type ArenaDifficulty, type OpponentDoctrine } from '$lib/arena/ai'
  let {
    difficulty = $bindable(),
    opponentDoctrine = $bindable(),
    change,
  }: {
    difficulty: ArenaDifficulty
    opponentDoctrine: OpponentDoctrine
    change: () => void
  } = $props()
</script>

<details>
  <summary>{$locale === 'fr' ? 'Modifier l’adversaire' : 'Change opponent'}</summary>
  <div class="difficulty-picker" aria-label={$t.arena.ui.difficulty}>
    {#each ['initiate', 'fighter', 'master'] as level (level)}
      <button
        class:active={difficulty === level}
        onclick={() => {
          difficulty = level as ArenaDifficulty
          change()
        }}>{difficultyLabel(level as ArenaDifficulty, $locale)}</button
      >
    {/each}
  </div>
  <div class="doctrine-picker" aria-label={$t.arena.ui.opponent}>
    {#each Object.entries(OPPONENT_DOCTRINES) as [id, doctrine] (id)}
      <button
        class:active={opponentDoctrine === id}
        onclick={() => {
          opponentDoctrine = id as OpponentDoctrine
          change()
        }}>{$locale === 'fr' ? doctrine.name : id}</button
      >
    {/each}
  </div>
</details>

<style>
  details {
    flex: none;
  }
  summary {
    cursor: pointer;
    color: #ecd08a;
    padding: 0.7rem;
    text-align: center;
  }
</style>
