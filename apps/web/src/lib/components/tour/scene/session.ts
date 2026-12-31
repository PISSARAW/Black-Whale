import { createSceneView } from './view'
import { createDeckViews } from './levels'
import { createVisitor } from './visitor'
import { createSpaceViews } from './spaces'
import { createApparitions } from './actors'
import { createChainMotion } from './chains'
import { createActorMotion } from './animation'
import { createScenePicking } from './picking'
import { createFilaments } from './filaments'
import { createArchery } from './archery'
import { createShortcuts } from './shortcuts'
import { createSceneInput } from './controls'
import { createWalkClock } from './time'
import { createFrameLoop } from './frameLoop'
import { connectScene } from './lifetime'
import type { SceneHost } from './host'

/** Each mount owns its render resources. Late reads only happen in callbacks, after setup. */
export interface SceneSession {
  host: SceneHost
  view: ReturnType<typeof createSceneView>
  levels: ReturnType<typeof createDeckViews>
  visitor: ReturnType<typeof createVisitor>
  spaces: ReturnType<typeof createSpaceViews>
  actors: ReturnType<typeof createApparitions>
  chains: ReturnType<typeof createChainMotion>
  animation: ReturnType<typeof createActorMotion>
  picking: ReturnType<typeof createScenePicking>
  filaments: ReturnType<typeof createFilaments>
  archery: ReturnType<typeof createArchery>
  shortcuts: ReturnType<typeof createShortcuts>
  controls: ReturnType<typeof createSceneInput>
  time: ReturnType<typeof createWalkClock>
  frameLoop: ReturnType<typeof createFrameLoop>
}

export function startScene(host: SceneHost) {
  const session: SceneSession = {
    host,
    get view() {
      return view
    },
    get levels() {
      return levels
    },
    get visitor() {
      return visitor
    },
    get spaces() {
      return spaces
    },
    get actors() {
      return actors
    },
    get chains() {
      return chains
    },
    get animation() {
      return animation
    },
    get picking() {
      return picking
    },
    get filaments() {
      return filaments
    },
    get archery() {
      return archery
    },
    get shortcuts() {
      return shortcuts
    },
    get controls() {
      return controls
    },
    get time() {
      return time
    },
    get frameLoop() {
      return frameLoop
    },
  }
  const view = createSceneView(session)
  const levels = createDeckViews(session)
  const visitor = createVisitor(session)
  const spaces = createSpaceViews(session)
  const actors = createApparitions(session)
  const chains = createChainMotion(session)
  const animation = createActorMotion(session)
  const picking = createScenePicking(session)
  const filaments = createFilaments(session)
  const archery = createArchery(session)
  const shortcuts = createShortcuts(session)
  const controls = createSceneInput(session)
  const time = createWalkClock(session)
  const frameLoop = createFrameLoop(session)
  return connectScene(session)
}
