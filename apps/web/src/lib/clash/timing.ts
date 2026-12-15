export function opening(left: number, right: number, delay: number) {
  const difference = right + delay - left
  return {
    first: difference === 0 ? 'tie' : difference > 0 ? 'left' : 'right',
    gap: Math.abs(difference),
  }
}
