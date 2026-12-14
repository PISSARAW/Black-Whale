<script lang="ts">
  import { waypoints } from './course'

  let {
    place,
    distance,
    inMasadora,
    travellingWithGon,
  }: {
    place: string
    distance: number
    inMasadora: boolean
    travellingWithGon: boolean
  } = $props()
</script>

<div class="island-hud">
  <span>{place}</span>
  {#if travellingWithGon}
    <span>Avec Gon</span>
  {/if}
  <progress
    value={inMasadora ? distance - waypoints.square : distance}
    max={inMasadora ? waypoints.masadora - waypoints.square : waypoints.square}
    aria-label={inMasadora
      ? 'Progression jusqu’à Masadora'
      : 'Progression jusqu’à la place du tournoi'}
  ></progress>
</div>
