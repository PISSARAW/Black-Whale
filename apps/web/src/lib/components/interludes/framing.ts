import type { OrthographicCamera } from 'three'

// Half-height and optical centre in camera units, before the animated zoom.
// The slanted panel hides the upper left and lower right corners. Frame the
// whole gesture once so that a moving prop never makes the camera pump.
type Frame = readonly [extent: number, x?: number, y?: number]
const mobileFrames: Record<string, Frame> = {
  kurapika: [1.08, -0.035],
  'bonolenov-ndongo': [1.09, 0, 0.06],
  melody: [1.18, -0.115, 0.045],
  'prince-kacho': [1.1],
  'without-you': [1.4],
  'feitan-portor': [1.25, -0.03, 0.05],
  'shizuku-murasaki': [1.12, 0.05],
  'phinks-magcub': [1.08, 0, -0.04],
  'prince-camilla': [1.4, 0.175, 0.035],
  bill: [1.1, 0, 0.06],
  'rising-sun': [1.22, 0.03, 0.09],
  'prince-tserriednich': [1.09, 0.03],
  'machi-komacine': [1.11],
  'leorio-paradinight': [1.16, 0.1],
  'kalluto-zoldyck': [1.22],
  hanzo: [1.1, 0, 0.05],
  'mizaistom-nana': [1.08, 0, 0.04],
  'biscuit-krueger': [1.24],
  basho: [1.1, 0, 0.06],
  'prince-benjamin': [1.08],
  saiyu: [1.19, 0, -0.07],
  luini: [1.08],
  cluck: [1.19, 0.03, 0.085],
  'prince-salesale': [1.12, 0, 0.07],
  'prince-tubeppa': [1.14, 0.09],
  yokotani: [1.17, 0.04, -0.09],
  terebellum: [1.11, 0, 0.05],
  'prince-halkenburg': [1.08],
  voconte: [1.1],
  'prince-marayam': [1.18, 0.1],
  'nobunaga-hazama': [1.11, 0, 0.05],
  vincent: [1.18, -0.105],
  tokarine: [1.12],
  'nasubi-hui-guo-rou': [1.12, 0.03],
  belerainte: [1.13, 0.05],
  kanzai: [1.13],
  hanal: [1.15, -0.06],
  'sevanti-hui-guo-rou': [1.18, 0.1],
  maor: [1.15, 0.09],
  vergei: [1.11, 0.05],
}

export function frameInterlude(
  camera: OrthographicCamera,
  slug: string,
  { aspect, mobile }: { aspect: number; mobile: boolean },
) {
  const [extent, x = 0, y = 0] = (mobile && mobileFrames[slug]) || [1]
  camera.left = x - aspect * extent
  camera.right = x + aspect * extent
  camera.top = y + extent
  camera.bottom = y - extent
  camera.updateProjectionMatrix()
}
