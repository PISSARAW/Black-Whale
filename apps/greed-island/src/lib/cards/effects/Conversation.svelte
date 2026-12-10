<script lang="ts">
  import type { Book } from '../book'
  import { availableParticipant, participants } from '../locations'
  import { moment, gameTime } from './state'

  let { book, rival, report }: { book: Book; rival: string; report: (message: string) => void } =
    $props()
  let message = $state('')
  let person = $derived(participants.find(({ id }) => id === rival))

  function describeReply(text: string, name: string) {
    const { field } = book
    const voices = [field.conditions.voix?.value, field.conditions.langue?.value].filter(Boolean)
    const friendly = Boolean(
      field.fields[`amitie:${rival}`] ||
      field.conditions[`attachement:${rival}`] ||
      field.fields.alliance === name,
    )
    const answer = friendly
      ? 'Je t’écoute. Tu peux compter sur moi pour le prochain échange.'
      : 'Retrouve-moi dans ma ville si tu veux négocier.'
    const modulation = voices.length ? ` (${voices.join(' · ')})` : ''
    return `${name} entend « ${text} »${modulation}. ${answer}`
  }

  function send() {
    const text = message.trim()
    const active = book.contact && book.contact.until > Date.now()
    if (!text || !person || !active) return
    if (!availableParticipant(book, rival, Date.now()))
      return report('La personne reste hors de portée de la conversation.')
    const heard = describeReply(text, person.name)
    moment(
      book.field,
      { date: gameTime(book.field, Date.now()), city: person.city, label: heard },
      book.equipped.includes('090'),
    )
    message = ''
    report(heard)
  }
</script>

<form
  class="conversation"
  onsubmit={(event) => {
    event.preventDefault()
    send()
  }}
>
  <label
    >Parler à {person?.name}
    <input bind:value={message} maxlength="160" />
  </label>
  <button type="submit" disabled={!message.trim()}>Parler</button>
</form>

<style>
  .conversation {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 0.4rem;
    margin-top: 0.4rem;
  }
</style>
