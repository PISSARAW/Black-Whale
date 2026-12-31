<script lang="ts">
  import { link, locale, t } from '$lib/i18n'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import Seo from '$lib/components/Seo.svelte'
  import InfiltrationHelp from '$lib/components/infiltration/InfiltrationHelp.svelte'
  import InfiltrationBriefing from '$lib/components/infiltration/InfiltrationBriefing.svelte'
  import InfiltrationCoverCheck from '$lib/components/infiltration/InfiltrationCoverCheck.svelte'
  import InfiltrationDebrief from '$lib/components/infiltration/InfiltrationDebrief.svelte'
  import InfiltrationResume from '$lib/components/infiltration/InfiltrationResume.svelte'
  import InfiltrationHud from '$lib/components/infiltration/InfiltrationHud.svelte'
  import InfiltrationStage from '$lib/components/infiltration/InfiltrationStage.svelte'
  import { actionExplanation, objectiveLabel } from '$lib/components/infiltration/missionCopy'
  import { coverCheckHint } from '$lib/infiltration/social/dialogue'
  import { createInfiltrationSession } from './InfiltrationSession.svelte'

  const session = createInfiltrationSession()
</script>

<Seo
  title={$t.infiltration.seoTitle}
  description={$t.infiltration.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.infiltration.title, path: $link('/infiltration') },
  ])}
/>

<div
  class="relative h-[calc(100dvh-var(--header-height))] w-full overflow-hidden bg-black text-white"
>
  <InfiltrationStage
    game={session.game}
    arena={session.arena}
    destination={session.destination}
    markerAt={session.missionAction?.at}
    objectiveLabel={objectiveLabel(session.missionAction?.objectiveId ?? 'extract', $locale)}
    bind:tierId={session.tierId}
    bind:position={session.position}
    bind:heading={session.heading}
    bind:currentSpace={session.currentSpace}
    bind:jumpTo={session.jumpTo}
    bind:jumpAt={session.jumpAt}
    bind:jumpHeading={session.jumpHeading}
    nen={session.nen}
    inputDisabled={session.scenePaused}
    onNenChange={session.useStandardNen}
    onWalkPose={(pose) => {
      if (!session.jumpTo && pose.tierId === session.arena.tierId) session.latestPose = pose
    }}
    onPhysicalNenAction={session.act}
    onHatsu={() => session.send({ type: 'CAST_HATSU' })}
  />

  {#if session.pendingSave}
    <InfiltrationResume
      save={session.pendingSave}
      onResume={session.resumeSavedGame}
      onNewMission={session.showNewMissionBriefing}
    />
  {:else if session.briefing}
    <InfiltrationBriefing
      game={session.game}
      campaign={session.campaign}
      onMission={session.chooseMission}
      onVariant={session.chooseVariant}
      onTraining={(value) => {
        session.training = value
        session.chooseVariant(session.selectedVariant)
      }}
      send={session.send}
      onBegin={session.begin}
    />
  {:else if session.finished}
    <InfiltrationDebrief
      game={session.game}
      onRestart={session.again}
      onFightToEscape={session.canFightToEscape ? session.fightToEscape : undefined}
    />
  {:else}
    <InfiltrationHud
      game={session.game}
      location={session.roomName(session.currentSpace)}
      destination={session.roomName(session.destination)}
      objectiveId={session.missionAction?.objectiveId}
      actionBlocked={actionExplanation(session.missionAction?.reason, $locale)}
      extraction={session.exit}
      lockdownRemaining={session.social.lockdownRemaining}
      feedback={session.alertFeedback}
      scoutRooms={session.scoutRooms}
      anchorRooms={session.anchorRooms}
      powerOptions={session.powerOptions}
      saveFailed={session.saveFailed}
      spaceName={(id) => session.roomName(session.arena.spaces.find((room) => room.id === id))}
      send={session.send}
      moveScout={session.moveScoutTo}
      act={session.act}
      openHelp={session.openHelp}
    />
    {#if session.game.challenge}
      <InfiltrationCoverCheck
        challenge={session.game.challenge}
        options={session.options}
        hint={coverCheckHint(session.game, $locale)}
        onAnswer={session.answer}
        onReady={() => {
          session.challengeReady = true
          session.resetClock()
        }}
      />
    {/if}
  {/if}

  {#if session.manualOpen}<InfiltrationHelp
      mission={session.game.mission.id}
      onClose={() => (session.manualOpen = false)}
    />{/if}
</div>
