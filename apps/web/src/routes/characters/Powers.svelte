<script lang="ts">
  import { t, link } from '$lib/i18n'
  import CharacterAnswers from './CharacterAnswers.svelte'
  import {
    activeHatsu,
    activateHatsu,
    deactivateHatsu,
    forcedZetsuUntil,
  } from '$lib/nen/hatsuState'
  import { hatsuById } from '$lib/nen/hatsuRegistry'
  import { nenName, type Profile } from './directory'
  import { useDirectory } from './directoryState.svelte'
  import Icon from './Icon.svelte'
  let { p, answers }: { p: Profile['character']; answers: Profile['answers'] } = $props()
  const s = useDirectory()
  const nen = $derived(p.nen)
  const selected = $derived(p.abilities.find((a) => a.id === $activeHatsu?.id))
</script>

<div id="nen">
  {#if !s.wide}
    <div class="note">
      <Icon name="shield" />{s.fr
        ? 'Les pouvoirs non datés restent masqués à ce chapitre.'
        : 'Undated abilities remain hidden at this chapter.'}
    </div>
    <button type="button" class="bw-textbtn" onclick={() => s.openLimit()}
      >{s.fr ? 'Modifier la limite de lecture' : 'Change reading limit'}<Icon
        name="arrow"
      /></button
    >
    <CharacterAnswers
      answers={answers.filter((a) => a.ability)}
      limit={s.limit}
      profile
      embedded
      prefix="power-"
    />
  {:else}
    <div class="bw-tagbar">
      <span class="bw-nentype"
        ><Icon name="nen" />{nen?.typeLabel || nenName(nen?.type, s.lang)}</span
      >
      {#each nen?.secondaryTypeLabels ?? [] as type, idx (idx)}<span class="chip">{type}</span
        >{/each}
    </div>
    {#if nen?.overview || p.abilitiesAndPowers}<p class="copy">
        {nen?.overview || p.abilitiesAndPowers}
      </p>{/if}
    {#if nen?.combatProficiency || nen?.techniques?.length}
      <details class="bw-more">
        <summary
          ><Icon name="award" /><span
            >{s.fr ? 'Maîtrise et techniques' : 'Proficiency and techniques'}</span
          ><Icon name="down" /></summary
        >
        <div class="bw-inside">
          {#if nen.combatProficiency}<p class="copy">{nen.combatProficiency}</p>{/if}
          <div class="bw-chips">
            {#each nen.techniques ?? [] as technique, idx (idx)}<span class="chip">{technique}</span
              >{/each}
          </div>
        </div>
      </details>
    {/if}
    {#if p.abilities.length}
      <div class="bw-subhead"><h3>{s.fr ? 'Pouvoirs' : 'Powers'} · {p.abilities.length}</h3></div>
      {#each p.abilities as ability, i (ability.id)}
        {@const hatsu = hatsuById(ability.id)}
        {@const active = selected?.id === ability.id}
        <details
          class="bw-more"
          class:active
          id={'ability-' + ability.id}
          open={selected ? active : i === 0}
        >
          <summary
            ><Icon name="burst" /><span>{ability.name || ability.id}</span>{#if active}<small
                >{s.fr ? 'Actif' : 'Active'}</small
              >{/if}<Icon name="down" /></summary
          >
          <div class="bw-inside">
            <div class="bw-markdata">
              {[ability.category, ...(ability.secondaryCategories ?? [])]
                .map((type) => nenName(type, s.lang))
                .join(' · ')}
            </div>
            {#if ability.alternateNames?.length}<p class="hint">
                {ability.alternateNames.join(' / ')}
              </p>{/if}
            <p class="copy">{ability.description}</p>
            <div class="bw-actions">
              {#if hatsu}
                <button
                  class="bw-textbtn ability-description"
                  data-hatsu-pass
                  type="button"
                  disabled={!!$forcedZetsuUntil}
                  aria-label={active
                    ? s.fr
                      ? 'Désactiver'
                      : 'Deactivate'
                    : $t.abilities.activateAria(ability.name || ability.id)}
                  aria-pressed={active}
                  onclick={() => (active ? deactivateHatsu() : activateHatsu(hatsu))}
                >
                  <Icon name={active ? 'x' : 'burst'} />{active
                    ? s.fr
                      ? 'Désactiver'
                      : 'Deactivate'
                    : s.fr
                      ? 'Activer le Hatsu'
                      : 'Activate Hatsu'}
                </button>
              {/if}
              <a href={$link('/abilities/' + ability.id + s.suffix)}
                >{s.fr ? 'Fiche du pouvoir' : 'Ability page'}<Icon name="upRight" /></a
              >
            </div>
          </div>
        </details>
      {/each}
    {:else if !nen && !p.abilitiesAndPowers}
      <p class="hint">
        {s.fr
          ? 'Aucune capacité documentée dans ce dossier.'
          : 'No ability documented in this file.'}
      </p>
    {/if}
  {/if}
</div>
