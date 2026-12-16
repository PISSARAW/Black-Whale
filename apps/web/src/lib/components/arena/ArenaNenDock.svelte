<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import type { BodyZone, FighterState } from '$lib/combat/types'
  import { enCommand, shuCommand, type ArenaCommand } from '$lib/arena/nenCommands'
  import { dockTechniqueCommand, nenDockButtons } from '$lib/arena/nenDock'

  /**
   * Clash's Nen bar in Arena: guard, the techniques with the ones being held
   * lit (Ten by default), Ryu and Hatsu. The strikes are the move row above.
   */
  interface Props {
    player: FighterState
    aimed: BodyZone
    objectId: string | null
    ryuOpen: boolean
    hatsuName: string
    onActive: boolean
    onCommand: (command: ArenaCommand) => void
    onGuard: (held: boolean) => void
    onRyu: () => void
    onOn: () => void
    onHatsu: () => void
  }

  let {
    player,
    aimed,
    objectId,
    ryuOpen,
    hatsuName,
    onActive,
    onCommand,
    onGuard,
    onRyu,
    onOn,
    onHatsu,
  }: Props = $props()

  const shu = $derived(shuCommand(player.shuObjectId, objectId))
  let techniques = $derived(nenDockButtons(player))
</script>

<nav class="arena-action-dock" aria-label={$t.arena.ui.quickActions}>
  <button
    type="button"
    data-arena-action="guard"
    class="hold-guard"
    onpointerdown={(event) => {
      if (event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      onGuard(true)
    }}
    onlostpointercapture={() => onGuard(false)}
    onclick={(event) => {
      if (event.detail !== 0) return
      onGuard(true)
      onGuard(false)
    }}><kbd>␣</kbd><span>{$t.arena.ui.guard}</span></button
  >
  {#each techniques as technique (technique.id)}
    <button
      type="button"
      class="technique {technique.id}"
      class:active={technique.active}
      aria-pressed={technique.active}
      data-arena-nen={technique.id}
      onclick={() => onCommand(dockTechniqueCommand(player, technique.id, aimed))}
      ><kbd>{technique.key}</kbd><span>{technique.label}</span></button
    >
  {/each}
  <button
    type="button"
    class="technique on"
    class:active={onActive}
    aria-pressed={onActive}
    onclick={onOn}><kbd>G</kbd><span>On</span></button
  >
  <button
    type="button"
    class="technique"
    data-arena-nen="en"
    aria-pressed={player.en !== null}
    class:active={player.en !== null}
    disabled={player.mode === 'zetsu'}
    onclick={() => onCommand(enCommand(player.en))}><span>En</span></button
  >
  <button
    type="button"
    class="technique"
    data-arena-nen="shu"
    aria-pressed={!!player.shuObjectId}
    class:active={!!player.shuObjectId}
    disabled={!shu || player.mode === 'zetsu'}
    title={shu
      ? 'Shu'
      : $locale === 'fr'
        ? 'Vise un objet pour utiliser Shu'
        : 'Aim at an object to use Shu'}
    onclick={() => shu && onCommand(shu)}><span>Shu</span></button
  >
  <button type="button" class:active={ryuOpen} aria-expanded={ryuOpen} onclick={onRyu}
    ><kbd>1–4</kbd><span>Ryu · {Math.round(player.attackShare * 100)}%</span></button
  >
  <button type="button" class="hatsu-action" data-arena-action="hatsu" onclick={onHatsu}
    ><kbd>H</kbd><span>{hatsuName}</span></button
  >
</nav>

<style>
  .arena-action-dock {
    grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
  }
  .arena-action-dock button.hatsu-action {
    grid-column: span 2;
  }
  .technique:disabled {
    opacity: 0.55;
  }
  .arena-action-dock button {
    min-width: 0;
  }

  .hold-guard {
    touch-action: none;
  }

  .technique {
    color: rgb(255 255 240 / 58%);
  }

  .technique.active {
    background: rgb(255 215 0 / 12%);
  }

  .technique.ko.active {
    border-color: rgb(225 120 90 / 80%);
    color: #f1a38a;
  }

  .technique.zetsu.active,
  .technique.in.active {
    border-color: rgb(155 145 199 / 80%);
    color: #c9c1ec;
  }

  @media (max-width: 335px) {
    .arena-action-dock {
      grid-template-columns: repeat(6, minmax(0, 1fr)) !important;
    }
  }
</style>
