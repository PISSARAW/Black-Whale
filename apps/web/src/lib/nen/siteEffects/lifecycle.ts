import { setAmbientMuffled, startBattleMusic, stopBattleMusic } from '$lib/audio/ambient.js'
import { parallelFutureVisible } from '../hatsuState'
import { loadProphecySheets } from '../prophecySheets'
import type { HatsuProfile } from '../hatsuRegistry'
import type { SiteEffectSession } from './session.svelte'
import { captureSiteState, restoreSiteState, type SiteSnapshot } from './siteSnapshot'

const BONOLENOV_KINDS = new Set(['rhythm', 'impact', 'mimicry'])

export function createEffectLifecycle(state: SiteEffectSession) {
  let siteSnapshot: SiteSnapshot | null = null

  function transition(profile: HatsuProfile | null, hasActiveHatsu: boolean) {
    const nextId = profile?.id ?? null
    if (nextId === state.previousId) return
    const hadActiveHatsu = state.previousId !== null
    const releasingHatsu = hadActiveHatsu && !hasActiveHatsu
    releasePreviousTechnique(nextId, releasingHatsu)
    if (profile && !hadActiveHatsu) siteSnapshot = captureSiteState()
    state.previousId = nextId
    startTechnique(profile)
  }

  function releasePreviousTechnique(nextId: string | null, releasingHatsu: boolean) {
    if (!nextId && !releasingHatsu) {
      siteSnapshot = null
      state.capturedTechniques = []
    }
    if (state.previousId !== 'pain-packer' || nextId !== 'rising-sun')
      cleanupTechniqueState(releasingHatsu)
  }

  function startTechnique(profile: HatsuProfile | null) {
    // The sheets are a lazy chunk, fetched while the visitor is still choosing a
    // target so the first click can be answered with the real poem.
    if (profile?.kind === 'prophecy') void loadProphecySheets()
    // Bonolenov's three techniques are one instrument. The music is the
    // technique, not decoration on it, so it runs from the moment he is chosen
    // until the aura is dropped.
    if (profile && BONOLENOV_KINDS.has(profile.kind)) startBattleMusic()
    state.points = []
    state.seconds = 0
    state.cardIndex = 0
    state.status = profile ? profile.action : ''
  }
  function armFutureVision() {
    if (state.futureTimer) clearTimeout(state.futureTimer)
    state.seconds = 0
    state.status = 'Present positions: cyan · next chapter: violet'
    // `parallelFutureVisible` is only ever cleared here, and the guard above
    // requires it to be true, so this cannot re-enter. cleanupTechniqueState
    // clears the timer when the technique changes.
    state.futureTimer = setTimeout(() => {
      parallelFutureVisible.set(false)
      state.status = 'Ten-second vision complete'
      state.futureTimer = null
    }, 10000)
  }

  function cleanupBungeeSelection() {
    if (state.bungeeTimer) clearTimeout(state.bungeeTimer)
    state.bungeeTimer = null
    state.bungeeFilterActive = false
    state.bungeeOrigin = null
    state.bungeeSelected.clear()
    if (typeof document === 'undefined') return
    document.body.classList.remove('bungee-gum-filtered')
    document
      .querySelectorAll('[data-bungee-selected]')
      .forEach((element) => element.removeAttribute('data-bungee-selected'))
  }

  function cleanupTechniqueState(restoreSite = false) {
    cleanupBungeeSelection()
    stopBattleMusic()
    if (state.futureTimer) clearTimeout(state.futureTimer)
    if (state.captureTimer) clearTimeout(state.captureTimer)
    state.futureTimer = null
    state.captureTimer = null
    state.captureZone = null
    state.inheritedCharacters.clear()
    if (state.guardianReplayTimer) clearInterval(state.guardianReplayTimer)
    state.guardianReplayTimer = null
    state.guardianReplayPoint = null
    state.recordedEvents = []
    state.portalAnchors = []
    state.selectedElements = []
    state.storedItems = []
    state.floatingCards = []
    state.prophecyLines = []
    state.stolenTarget = null
    state.puppetTarget = null
    state.puppetExecuting = false
    state.sensesStage = 0
    setAmbientMuffled(false)
    state.windupPower = 0
    state.infectionLevel = 0
    state.studyTarget = ''
    state.studyCount = 0
    state.trainingTarget = null
    state.observerReports = []
    state.birdDispatches = []
    // What Steal Chain took stays taken until the aura is released: the only way
    // to reach Stealth Dolphin — which reads out what the chain captured and
    // lends it on — is to change technique, and clearing this here left the
    // dolphin with nothing to read, always. Same for Benjamin Baton's inherited
    // abilities and what Predator counters.
    if (restoreSite) state.capturedTechniques = []
    state.dowsingSignal = 0
    state.portalCrossings = 0
    state.guardianShield = 1
    state.crossGameTarget = null
    state.guideTitle = ''
    state.guideItems = []
    state.dialBest = null
    state.dom.clear()
    if (restoreSite) {
      const snapshot = siteSnapshot
      siteSnapshot = null
      restoreSiteState(snapshot)
    }
  }

  function dispose() {
    cleanupTechniqueState()
    siteSnapshot = null
  }

  return { transition, armFutureVision, dispose }
}
