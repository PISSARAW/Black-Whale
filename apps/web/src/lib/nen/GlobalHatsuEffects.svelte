<script lang="ts">
  import RisingSunFlare from './RisingSunFlare.svelte'
  import { iconForHatsu } from '$lib/nen/hatsuIcons'
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import { locale, t } from '$lib/i18n'
  import { localizeHatsu, localizeHatsuList, manifestationFor } from '$lib/i18n/hatsu'
  import { hatsuStatusFor } from '$lib/i18n/hatsuStatus'
  import { onMount, untrack } from 'svelte'
  import { page } from '$app/stores'
  import {
    activeHatsu,
    hatsuGate,
    practiceOpen,
    activateHatsu,
    emperorTimeLifeHours,
    parallelFutureVisible,
    tourFutureSeconds,
  } from './hatsuState.js'
  import { siteImpactFor, visualSignatureFor } from './hatsuRegistry.js'
  import { type NenSurface, usesSiteEffects } from './surface'
  import { SiteEffectSession } from './siteEffects/session.svelte'
  import { createEffectLifecycle } from './siteEffects/lifecycle'
  import { createEffectTargets } from './siteEffects/targets'
  import { mountSiteEffects } from './siteEffects/events'

  let { surface }: { surface: NenSurface } = $props()
  const siteOwnsCast = $derived(
    !$practiceOpen && !$hatsuGate && $activeHatsu && usesSiteEffects(surface, $activeHatsu),
  )
  const profile = $derived(
    $activeHatsu && siteOwnsCast ? localizeHatsu($activeHatsu, $locale) : null,
  )
  const visualSignature = $derived(
    profile
      ? { ...visualSignatureFor(profile), manifestation: manifestationFor(profile, $locale) }
      : null,
  )

  const state = new SiteEffectSession({
    get profile() {
      return profile
    },
    get page() {
      return $page
    },
    get m() {
      return hatsuStatusFor($locale)
    },
    get parallelFutureVisible() {
      return $parallelFutureVisible
    },
  })
  const lifecycle = createEffectLifecycle(state)
  const targets = createEffectTargets(state)

  $effect.pre(() => {
    const next = profile
    const hasActiveHatsu = Boolean($activeHatsu)
    untrack(() => lifecycle.transition(next, hasActiveHatsu))
  })

  $effect.pre(() => {
    // The vision expires ten seconds after it becomes visible, not ten seconds
    // after the technique id changes: re-selecting Parallel Future while it is
    // already active makes it visible again without changing the id, and used to
    // leave the future overlay on forever.
    if (
      (profile?.kind === 'future' || (surface === 'world' && $activeHatsu?.kind === 'future')) &&
      $parallelFutureVisible &&
      $tourFutureSeconds === null
    )
      untrack(lifecycle.armFutureVision)
  })

  onMount(() => mountSiteEffects(state, targets, lifecycle.dispose))
  const anchor = $derived(
    state.points.length ? state.points[state.points.length - 1] : state.userOrigin,
  )
  const chainPairs = $derived(
    state.points.slice(1).map((point, index) => ({ from: state.points[index], to: point })),
  )
</script>

{#if profile}
  <div
    class="world-effect kind-{profile.kind}"
    style:--hatsu={profile.color}
    data-hatsu-ui
    data-hatsu-impact={siteImpactFor(profile)}
    aria-hidden={[
      'guardian',
      'portal',
      'scout',
      'clone',
      'theft',
      'pocket',
      'spatial',
      'vacuum',
      'flock',
      'chain-rule',
      'capture',
      'inherit',
      'poetry',
      'rhythm',
      'melody',
      'divination',
      'prophecy',
      'projection',
      'relay',
      'ability-loan',
      'truth-punch',
      'blood-search',
      'door-network',
      'aura-levy',
      'diffusive-smoke',
    ].includes(profile.kind)
      ? undefined
      : 'true'}
  >
    <div class="atmosphere"></div>
    {#if visualSignature}
      <div class="visual-signature form-{visualSignature.form} motion-{visualSignature.motion}">
        <div class="signature-manifestation">
          {#if profile.kind === 'arrow'}
            <svg class="signature-arrow" viewBox="0 0 160 72" aria-hidden="true">
              <path class="bow" d="M36 8 Q72 36 36 64 M36 8 L36 64"></path>
              <path class="shaft" d="M27 36 H139 M139 36 L126 28 M139 36 L126 44"></path>
              <path class="fletching" d="M46 36 L33 28 M46 36 L33 44"></path>
            </svg>
          {:else if profile.kind === 'ability-loan'}
            <svg class="signature-dolphin" viewBox="0 0 160 72" aria-hidden="true">
              <path
                d="M23 43 C39 16 82 10 113 27 C126 20 139 20 148 25 C139 31 136 38 144 46 C133 47 123 43 116 38 C96 57 59 62 30 49 C24 54 17 56 10 54 C17 49 20 46 23 43 Z"
              ></path>
              <path d="M71 20 C76 9 87 6 98 8 C91 14 87 20 86 25 Z"></path>
              <path d="M72 55 C80 65 91 68 101 64 C94 57 91 53 90 48 Z"></path>
              <circle cx="111" cy="28" r="2.5"></circle>
            </svg>
          {:else}
            <b><MangaIcon name={iconForHatsu(profile.kind)} /></b>
          {/if}
        </div>
        <span>{visualSignature.manifestation}</span>
        <i>{visualSignature.form}</i>
      </div>
    {/if}
    {#if profile.kind === 'future'}
      <div class="future-frame">
        <span>{$t.nen.parallelFuture}</span><strong
          >{$parallelFutureVisible
            ? `${Math.max(0, 10 - ($tourFutureSeconds ?? state.seconds))} s`
            : $t.nen.ended}</strong
        >
      </div>
    {/if}
    {#if profile.kind === 'guardian'}
      <button
        class="guardian"
        type="button"
        onclick={targets.replayGuardianEvents}
        aria-label={$t.nen.replayLastEvents}
        ><span><MangaIcon name="guardian" /></span><small>{$t.nen.guardianLabel}</small></button
      >
      {#if state.guardianReplayPoint}<div
          class="guardian-replay"
          style:left={`${state.guardianReplayPoint.x}px`}
          style:top={`${state.guardianReplayPoint.y}px`}
        >
          <span><MangaIcon name="rotate" /></span><small>{state.guardianReplayPoint.label}</small>
        </div>{/if}
    {/if}
    {#if profile.kind === 'portal'}
      <!--
        A door is drawn where it was placed, so it is only on screen in the state
        it was placed in. Standing anywhere else used to show nothing at all —
        the pair still exists, and this is how it is reached from outside.
      -->
      {#if state.portalAnchors.length && !state.portalAnchors.some(targets.portalIsVisible)}
        <div class="portal-elsewhere">
          <span>{$t.nen.portalStart}</span>
          {#each state.portalAnchors as portal, index (index)}
            <button type="button" onclick={() => targets.crossPortal(index === 0 ? 1 : 0)}
              >{portal.label} →</button
            >
          {/each}
        </div>
      {/if}
      {#each state.portalAnchors as portal, index (index)}
        {#if targets.portalIsVisible(portal)}
          <button
            class="portal-door"
            type="button"
            style:left={`${portal.x}px`}
            style:top={`${portal.y}px`}
            onclick={() => targets.crossPortal(index)}
            ><span>{index === 0 ? $t.nen.portalStart : $t.nen.portalReturn}</span><small
              >{index === 0 ? $t.nen.enterTunnel : $t.nen.crossBack}</small
            ></button
          >
        {/if}
      {/each}
    {/if}
    {#if profile.kind === 'scout' || profile.kind === 'dowsing'}
      <div class="scout" style:left={`${state.cursor.x}px`} style:top={`${state.cursor.y}px`}>
        <span>{profile.kind === 'scout' ? '◉' : '◇'}</span><i></i>
      </div>
    {/if}
    {#if anchor && ['elastic', 'chain-rule', 'chain-bind', 'control', 'arrow', 'stitch'].includes(profile.kind)}
      <svg class="connections">
        {#each chainPairs as pair (pair.to.id)}
          <line x1={pair.from.x} y1={pair.from.y} x2={pair.to.x} y2={pair.to.y}></line>
        {/each}
        {#if (profile.kind !== 'arrow' || state.points.length < 2) && (profile.kind !== 'elastic' || !state.bungeeFilterActive)}<line
            class="live"
            x1={anchor.x}
            y1={anchor.y}
            x2={state.cursor.x}
            y2={state.cursor.y}
          ></line>{/if}
      </svg>
    {/if}
    {#each state.points as point, i (point.id)}
      {#if point.flareRadius && i === state.points.length - 1}<RisingSunFlare
          center={point}
          radius={point.flareRadius}
        />{/if}
      <div
        class="impact"
        class:paired={i % 2 === 1}
        class:alert={point.alert}
        style:left={`${point.x}px`}
        style:top={`${point.y}px`}
      >
        <span><MangaIcon name={iconForHatsu(profile.kind)} /></span>
        <small>{point.label}</small>
      </div>
    {/each}
    {#if state.captureZone}
      <div
        class="capture-zone"
        style:left={`${state.captureZone.left}px`}
        style:top={`${state.captureZone.top}px`}
        style:width={`${state.captureZone.width}px`}
        style:height={`${state.captureZone.height}px`}
      >
        <span>{$t.nen.culdceptAcquiring}</span>
      </div>
    {/if}
    {#if profile.kind === 'resurrection' && state.points.length}
      <div class="cat">CAT<br /><b>POST-MORTEM</b></div>
    {/if}
    {#if state.stolenTarget}
      <button class="stolen-control" type="button" onclick={() => state.useStolenControl()}
        ><span>{$t.nen.skillHunter}</span><strong>{state.targetLabel(state.stolenTarget)}</strong
        ><small>{$t.nen.useStolenControl}</small></button
      >
    {/if}
    {#if state.storedItems.length}
      <div class="storage-tray">
        <span
          >{profile.kind === 'pocket'
            ? $t.nen.trays.pocket
            : profile.kind === 'vacuum'
              ? $t.nen.trays.vacuum
              : profile.kind === 'relay'
                ? $t.nen.trays.relay
                : $t.nen.trays.hidden}</span
        >
        {#each state.storedItems as item (item.id)}<button
            type="button"
            onclick={() => state.restoreStored(item)}>{item.label}</button
          >{/each}
      </div>
    {/if}
    {#each state.floatingCards as card (card.id)}
      <div class="floating-card {card.kind}" style:left={`${card.x}px`} style:top={`${card.y}px`}>
        <span>{$t.nen.astralDouble}</span><strong>{card.label}</strong><small
          >{$t.nen.bodyRemains}</small
        >{#if card.href}<a href={card.href}>{$t.nen.followAsDouble}</a>{/if}
      </div>
    {/each}
    {#if state.prophecyLines.length}
      <div class="prophecy">
        <span>LOVELY GHOSTWRITER</span>{#each state.prophecyLines as line, lineIndex (lineIndex)}<p>
            {line}
          </p>{/each}
      </div>
    {/if}
    {#if state.observerReports.length}
      <div class="observer-reports">
        <span>PAPER SURVEILLANCE</span>{#each state.observerReports as report (report.label)}<p>
            <b>{report.count}</b>{report.label}
          </p>{/each}
      </div>
    {/if}
    {#if state.birdDispatches.length}
      <div class="bird-dispatches">
        <span>CLUCK · DELIVERY FLOCK</span
        >{#each state.birdDispatches as dispatch, dispatchIndex (dispatchIndex)}{#if dispatch.href}<a
              href={dispatch.href}>◁ {dispatch.label}</a
            >{:else}<p>◁ {dispatch.label}</p>{/if}{/each}
      </div>
    {/if}
    {#if state.guideTitle && state.guideItems.length}
      <div class="site-guide">
        <span>{state.guideTitle}</span>{#each state.guideItems as item (item.id)}{#if item.href}<a
              href={item.href}>{item.label} →</a
            >{:else}<button type="button" onclick={() => state.followGuide(item)}
              >{item.label} →</button
            >{/if}{/each}
      </div>
    {/if}
    {#if state.capturedTechniques.length}
      <div class="captured-techniques">
        <span
          >{profile.kind === 'inherit'
            ? $t.nen.captured.inherit
            : profile.kind === 'capture'
              ? $t.nen.captured.capture
              : profile.kind === 'ability-loan'
                ? $t.nen.captured.abilityLoan
                : $t.nen.captured.steal}</span
        >{#each localizeHatsuList(state.capturedTechniques, $locale) as technique (technique.id)}<button
            type="button"
            onclick={() => activateHatsu(technique)}
            style:--captured={technique.color}
            ><b>{technique.name}</b><small>{$t.nen.activateCaptured}</small></button
          >{/each}
      </div>
    {/if}
    <div class="readout">
      <span>{profile.name}</span>
      <strong>{state.status}</strong>
      <small>{profile.rule}</small>
      {#if profile.kind === 'scarlet'}<em>{$t.nen.lifeConsumed($emperorTimeLifeHours)}</em>{/if}
      {#if profile.kind === 'inherit' && state.points.length}
        <div class="inherit-results">
          {#each state.points as point, pointIndex (pointIndex)}
            <div>
              <b>★ {point.label}</b><span
                >{point.details?.length ? point.details.join(' · ') : $t.nen.noKnownHatsu}</span
              >
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
{/if}

<style lang="postcss">
  @import './siteEffects/manifestations.css';
  @import './siteEffects/overlays.css';
  @import './siteEffects/target-effects.css';
  @import './siteEffects/conditions.css';
  @import './siteEffects/motion.css';
</style>
