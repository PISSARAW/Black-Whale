import { silentMouth } from './jeu-v59.js'
import { speak } from '/articulation.ts'
import { roles } from '/panels.ts'

// The waveform is indexed in local frames, including pauses between speakers.
export function dubTour(world, record) {
  const tracks = record.dialogue || (record.v34 ? {} : null)
  if (!tracks || (!record.v34 && record.ref === 'P11.02')) return () => {}
  const cast = {
    ...roles,
    ...(record.retour === 'magasin' ? { C: 'aide-moustache' } : {}),
    V: 'voisine-panier',
    B: 'voisine-chignon',
    R: 'fourrure',
    E: 'examinateur',
    A: 'aide-lunettes',
  }
  const drivers = []
  world.traverseVisible((o) => {
    const role = o.userData.role
    if (!role) return
    const code = Object.keys(tracks).find((c) => cast[c] === role)
    const h = o.getObjectByName('manga-face')?.parent
    if (!h) return
    const old =
      h.children.find((c) => c.name.startsWith('Expression ·')) ||
      h.getObjectByName('Voix') ||
      h.getObjectByName('Bouche') ||
      h.getObjectByName('face-mouth')
    const others = h.children.filter((c) => c.name === 'Articulation Tour')
    if (!code && !others.length && !record.reel && !(record.ref === 'P09.03' && role === 'pairo'))
      return
    const actor =
      code || Object.keys(roles).find((c) => roles[c] === role) || (record.reel ? 'extra' : null)
    if (!actor || (!old && actor !== 'D')) return
    const level = tracks[code] || []
    const happy = /bet|win|tease|P09.03|P10.04|P55.07/.test(record.ref)
    const tense = /^P(4|5[01234])/.test(record.ref)
    const update = speak(
      h,
      old,
      record.ref,
      actor,
      record.n / 24,
      happy,
      tense,
      false,
      (u) => {
        const i = Math.round(u * (record.n - 1))
        const a = level[i] || 0
        if (Array.isArray(a)) return a
        return [
          a,
          1 + 0.08 * a - 0.12 * (level[i + 1] || 0),
          a * 0.53,
          a < 0.06 ? 0.22 : 0,
          a * 0.6,
        ]
      },
      record.retour
        ? (u) => reaction(record, actor, u)
        : record.jeu
          ? (u) => silentMouth(actor, (record.start + u * (record.n - 1)) / 24)
          : undefined,
    )
    const pivot = h.children.at(-1)
    const rest = h.children.filter(
      (c) => c !== pivot && /^(Expression ·|Voix$|Bouche$|face-mouth$)/.test(c.name),
    )
    const stat = { speaking: 0, wrong: 0 }
    if (record.v34 && window.measure) {
      const actorStat = window.stats.find((a) => a.role === role)
      if (actorStat) actorStat.lip = stat
    }
    if (update)
      drivers.push((u) => {
        pivot.visible = true
        const base = h.getObjectByName('face-mouth')
        if (base) base.visible = false
        for (const c of others) c.visible = false
        if (record.v34) for (const m of rest) m.visible = false
        const jaw = update(u, (u * record.n) / 24, 0)
        if (record.v34 && window.measure) {
          if (jaw > 0.06) stat.speaking++
          const x = level[Math.round(u * (record.n - 1))]
          if (
            Math.abs(jaw - (Array.isArray(x) ? x[0] : x || 0)) > 0.001 ||
            !pivot.visible ||
            others.some((m) => m.visible)
          )
            stat.wrong++
        }
      })
  })
  return (u) => drivers.forEach((fn) => fn(u))
}

// Silent beats between lines. Voiced frames always use the recorded track.
function reaction(record, actor, u) {
  const t = (record.start + u * (record.n - 1)) / 24
  const pulse = (center, width) => Math.exp(-(((t - center) / width) ** 2))
  if (record.restore === 'livre')
    return {
      smile: actor === 'K' ? 0.77 * pulse(19, 5) + 0.57 * pulse(44, 1) : 0.34 * pulse(21, 3),
      mouthPress: 0.5 * pulse(47, 1.3),
    }
  if (record.restore === 'famille')
    return {
      smile: actor === 'K' ? 0.17 * pulse(63, 2) : 0.57 * pulse(60, 6),
      mouthPress: 0.37 * pulse(26, 3),
    }
  if (record.restore === 'preuve')
    return { mouthPress: 0.56 * pulse(32, 5), frown: actor === 'K' ? 0.53 : 0.23 }
  if (record.restore === 'force')
    return {
      mouthPress: 0.47 * pulse(84, 4) + 0.65 * pulse(121, 3) + 0.33 * pulse(111, 1.5),
      frown: actor === 'K' ? 0.41 : 0.17,
    }
  if (record.retour === 'foret') {
    const laugh = pulse(159, 4) * (0.55 + 0.35 * Math.sin(10 * t))
    if (actor === 'K')
      return {
        mouthPress: 0.71 * pulse(71, 6),
        frown: 0.51 * pulse(57, 18),
        smile: 0.48 * pulse(53, 1.2) + 0.55 * pulse(107, 4) + 0.74 * pulse(161, 9),
        jaw: 0.16 * pulse(98, 1.6) + 0.28 * laugh,
      }
    return {
      smile:
        0.63 * pulse(86, 5) + 0.72 * pulse(113, 6) + 0.88 * pulse(152, 10) + 0.49 * pulse(165, 7),
      jaw: 0.21 * laugh,
      mouthPress: 0.38 * pulse(134, 6),
    }
  }
  if (record.retour === 'exil') {
    if (actor === 'K')
      return {
        smile: 0.51 * pulse(19, 1.36),
        jaw: 0.16 * pulse(60, 1.76) + 0.09 * pulse(66, 1.25),
        mouthPress: 0.71 * pulse(76, 4),
        frown: 0.53 * pulse(78, 6),
        mouthWidth: 0.062 * Math.sin(20 * t) * pulse(75, 3),
      }
    if (actor === 'P')
      return {
        smile: 0.27 * pulse(91, 1.8),
        frown: 0.43 * pulse(62, 18),
        mouthPress: 0.42 * pulse(78, 6),
      }
    if (actor === 'W')
      return {
        smile: 0.21 * pulse(15, 1.5),
        jaw: 0.19 * pulse(23, 2) + 0.18 * pulse(45, 1.1),
        frown: 0.39 * pulse(56, 7),
      }
    return { mouthPress: 0.32 * pulse(61, 14) }
  }
  if (record.retour === 'retour')
    return {
      smile:
        actor === 'T'
          ? 0.51 * pulse(79, 4)
          : actor === 'L'
            ? 0.4 * pulse(116, 4)
            : 0.41 * pulse(10, 6) + 0.28 * pulse(41, 4),
      mouthPress: 0.5 * pulse(97.6, 2) + 0.55 * pulse(122, 5),
    }
  if (record.retour === 'marche')
    return {
      smile:
        0.38 * pulse(7, 3) +
        0.58 * pulse(25, 7) +
        0.39 * pulse(44, 8) +
        0.31 * pulse(68, 3) +
        0.52 * pulse(89, 4) +
        0.39 * pulse(105, 3) +
        0.49 * pulse(126, 5),
      mouthPress: 0.32 * pulse(60, 3),
    }
  if (record.retour === 'route') {
    if (actor === 'D') return { mouthPress: 0.34 }
    return {
      smile:
        0.36 * pulse(26, 7) +
        0.42 * pulse(76, 8) +
        0.57 * pulse(115, 9) +
        0.68 * pulse(143, 11) +
        0.24 * pulse(162, 5) +
        0.39 * pulse(264, 5) +
        0.54 * pulse(304, 11),
      mouthPress: 0.49 * pulse(197, 10) + 0.47 * pulse(236, 13),
    }
  }
  if (record.retour === 'aube') {
    const k = actor === 'K'
    return {
      smile:
        0.12 +
        0.58 * pulse(k ? 54 : 51, 4) +
        0.47 * pulse(k ? 105 : 100, 4) +
        0.51 * pulse(k ? 128 : 125, 4) +
        0.59 * pulse(k ? 168 : 157, 4) +
        0.24 * pulse(195, 5),
      mouthPress: 0.55 * pulse(k ? 155 : 163, 3) + 0.26 * pulse(208, 6),
    }
  }
  if (record.retour === 'grotte') {
    const fun = pulse(111, 4) + pulse(222, 5) + pulse(288, 3) + pulse(345, 5) + pulse(362, 3)
    if (actor === 'S')
      return {
        smile: 0.34 * pulse(94, 8) + 0.39 * pulse(179, 12) + 0.54 * fun + 0.39 * pulse(295, 3),
        mouthPress: 0.55 * pulse(57, 12) + 0.73 * pulse(238, 4),
      }
    return {
      smile:
        0.34 * pulse(103, 6) +
        0.52 * pulse(187, 5) +
        0.6 * fun +
        0.41 * pulse(371, 2) +
        0.18 * pulse(408, 2),
      mouthPress: 0.64 * pulse(55, 10) + 0.57 * pulse(382, 8) + 0.32 * pulse(402, 3),
    }
  }
  if (record.retour === 'examen') {
    if (actor === 'K')
      return {
        smile:
          0.56 * pulse(19, 5) +
          0.78 * pulse(40, 2) +
          0.4 * pulse(55, 4) +
          0.48 * pulse(76, 4) +
          0.37 * pulse(109, 3) +
          0.6 * pulse(218, 4),
        mouthPress: 0.51 * pulse(114, 2) + 0.65 * pulse(187, 5) + 0.54 * pulse(237, 3),
      }
    if (actor === 'F' || actor === 'M' || actor === 'P')
      return {
        smile:
          0.19 +
          0.54 * pulse(26, 3) +
          0.62 * pulse(40, 3) +
          0.49 * pulse(55, 4) +
          0.34 * pulse(95, 4) +
          0.31 * pulse(109, 4),
      }
    return {
      smile: 0.24 * pulse(168, 2) + 0.39 * pulse(215, 3),
      mouthPress: 0.44 * pulse(204, 4) + 0.51 * pulse(234, 4),
    }
  }
  if (record.retour === 'magasin') {
    if ('LTR'.includes(actor))
      return {
        smile:
          0.36 * pulse(26, 7) + 0.63 * pulse(37, 3) + 0.86 * pulse(95, 6) + 0.55 * pulse(107, 5),
        mouthPress: 0.62 * pulse(140, 4),
      }
    if (actor === 'P')
      return {
        smile: 0.57 * pulse(6, 5) + 0.28 * pulse(79, 2) + 0.32 * pulse(162, 4),
        mouthPress: 0.78 * pulse(108, 5) + 0.42 * pulse(56, 7),
      }
    return {
      mouthPress: 0.72 * pulse(55, 7) + 0.86 * pulse(113, 7) + 0.44 * pulse(130, 5),
      smile: 0.29 * pulse(161, 4),
    }
  }
  if (record.retour === 'depart') {
    const warm = pulse(55, 4) + pulse(84, 4) + pulse(112, 8)
    if (actor === 'K')
      return {
        smile:
          0.55 * pulse(11, 7) +
          0.43 * pulse(21, 3) +
          0.27 * pulse(31, 2) +
          0.86 * (t >= 69 && t < 84 ? Math.min(1, Math.max(0, (t - 78.3) / 1.65)) : warm) +
          0.42 * pulse(37, 3),
        mouthPress: 0.4 * pulse(78, 2),
      }
    if (actor === 'P')
      return {
        smile: 0.36 + 0.19 * pulse(75.8, 1.75) + 0.58 * warm - 0.31 * pulse(69, 6),
        mouthPress: 0.28 * pulse(67, 2),
      }
    return { smile: 0.26 + 0.29 * pulse(32, 6) + 0.25 * pulse(106, 9) }
  }
  if (record.retour === 'elder') {
    if (actor === 'K') {
      const relief = pulse(23.8, 3.9),
        surprise = pulse(43.6, 2.1),
        resolve = pulse(66.9, 3.2)
      return {
        jaw: 0.12 * surprise,
        mouthPress: 0.59 * resolve,
        mouthWidth: 0.28 * relief - 0.26 * surprise,
        frown: 0.12 - 0.65 * relief + 0.22 * resolve,
      }
    }
    if (actor === 'P')
      return {
        frown: 0.12 - 0.74 * pulse(23.6, 3) - 0.47 * pulse(52.8, 3.2),
        mouthPress: 0.46 * pulse(39.1, 3.1),
      }
    if (actor === 'D')
      return { frown: 0.33 - 0.37 * pulse(59.3, 4), mouthPress: 0.36 * pulse(30, 3) }
  } else {
    if (actor === 'K')
      return {
        jaw: 0.1 * pulse(9.54, 0.8),
        frown: 0.32 + 0.32 * pulse(26, 3.3),
        mouthPress: 0.65 * pulse(29.8, 2.3),
      }
    if (actor === 'P')
      return { frown: 0.24 + 0.27 * pulse(28, 3), mouthPress: 0.68 * pulse(34, 2.2) }
    if (actor === 'L') return { frown: 0.33, mouthPress: 0.7 * pulse(30.7, 2.1) }
  }
  return {}
}
