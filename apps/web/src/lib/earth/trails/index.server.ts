import { passengers } from './passengers/index.server'
import { companion } from './works/index.server'
import { audited } from './audit/early.server'
import { arc228 } from './arcs/succession.server'
import { arc227 } from './arcs/expedition.server'
import { arc226 } from './arcs/election.server'
import { arc225 } from './arcs/ants.server'
import { arc224 } from './arcs/greed.server'
import { arc223 } from './arcs/yorknew.server'
import { arc222 } from './arcs/arena.server'
import { arc221 } from './arcs/zoldyck.server'
import { arc220 } from './arcs/exam.server'
import { friends } from './friends.server'
import { rivals } from './rivals.server'
import { mentors } from './mentors.server'
import { association } from './association.server'
import { groups } from './groups.server'
import { resolve, type Edition } from './resolve.server'
export function trails(edition: Edition) {
  return resolve(
    [
      ...friends(edition.journey.places),
      ...rivals,
      ...association,
      ...mentors,
      ...groups,
      arc220,
      arc221,
      arc222,
      arc223,
      arc224,
      arc225,
      arc226,
      arc227,
      arc228,
    ].map(audited),
    edition,
  ).concat(passengers(edition), companion(edition))
}
