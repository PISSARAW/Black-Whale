<script lang="ts">
  import { onMount } from 'svelte'
  import { link } from '$lib/i18n'
  export let portrait: string
  export let fr: boolean
  export let cap: number
  $: kinds = fr
    ? { lesson: 'Cours', task: 'Devoir', reply: 'Discussion', result: 'Correction' }
    : { lesson: 'Lesson', task: 'Assignment', reply: 'Discussion', result: 'Review' }
  type Post = {
    id: string
    kind: keyof typeof kinds
    content: string
    chapter: number
    alias: string
  }
  let group: {
    id: string
    teacher: boolean
    students: { alias: string; diploma: boolean }[]
    invite: string | null
    posts: Post[]
  } | null = null
  let groups: { id: string; alias: string }[] = []
  let invite = '',
    content = '',
    kind = 'reply',
    message = '',
    busy = false
  function failure(status: number) {
    return status === 401
      ? fr
        ? 'Connecte ton Hunter ID.'
        : 'Sign in with Hunter ID.'
      : fr
        ? 'Accès impossible. Vérifie le code et ton chapitre.'
        : 'Cannot open. Check your code and chapter.'
  }
  async function request(action: string, id = group?.id) {
    busy = true
    message = ''
    try {
      const res = await fetch(
        '/nen-academy/dojo',
        action === 'list'
          ? {}
          : {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ action, id, invite, content, kind, cap }),
            },
      )
      if (!res.ok) {
        message = failure(res.status)
        return
      }
      if (action === 'list') groups = await res.json()
      else {
        group = await res.json()
        content = ''
        invite = ''
        kind = 'reply'
        if (action === 'join' || action === 'create') await request('list')
      }
    } catch {
      message = fr ? 'Service indisponible' : 'Service unavailable'
    } finally {
      busy = false
    }
  }
  onMount(() => {
    void request('list')
  })
</script>

<div class="split">
  <section>
    <small>Hunter ID</small>
    <h2>{fr ? 'Dojo privé' : 'Private dojo'}</h2>
    <p>
      {fr
        ? 'Ton alias est visible dans le dojo. Le professeur voit si ton Hunter ID détient le diplôme. Le professeur partage son code en privé. Toute personne qui le possède peut entrer et lire les échanges.'
        : 'Members see your alias. Your teacher can see whether your Hunter ID has earned a diploma. Teachers share their code privately. Anyone with it can join and read the conversation.'}
    </p>
    <a href={$link('/hunter')}>Hunter ID</a>
    <fieldset disabled={busy}>
      {#each groups as g (g.id)}<button on:click={() => request('open', g.id)}
          >{g.alias} · {g.id.slice(0, 6)}</button
        >{/each}
      <label>{fr ? 'Invitation' : 'Invitation'}<input bind:value={invite} maxlength="24" /></label>
      <button disabled={invite.length !== 24} on:click={() => request('join')}
        >{fr ? 'Rejoindre' : 'Join'}</button
      >
      <button on:click={() => request('create')}>{fr ? 'Créer mon dojo' : 'Create dojo'}</button>
    </fieldset>
    <p role="status">{message}</p>
  </section>
  {#if !group}
    {#if portrait}<img class="practice" alt="Biscuit" src={portrait} />{/if}
  {:else}
    <section>
      <small>Dojo · {group.id.slice(0, 6)}</small>
      {#if group.teacher}<p>Code · {group.invite}</p>
        <details>
          <summary
            >{fr ? 'Résultats des élèves' : 'Student results'} · {group.students.length}</summary
          >
          {#each group.students as student, i (i)}<p>
              {student.alias} · {student.diploma
                ? fr
                  ? 'Diplômé'
                  : 'Graduate'
                : fr
                  ? 'En cours'
                  : 'In progress'}
            </p>{/each}
        </details>{/if}
      <label
        >{fr ? 'Publication' : 'Post'}<select bind:value={kind}
          >{#each Object.entries(kinds) as k (k[0])}{#if group.teacher || k[0] === 'reply'}<option
                value={k[0]}>{k[1]}</option
              >{/if}{/each}</select
        ></label
      >
      <label
        >{fr ? 'Visible par le groupe dès le chapitre' : 'Visible to the group from chapter'}
        {cap}<textarea rows="4" maxlength="1400" bind:value={content}></textarea></label
      >
      <button disabled={busy || !content.trim()} on:click={() => request('post')}
        >{fr ? 'Publier' : 'Post'}</button
      >
      <button disabled={busy} on:click={() => request('open')}
        >{fr ? 'Actualiser' : 'Refresh'}</button
      >
      {#each group.posts as p (p.id)}<article>
          <small>{kinds[p.kind]} · {p.alias} · {p.chapter}</small>
          <p>{p.content}</p>
        </article>{/each}
    </section>
  {/if}
</div>

<style>
  .practice {
    width: 100%;
    max-height: 62svh;
    object-fit: contain;
    object-position: 50% 20%;
    mask-image: linear-gradient(black 66%, transparent);
  }
  @media (max-width: 850px) {
    .practice {
      grid-row: 1;
      height: 24svh;
    }
    .split {
      gap: 0;
    }
  }
</style>
