export function usesTouchLayout() {
  return window.matchMedia('(pointer: coarse), (max-width: 760px)').matches
}
