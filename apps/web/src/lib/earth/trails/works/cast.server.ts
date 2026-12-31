import type { Beat, Story } from './resolve.server'
type Name = [string, string]
export function follow(
  story: Story,
  { character, name, beats }: { character: string; name: Name; beats: Beat[] },
): Story {
  return {
    work: story.work,
    character,
    beats,
    title: [name[0] + ' · ' + story.title[0], name[1] + ' · ' + story.title[1]],
  }
}
