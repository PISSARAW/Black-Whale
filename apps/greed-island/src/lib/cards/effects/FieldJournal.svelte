<script lang="ts">
  import QuestJournal from '../quests/QuestJournal.svelte'
  import { wardrobeEdition } from '../../expeditionWardrobe'
  import { changeBalance, type Book } from '../book'
  import { waitInField } from './play'
  import { day, gameTime, hour, resource, stockNames } from './state'

  let {
    book,
    now,
    report,
    locate,
  }: {
    book: Book
    now: number
    report: (message: string) => void
    locate: (site: string) => void
  } = $props()
  let field = $derived(book.field)
  let clock = $derived(gameTime(field, now))
  let nearest = $derived(field.jobs.toSorted((a, b) => a.due - b.due)[0])
  let stocks = $derived(Object.entries(field.stock).filter(([, amount]) => amount > 0))
  let notes = $derived(
    Object.entries(field.fields).filter(
      ([key]) =>
        !/^(?:pile|quotidien|dépot|terre|grotte-retour|errance-|chrono|réparation|liaison|repair|armure|récipient|brouette|marque-page|mefaits|carte-scene)/.test(
          key,
        ),
    ),
  )
  const dates = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'UTC',
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  function wait(duration: number) {
    report(waitInField(book, duration))
  }

  function withdraw(wallet: string) {
    if (book.outside || !(field.stock[wallet] >= 10_000)) return
    if (!changeBalance(book, 10_000)) return report('Libère une poche pour recevoir le billet.')
    resource(field, wallet, -10_000)
    report('10 000 J débités de la fortune et rangés dans les poches libres.')
  }
</script>

<div class="field-journal">
  <header>
    <h3>Carnet de terrain</h3>
    <p>Temps de l’île · <time>{dates.format(clock)}</time></p>
    <p>Tenues du jour · {wardrobeEdition(field, now) === 1 ? 'OAV de 1999' : 'Anime de 2011'}</p>
    {#if !book.outside}
      <button onclick={() => wait(hour)}>Attendre 1 h</button>
      <button onclick={() => wait(day)}>Attendre 1 jour</button>
      {#if nearest}<button onclick={() => wait(nearest.due - clock)}
          >Attendre la prochaine échéance</button
        >{/if}
    {/if}
  </header>
  {#if !book.outside}<QuestJournal {book} {locate} />{/if}
  {#if field.jobs.length || Object.keys(field.conditions).length}
    <section>
      <h4>Activités et effets en cours</h4>
      <ul>
        {#each field.jobs as job (job.key)}<li>
            {job.label} <time>{dates.format(job.due)}</time>
          </li>{/each}
        {#each Object.entries(field.conditions) as [key, condition] (key)}
          <li>
            {condition.name} · {condition.value}{#if condition.until}
              <time>{dates.format(condition.until)}</time>{/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}
  {#if stocks.length}
    <section>
      <h4>Ressources</h4>
      <dl>
        {#each stocks as [key, amount] (key)}
          <dt>{stockNames[key] ?? key}</dt>
          <dd>
            {amount.toLocaleString('fr-FR')}
            {#if key.startsWith('fortune ') && !book.outside && amount >= 10_000}
              <button onclick={() => withdraw(key)}>Retirer 10 000 J</button>
            {/if}
          </dd>
        {/each}
      </dl>
    </section>
  {/if}
  <section>
    <h4>Profil et découvertes</h4>
    <dl>
      {#each notes as [key, value] (key)}<dt>{key.replaceAll(':', ' · ')}</dt>
        <dd>{value}</dd>{/each}
    </dl>
  </section>
  {#if field.props.length}
    <section>
      <h4>Objets déployés et compagnons</h4>
      <ul>
        {#each field.props.filter(({ quest }) => !quest) as prop (prop.key)}<li>
            Ex. {prop.key} · {prop.name}
          </li>{/each}
      </ul>
    </section>
  {/if}
  {#if field.moments.length}
    <section>
      <h4>Derniers événements</h4>
      <ul>
        {#each field.moments.slice(-10).reverse() as entry, index (index)}<li>
            {entry.label}
          </li>{/each}
      </ul>
    </section>
  {/if}
</div>

<style>
  .field-journal {
    padding: 1rem 1.3rem;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 1rem;
    overflow-wrap: anywhere;
  }
  header {
    grid-column: 1 / -1;
  }
  h3,
  h4 {
    margin: 0 0 0.4rem;
  }
  dl {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 0.25rem 0.45rem;
    margin: 0;
  }
  dd {
    margin: 0;
  }
  dt {
    font-weight: 600;
  }
  ul {
    margin: 0;
    padding-left: 1.1rem;
  }
  time {
    color: #435b4c;
    font-size: 0.83rem;
  }
</style>
