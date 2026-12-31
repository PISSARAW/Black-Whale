import { mount, unmount, flushSync } from 'svelte'
import { get } from 'svelte/store'
import { page } from '$app/stores'
import {
  activeHatsu,
  emperorTimeLifeHours,
  EMPEROR_TIME_LIFE_LIMIT_HOURS,
} from '$lib/nen/hatsuState'
import { HATSU_PROFILES } from '$lib/nen/hatsuRegistry'
import { CaseSession } from '$lib/investigation/caseSession.svelte'
import { caseUi } from '$lib/investigation/caseLabels'
import Panel from '$lib/components/investigation/case/CaseSubjectPanel.svelte'
import { elevenSecondsDefinition } from '$lib/investigation/cases/elevenSeconds'
function verifyTarget(result, scene) {
  const { profile, subject, remaining } = scene
  if (result?.key !== profile.id + ':' + subject.id) throw Error('Incorrect subject')
  if (profile.kind === 'scarlet' && subject.id === 'body') {
    const allowed = remaining >= 25 && scene.spent === 0
    if (result.usable !== allowed) throw Error('Incorrect Emperor Time budget')
  }
}
function check(definition, ui, scene) {
  const { profile, subject, remaining } = scene
  const session = new CaseSession({ definition: () => definition, labels: () => ui })
  session.activeSubjectId = subject.id
  session.nenAuraRemaining = remaining
  emperorTimeLifeHours.set(scene.spent)
  activeHatsu.set(profile)
  const app = mount(Panel, { target: document.body, props: { session, ui } })
  flushSync()
  const button = [...document.querySelectorAll('button')].find(
    (b) => b.textContent.trim() === ui.useTarget,
  )
  if (!button) throw Error('No investigation button for ' + subject.id)
  button.click()
  flushSync()
  const result = session.hatsuResult
  verifyTarget(result, scene)
  const after = session.nenAuraRemaining
  if (
    after !== remaining - result.auraCost ||
    get(emperorTimeLifeHours) !== scene.spent + result.lifeHours
  )
    throw Error(
      JSON.stringify({
        profile: profile.id,
        subject: subject.id,
        after,
        remaining,
        life: get(emperorTimeLifeHours),
        result,
      }),
    )
  button.click()
  flushSync()
  if (
    session.nenAuraRemaining !== after ||
    get(emperorTimeLifeHours) !== scene.spent + result.lifeHours
  )
    throw Error('Duplicate cost')
  unmount(app)
  activeHatsu.set(null)
}
export function investigationChecks() {
  let count = 0
  for (const lang of ['fr', 'en']) {
    page.set({
      url: new URL('/' + lang + '/investigation', location.href),
      data: { localizedContent: {} },
    })
    const definition = elevenSecondsDefinition(lang)
    const profiles = HATSU_PROFILES.filter((p) =>
      definition.hatsuRules.some((r) => r.kinds.includes(p.kind)),
    )
    for (const profile of profiles)
      for (const subject of definition.content.subjects)
        for (const remaining of [0, 100]) {
          for (const spent of [0, EMPEROR_TIME_LIFE_LIMIT_HOURS - 2]) {
            check(definition, caseUi(lang), { profile, subject, remaining, spent })
            count++
          }
        }
  }
  return count
}
