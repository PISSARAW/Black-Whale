<script lang="ts">
  import CreatorPanel from './CreatorPanel.svelte'
  import ResultShare from '$lib/components/ResultShare.svelte'
  import TheoryLanguages from '$lib/components/TheoryLanguages.svelte'
  import CitableAnswers from '$lib/components/CitableAnswers.svelte'
  import { creatorAnswers, questionSchema } from '$lib/seo/theoryAnswers'
  import { locale, link as localLink } from '$lib/i18n'
  import ShareKit from '$lib/components/ShareKit.svelte'
  import { shareKit } from '$lib/seo/share'
  import Seo from '$lib/components/Seo.svelte'
  import { creatorMetadata } from '$lib/seo/creator'
  import type { PageData, ActionData } from './$types'
  import '../../community.css'
  let { data, form }: { data: PageData; form: ActionData } = $props()
  const fr = $derived($locale === 'fr')
  const profile = $derived(data.profile)
  const state = $derived(data.state)
  const meta = $derived(creatorMetadata(profile, $locale))
  const origins = {
    publication: { fr: 'D’après la publication', en: 'From the publication' },
    channel: { fr: 'Chaîne YouTube', en: 'YouTube channel' },
    declared: { fr: 'Lien indiqué par le créateur', en: 'Shared by the creator' },
    index: { fr: 'Chaîne trouvée dans un annuaire', en: 'Channel listed in a directory' },
  }
  const kit = $derived(
    shareKit(
      {
        kind: 'creator',
        path: '/theories/creators/' + profile.slug,
        author: profile.author,
        platform: profile.platform,
        title: meta.title,
        chapter: data.chapter,
        historical: !!data.suffix,
      },
      $locale,
    ),
  )
  const answers = $derived(creatorAnswers(profile.items, $locale, kit.url))
</script>

<svelte:head>
  <link
    rel="describedby"
    type="application/ld+json"
    href={$localLink('/theories/graph.jsonld' + data.suffix)}
  />
  <link
    rel="alternate"
    type="text/markdown"
    href={$localLink('/theories/creators/' + profile.slug + '/source.md' + data.suffix)}
  />
</svelte:head>

<Seo
  image={kit.card}
  imageAlt={kit.alt}
  title={meta.title}
  description={meta.description}
  jsonLd={{ ...meta.jsonLd, hasPart: questionSchema(answers) }}
  translateJsonLd={false}
/>
<section class="community">
  <a href={$localLink('/theories/community' + data.suffix)}
    >← {fr ? 'Créateurs et abonnements' : 'Creators and subscriptions'}</a
  >
  {#key data}<CreatorPanel {data} />{/key}
  <TheoryLanguages path={'/theories/creators/' + profile.slug} suffix={data.suffix} />

  <small>{profile.topics.map((topic) => topic[$locale]).join(' · ')}</small>
  <p>
    <time datetime={profile.first}>{profile.first}</time>
    {#if profile.last !== profile.first}
      – <time datetime={profile.last}>{profile.last}</time>{/if}
    · {profile.publications}
    {profile.publications === 1 ? 'publication' : 'publications'}
  </p>
  <p>
    {fr
      ? 'Profil éditorial des publications recensées, y compris les reprises. Les sources externes peuvent contenir des spoilers.'
      : 'Editorial profile of listed publications, including reposts. External sources may contain spoilers.'}
  </p>
  {#if profile.accounts.length}
    <ul class="accounts">
      {#each profile.accounts as account (account.url)}
        <li>
          <a href={account.url} rel="noreferrer"
            >{account.network} {account.alias ?? profile.author} ↗</a
          >
          <small>{origins[account.origin][$locale]}</small>
        </li>
      {/each}
    </ul>
  {/if}
  <div id="share">
    {#key kit.shareUrl}<ShareKit
        {kit}
        result={profile.items.length +
          (fr ? ' théories · ' : ' theories · ') +
          profile.confirmed +
          (fr ? ' confirmées · ' : ' confirmed · ') +
          profile.refuted +
          (fr ? ' réfutées' : ' refuted')}
      />{/key}
  </div>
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
  <h2 id="publications">{fr ? 'Historique des publications' : 'Publication history'}</h2>
  {#each profile.items as item, i (item.edition)}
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
  <CitableAnswers {answers} />
</section>

<style>
  #share,
  #publications {
    scroll-margin-top: 6rem;
  }
</style>
