import type * as THREE from 'three'
import { banquetPlan } from './banquetPlan'
import { callRelay } from './callRelay'
import { codeReveal } from './codeReveal'
import { concertIntro } from './concertIntro'
import { concertOpening } from './concertOpening'
import { concertRun } from './concertRun'
import { emptyDoor } from './emptyDoor'
import { escapeAftermath } from './escapeAftermath'
import { escapeReunion } from './escapeReunion'
import { escapeThreat } from './escapeThreat'
import { futureReflection } from './futureReflection'
import { exitTest } from './exitTest'
import { interview } from './interview'
import { justiceAssent } from './justiceAssent'
import { justiceCommitment } from './justiceCommitment'
import { justiceConfession } from './justiceConfession'
import { justiceInvitations } from './justiceInvitations'
import { justiceLeverage } from './justiceLeverage'
import { justiceEncore } from './justiceEncore'
import { justiceEnding } from './justiceEnding'
import { justiceFinale } from './justiceFinale'
import { justiceGetty } from './justiceGetty'
import { justiceHearing } from './justiceHearing'
import { justiceRecord } from './justiceRecord'
import { justiceResolve } from './justiceResolve'
import { justiceSecrecy } from './justiceSecrecy'
import { kaiserHeartbeat } from './kaiserHeartbeat'
import { keeneyConversation } from './keeney'
import { keeneyTwoTimes } from './keeneyTwoTimes'
import { kitchen } from './kitchen'
import { launchBay } from './launchBay'
import { observationDeck, observationStart, stationStart } from './observationDeck'
import type { MouthAt } from './passage'
import { phoneBriefing } from './phoneBriefing'
import { podFarewell } from './podFarewell'
import { podLaunch } from './podLaunch'
import { proposal } from './proposal'
import { roomReturn } from './roomReturn'
import { rollingStairs } from './rollingStairs'
import { rehearsalLead } from './rehearsalLead'
import { rehearsalCorridor } from './rehearsalCorridor'
import { rehearsalPerformance } from './rehearsalPerformance'
import { policeStation } from './station'
import { steelSound } from './steelSound'
import { sundayBanquet } from './sundayBanquet'
import { twoHorizons } from './twoHorizons'
import { twoKachos } from './twoKachos'
import { withoutYou } from './withoutYou'

type Clip = (t: number, mouthAt: MouthAt) => void
type Build = (renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) => Clip
const quiet: MouthAt = () => undefined
const single: Record<string, Build> = {
  '200-220': kitchen,
  '220-240': exitTest,
  '240-260': proposal,
  '260-280': banquetPlan,
  '280-300': keeneyConversation,
  '320-340': interview,
  '380-400': rehearsalLead,
  '400-420': rehearsalPerformance,
  '420-440': rehearsalCorridor,
  '440-460': kaiserHeartbeat,
  '460-480': sundayBanquet,
  '480-500': concertIntro,
  '500-520': concertOpening,
  '520-540': concertRun,
  '540-560': launchBay,
  '560-580': podFarewell,
  '580-600': podLaunch,
  '600-620': codeReveal,
  '620-640': escapeThreat,
  '640-660': escapeReunion,
  '660-680': escapeAftermath,
  '680-700': withoutYou,
  'two-kachos': twoKachos,
  'empty-door': emptyDoor,
  'steel-sound': steelSound,
  'two-horizons': twoHorizons,
  'future-reflection': futureReflection,
  'keeney-two-times': keeneyTwoTimes,
  'rolling-stairs': rollingStairs,
  '700-720': justiceHearing,
  '720-740': justiceRecord,
  '740-760': justiceSecrecy,
  '760-780': justiceResolve,
  '780-800': justiceCommitment,
  '800-820': justiceInvitations,
  '820-840': justiceLeverage,
  '840-860': justiceEncore,
  '860-880': justiceConfession,
  '880-900': justiceAssent,
  '900-920': justiceGetty,
  '920-1072': justiceEnding,
  '1072-1340': justiceFinale,
}

export function laterReel(
  segment: string | null,
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
) {
  if (segment === '300-320') {
    const before = keeneyConversation(renderer, camera)
    const deck = observationDeck(renderer, camera)
    const after = policeStation(renderer, camera)
    return (t: number, mouthAt: MouthAt) => {
      if (t < observationStart) before(t + 20, quiet)
      else if (t < stationStart) deck(t)
      else after(t, mouthAt)
    }
  }
  if (segment === '340-360') {
    const before = interview(renderer, camera)
    const after = phoneBriefing(renderer, camera)
    return (t: number) => (t < 1.75 ? before(t + 20, quiet) : after(t))
  }
  if (segment === '360-380') {
    const before = callRelay(renderer, camera)
    const after = roomReturn(renderer, camera)
    return (t: number, mouthAt: MouthAt) => (t < 7 ? before(t, mouthAt) : after(t, mouthAt))
  }
  if (segment && Object.hasOwn(single, segment)) return single[segment](renderer, camera)
}
