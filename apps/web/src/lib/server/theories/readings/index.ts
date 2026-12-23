import { bw138To153 } from './bw138To153'
import type { ReadingIndex } from './model'
import { other } from './other'
import { bw001To015 } from './bw001To015'
import { bw016To030 } from './bw016To030'
import { bw031To045 } from './bw031To045'
import { bw046To060 } from './bw046To060'
import { bw061To075 } from './bw061To075'
import { bw076To090 } from './bw076To090'
import { bw091To105 } from './bw091To105'
import { bw106To120 } from './bw106To120'
import { bw121To135 } from './bw121To135'
import { bw136To137 } from './bw136To137'
export const readings: ReadingIndex = {
  ...other,
  ...bw001To015,
  ...bw016To030,
  ...bw031To045,
  ...bw046To060,
  ...bw061To075,
  ...bw076To090,
  ...bw091To105,
  ...bw106To120,
  ...bw121To135,
  ...bw136To137,
  ...bw138To153,
}
