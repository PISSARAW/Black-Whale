import { base } from '$app/paths'
import { roomPhoto } from '$lib/photos'

// Empty sets captured with Tour's TierView, with no cast, UI or future story state.
// Each alternate shot is scoped to its room so a corrected location cannot
// accidentally keep an obsolete angle. Both reading orders use the same frame.
type Angles = [establishing: string, alternatives?: Record<string, string>]
export const frames = new Map<string, Angles>([
  ['tier-1-royal-residential-sector-room-1014-entrance', ['woble-threshold']],
  ['tier-5-area-37564', ['area-37564']],
  ['tier-5-standard-cabins', ['cabins-five']],
  ['tier-1-vip-jail', ['jail-cell']],
  ['tier-3-heilly-family-office-office', ['heilly-table']],
  [
    'tier-5-warehouse',
    ['cha-r-post', { 'ch-379-luini-escapes-the-tier-5-warehouse': 'cha-r-watch' }],
  ],
  ['tier-3-residential-standard', ['standard-three']],
  ['tier-3-residential-first-class', ['first-class']],
  ['tier-1-vvip-corridor', ['vvip-corridor']],
  ['tier-1-king-living-quarters-living', ['nasubi-living-mantel']],
  [
    'tier-1-royal-residential-sector-room-1001-living',
    [
      'benjamin-living-guards',
      {
        'ch-363-balsamilco-talks-benjamin-down-in-room-1001': 'benjamin-living-mural',
        'ch-364-benjamin-hears-his-man-out-and-replaces-him': 'benjamin-living-mural',
        'ch-417-benjamin-infects-tubeppa-and-tyson-with-tsk-17': 'benjamin-living-mural',
      },
    ],
  ],
  ['tier-1-royal-residential-sector-room-1002-living', ['camilla-untouchables-circle']],
  ['tier-1-royal-residential-sector-room-1003-living', ['zhanglei-living-reconstruction']],
  [
    'tier-1-royal-residential-sector-room-1004-living',
    [
      'room-1004-log-training-wide',
      {
        'ch-387-tserriednich-understands-parallel-future': 'tserriednich-clock-panelling',
        'ch-416-tserriednich-prepares-salkov-to-witness-his-false-death':
          'tserriednich-salon-seating',
        'ch-418-tserriednich-tests-the-limits-of-parallel-future': 'tserriednich-clock-panelling',
        'ch-418-tserriednich-watches-benjamin-execute-his-predicted-double':
          'tserriednich-salon-seating',
      },
    ],
  ],
  ['tier-1-royal-residential-sector-room-1005-living', ['tubeppa-living-workstation']],
  ['tier-1-royal-residential-sector-room-1006-living', ['tyson-living-audience']],
  ['tier-1-royal-residential-sector-room-1007-living', ['luzurus-living-sofa']],
  ['tier-1-royal-residential-sector-room-1008-bedroom', ['salesale-bedroom-party']],
  ['tier-1-royal-residential-sector-room-1008-living', ['salesale-living-reconstruction']],
  ['tier-1-royal-residential-sector-room-1009-living', ['halkenburg-living-cleared']],
  ['tier-1-royal-residential-sector-room-1010-living', ['kacho-living-homework']],
  ['tier-1-royal-residential-sector-room-1011-living', ['fugetsu-living-reconstruction']],
  ['tier-1-royal-residential-sector-room-1012-bedroom', ['momoze-bedroom-canopy']],
  ['tier-1-royal-residential-sector-room-1012-living', ['momoze-living-table']],
  ['tier-1-royal-residential-sector-room-1013-living', ['marayam-games']],
  [
    'tier-1-royal-residential-sector-room-1014-living',
    [
      'woble-living-display',
      {
        'ch-360-sayird-is-manipulated': 'woble-reverse',
        'ch-361-kurapika-steals-sayird-s-ability': 'woble-statuettes',
        'ch-364-vincent-attacks-room-1014': 'woble-wide',
        'ch-367-kurapika-explains-the-guardian-spirit-beasts': 'woble-living-phone-wall',
        'ch-369-the-princes-send-their-guards-to-the-first-nen-class': 'woble-floor',
        'ch-369-kurapika-lays-down-the-rules-of-the-nen-class': 'woble-wide',
        'ch-369-silent-majority-possesses-loberry': 'woble-reverse',
        'ch-369-kurapika-asks-who-already-knows-nen': 'woble-living-phone-wall',
        'ch-370-silent-majority-kills-barrigen': 'woble-floor',
        'ch-371-kurapika-sorts-the-class-and-reads-the-beasts': 'woble-wide',
        'ch-375-the-class-catalogues-the-princes-guardian-spirit-beasts': 'woble-reverse',
        'ch-388-kurapika-rapidly-awakens-the-nen-students': 'woble-floor',
        'ch-412-oito-reveals-that-the-baby-is-not-woble': 'woble-statuettes',
        'ch-414-kurapika-seeks-his-friends-help-to-protect-woble': 'woble-reverse',
        'ch-415-kurapika-and-oito-prepare-a-message-for-the-mainland': 'woble-living-phone-wall',
      },
    ],
  ],
  ['tier-1-royal-residential-sector-room-1014-bedroom', ['woble-bedroom']],
  ['tier-1-royal-residential-sector-room-1014-bathroom', ['woble-bathroom']],
  ['tier-3-residential-room-3101-living', ['room-3101']],
  ['tier-5-cha-r-family-office-monitor-room', ['cha-r-cctv-monitor-room']],
  ['kakin-departure-festival', ['kakin-departure-stage']],
  [
    'tier-1-banquet-hall',
    [
      'banquet-inaugural-hall',
      {
        'ch-363-camilla-puts-the-drop-out-rule-to-the-king': 'banquet-royal-dais',
      },
    ],
  ],
  [
    'tier-1-vip-casino',
    [
      'casino-gaming-floor',
      {
        'ch-420-tserriednich-encounters-hisoka-in-the-vip-casino': 'casino-gaming-terraces',
      },
    ],
  ],
  ['tier-3-central-hospital-clinic', ['hospital-central-clinic']],
  ['tier-1-supreme-court', ['court-bench']],
  ['magical-worm-tunnel', ['magical-worm-heart-door']],
  ['tier-5-central-dining-hall', ['central-dining-hall-troupe']],
  ['tier-1-princes-burial-chamber-rotunda', ['burial-rotunda-caskets']],
  ['tier-3-central-police-station-atrium', ['police-atrium-double-page']],
])
// Two wider views from the voyage and Cinema collections. Scope each
// photograph to its setting so correcting a place also changes its image.
export function timelineFrame(room: string, eventId: string) {
  if (room === 'kakin-departure-festival' && eventId === 'ch-359-ship-departs')
    return base + '/voyage/black-whale-at-sea.jpg'
  if (room === 'tier-1-banquet-hall' && eventId === 'ch-383-melody-covers-the-twins-escape')
    return base + '/cinema-media/melodys-concert.jpg'
  if (
    room === 'tier-1-royal-residential-sector-room-1005-living' &&
    eventId === 'ch-365-zhang-lei-and-tubeppa-approach-room-1014'
  )
    return roomPhoto(room)
  const angles = frames.get(room)
  if (!angles) return roomPhoto(room)
  const [primary, alternates] = angles
  const frame = alternates?.[eventId] ?? primary
  return `${base}/photos/timeline/${frame}.webp`
}
