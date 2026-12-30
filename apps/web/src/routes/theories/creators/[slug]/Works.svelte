<script lang="ts">
  import { enhance } from '$app/forms'
  import { locale, link as localLink } from '$lib/i18n'
  import Favorite from '../../Favorite.svelte'
  import ResultShare from '$lib/components/ResultShare.svelte'
  import type { PageData } from './$types'
  import Icon from '../../../community/Icon.svelte'
  import type { Work } from '../../gallery/catalog'
  let { data, project }: { data: PageData; project?: (work: Work) => void } = $props()
  const profile = $derived(data.profile)
  const state = $derived(data.state)
  const fr = $derived($locale === 'fr')
</script>

<div id="publications">
  <div class="section-title">
    <span class="upper">{fr ? 'Historique des publications' : 'Publication history'}</span><small
      >{profile.publications}</small
    >
  </div>
  {#each profile.items as item, i (item.edition)}
    {@const info = state?.items[i]}
    <article class="entry" id={item.id}>
      <small
        >{item.source.published} · V{item.version}
        {info?.verified
          ? fr
            ? ' · Compte source vérifié'
            : ' · Source account verified'
          : ''}</small
      >
      <h2>
        <a href={$localLink(item.path + data.suffix)}>{item.title[$locale]}</a>
      </h2>
      <small
        >{fr ? 'Dernière évolution' : 'Last update'} · Ch. {item.changed}
        {#if item.score !== null}
          · {item.score}/100{/if}
        {#if item.delta}
          ({item.delta > 0 ? '+' : ''}{item.delta}){/if}</small
      >
      <p>{item.summary[$locale]}</p>
      <div class="links">
        <a class="command primary" href={$localLink(item.path + data.suffix)}
          >{fr ? 'Lire la théorie' : 'Read theory'} →</a
        >
        {#if project}
          <button
            class="command"
            aria-label={(fr ? 'Projeter dans la galerie · ' : 'Project in gallery · ') +
              item.title[$locale]}
            title={fr ? 'Projeter dans la galerie' : 'Project in gallery'}
            onclick={() => project?.(item)}><Icon name="cinema" size={16} /></button
          >
        {/if}
        <Favorite id={item.id} title={item.title[$locale]} />
      </div>
      <details class="evidence">
        <summary>{fr ? 'Sources et arguments' : 'Sources and arguments'}</summary>
        <a href={$localLink('/theories/arena?chapter=' + data.chapter + '&a=' + item.id + '#graph')}
          >{fr ? 'Théories liées' : 'Related theories'} →</a
        >
        {#key data.chapter}<ResultShare
            path={$localLink(item.path + '?chapter=' + data.chapter)}
            label={fr ? 'Partager cette théorie' : 'Share this theory'}
            summary={item.title[$locale] + ' · ' + profile.author + ' · Ch. ' + data.chapter}
          />{/key}
        <small>{fr ? 'Pour évaluer cette piste' : 'Testing this theory'}</small>
        <p>{item.focus[$locale]}</p>
        <a href={item.source.url} rel="noreferrer"
          >{item.source.originalTitle ?? (fr ? 'Source originale' : 'Original source')} ↗</a
        >
        {#if item.source.credit}<small>{item.source.credit[$locale]}</small>{/if}
        <small
          ><a
            href={'https://github.com/PISSARAW/Black-Whale/issues/new?title=' +
              encodeURIComponent('Theory ' + item.id + ' / V' + item.version) +
              '&body=' +
              encodeURIComponent(
                item.source.url +
                  '\n\n' +
                  (fr ? 'Correction proposée' : 'Suggested correction') +
                  '\n',
              )}
            rel="noreferrer"
            >{fr ? 'Proposer une correction sur GitHub' : 'Suggest a correction on GitHub'} ↗</a
          ></small
        >
      </details>
      {#if info}
        <form method="POST" use:enhance>
          <input type="hidden" name="edition" value={item.edition} />
          <button
            class="command"
            aria-pressed={info.following}
            name="op"
            value={info.following ? 'unfollow' : 'follow'}
            >{info.following
              ? fr
                ? 'Ne plus suivre'
                : 'Unfollow'
              : fr
                ? 'Suivre la théorie'
                : 'Follow theory'}</button
          >
          <fieldset>
            <legend
              >{fr
                ? 'Cette théorie vous convainc-elle ?'
                : 'Do you find this theory convincing?'}</legend
            >
            <button class="command" name="op" value="yes" aria-pressed={info.vote === true}
              >{fr ? 'Oui' : 'Yes'} · {info.yes}</button
            >
            <button class="command" name="op" value="no" aria-pressed={info.vote === false}
              >{fr ? 'Non' : 'No'} · {info.no}</button
            >
            {#if info.vote !== null}<button class="command" name="op" value="clear"
                >{fr ? 'Retirer mon vote' : 'Remove vote'}</button
              >{/if}
          </fieldset>
          {#if !info.verified}
            <details open={!!info.status}>
              <summary>{fr ? 'Revendiquer cette fiche' : 'Claim this entry'}</summary>
              {#if info.challenge}
                <p>
                  {fr
                    ? 'Publiez ce code depuis le compte source, dans le profil ou la publication. Laissez-le visible jusqu’à la vérification.'
                    : 'Post this code on the source account’s profile or original post. Keep it visible until review.'}
                </p>
                <code>{info.challenge}</code>
                <button class="command" name="op" value="submit"
                  >{fr ? 'Demander la vérification' : 'Request review'}</button
                >
              {:else if info.status}
                <p>
                  {info.status === 'pending'
                    ? fr
                      ? 'Vérification en cours'
                      : 'Under review'
                    : fr
                      ? 'Demande refusée ou révoquée'
                      : 'Rejected or revoked'}
                </p>
              {:else}
                <p>
                  {fr
                    ? 'Vous devrez publier un code depuis le compte source. La rédaction examinera la preuve.'
                    : 'You will need to post a code from the source account for editorial review.'}
                </p>
                <button class="command" name="op" value="start"
                  >{fr ? 'Obtenir un code' : 'Get a code'}</button
                >
              {/if}
              {#if info.status}<button class="command" name="op" value="cancel"
                  >{fr ? 'Retirer ma demande' : 'Withdraw request'}</button
                >{/if}
            </details>
          {/if}
        </form>
      {/if}
    </article>
  {/each}
</div>

<style>
  .entry {
    border-bottom: 1px solid var(--edge);
    padding: 10px 0 23px;
  }
  .entry + .entry {
    padding-top: 23px;
  }
  .entry h2 a {
    color: inherit;
    text-decoration: none;
  }
  .entry small {
    display: block;
    margin: 4px 0;
  }
  .entry .links {
    margin: 15px 0;
  }
  .entry details {
    margin: 12px 0;
    font-size: 13px;
  }
  .entry summary {
    font-weight: 550;
    padding: 4px 0;
  }
  .evidence {
    border-block: 1px solid var(--edge);
    padding: 6px 0;
  }
  .evidence[open] summary {
    margin-bottom: 10px;
  }
  .entry fieldset {
    border: 0;
    min-width: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
    margin: 15px 0;
  }
  .entry legend {
    margin-bottom: 8px;
    font-size: 13px;
    font-weight: 550;
  }
  .entry code {
    display: block;
    padding: 9px;
    border-radius: 8px;
    background: #efe8d8;
    margin: 10px 0;
  }
</style>
