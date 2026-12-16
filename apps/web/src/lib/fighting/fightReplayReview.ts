export interface ReplayReviewActions {
  resume?: () => void
  seek: (packet: number) => void
  takeover: () => void
  repeat: () => void
  returnToReplay: () => void
}
