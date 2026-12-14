<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { absoluteUrl } from '$lib/seo/config'
  import type { PageData, ActionData } from './$types'
  import '../../community.css'
  let { data, form }: { data: PageData; form: ActionData } = $props()
  const fr = $derived($locale === 'fr')
  const profile = $derived(data.profile)
  const state = $derived(data.state)
  const title = $derived(
    profile.author + ' · ' + (fr ? 'Théories du Black Whale' : 'Black Whale theories'),
  )
</script>

<Seo
  type="profile"
  {title}
  description={title + ' — ' + profile.platform + ' · ' + profile.items[0].title[$locale]}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: absoluteUrl($link('/theories/creators/' + profile.slug)),
    mainEntity: { '@type': 'Person', name: profile.author },
    citation: profile.items.map((item) => item.source.url),
  }}
/>
<section class="community">
  <a href={$link('/theories/community?chapter=' + data.chapter)}
    >← {fr ? 'Créateurs et abonnements' : 'Creators and subscriptions'}</a
  >
  <h1>{profile.author}</h1>
  <small>{profile.platform} · Ch. {data.chapter}</small>
  <p>
    {fr
      ? 'Profil éditorial des publications recensées, y compris les reprises. Les sources externes peuvent contenir des spoilers.'
      : 'Editorial profile of listed publications, including reposts. External sources may contain spoilers.'}
  </p>
  <p>
    {profile.items.length}
    {fr ? 'fiche(s)' : 'entries'} · {profile.confirmed}
    {fr ? 'confirmées' : 'confirmed'} · {profile.refuted}
    {fr ? 'réfutées' : 'refuted'}
  </p>
  {#if state}
    <form method="POST">
      <button name="op" value={state.following ? 'unsubscribe' : 'subscribe'}
        >{state.following
          ? fr
            ? 'Ne plus suivre ce profil'
            : 'Unfollow creator'
          : fr
            ? 'Suivre ce profil'
            : 'Follow creator'}</button
      >
    </form>
    <p>
      {fr
        ? 'Vos choix sont liés à ce navigateur par un cookie. Un vote par version et par navigateur, indépendant du score du moteur.'
        : 'Your choices are linked to this browser by a cookie. One vote per version and browser, independent of the engine score.'}
    </p>
  {:else}
    <p role="alert">
      {fr ? 'Interactions momentanément indisponibles.' : 'Interactions temporarily unavailable.'}
    </p>
  {/if}
  {#if form && 'busy' in form}<p role="alert">
      {fr
        ? 'Trop de demandes. Réessayez dans une minute.'
        : 'Too many requests. Try again in a minute.'}
    </p>{/if}
  {#each profile.items as item, i}
    {@const info = state?.items[i]}
    <article id={item.id}>
      <small
        >{item.source.published} · V{item.version}
        {info?.verified
          ? fr
            ? ' · Compte source vérifié'
            : ' · Source account verified'
          : ''}</small
      >
      <h2>
        <a href={$link('/theories?chapter=' + data.chapter + '&q=' + item.id + '#' + item.id)}
          >{item.title[$locale]}</a
        >
      </h2>
      <p>{item.summary[$locale]}</p>
      <a href={item.source.url} rel="noreferrer"
        >{item.source.originalTitle ?? (fr ? 'Source originale' : 'Original source')} ↗</a
      >
      {#if item.source.credit}<small>{item.source.credit[$locale]}</small>{/if}
      {#if info}
        <form method="POST" action={'#' + item.id}>
          <input type="hidden" name="edition" value={item.edition} />
          <button name="op" value={info.following ? 'unfollow' : 'follow'}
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
            <button name="op" value="yes" aria-pressed={info.vote === true}
              >{fr ? 'Oui' : 'Yes'} · {info.yes}</button
            >
            <button name="op" value="no" aria-pressed={info.vote === false}
              >{fr ? 'Non' : 'No'} · {info.no}</button
            >
            {#if info.vote !== null}<button name="op" value="clear"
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
                <button name="op" value="submit"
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
                <button name="op" value="start">{fr ? 'Obtenir un code' : 'Get a code'}</button>
              {/if}
              {#if info.status}<button name="op" value="cancel"
                  >{fr ? 'Retirer ma demande' : 'Withdraw request'}</button
                >{/if}
            </details>
          {/if}
        </form>
      {/if}
    </article>
  {/each}
</section>
