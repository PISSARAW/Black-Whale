<script lang="ts">
  import { locale } from '$lib/i18n'
  import { settings, save, unread } from '$lib/alerts/client'
  import type { Frequency } from '$lib/alerts/model'
  const fr = $derived($locale === 'fr')
  const intervals: Frequency[] = ['live', 'hourly', 'daily']
  let warning = $state(false)
  async function toggle() {
    warning = false
    if ($settings.desktop) {
      save({ ...$settings, desktop: false })
      return
    }
    try {
      if (!('Notification' in window) || (await Notification.requestPermission()) !== 'granted')
        throw Error()
      save({
        ...$settings,
        desktop: true,
        notified: $unread.map((i) => i.token),
        lastNotice: Date.now(),
      })
    } catch {
      warning = true
    }
  }
</script>

<div class="delivery">
  <p>
    {fr
      ? 'Les alertes restent dans ce navigateur. Les notifications ne révèlent ni les titres ni les auteurs.'
      : 'Alerts stay in this browser. Notifications hide titles and authors.'}
  </p>
  <button class="add" aria-pressed={$settings.desktop} onclick={toggle}
    >{$settings.desktop
      ? fr
        ? 'Désactiver les notifications'
        : 'Disable notifications'
      : fr
        ? 'Activer les notifications'
        : 'Enable notifications'}</button
  >
  {#if warning}<p role="status">
      {fr
        ? 'Notifications refusées ou indisponibles. Le journal reste accessible.'
        : 'Notifications blocked or unavailable. The inbox is still available.'}
    </p>{/if}
  <h3>{fr ? 'Fréquence des notifications' : 'Notification schedule'}</h3>
  {#each intervals as value, i (value)}
    <label class="switch"
      ><input
        type="radio"
        name="interval"
        checked={$settings.frequency === value}
        onchange={() => save({ ...$settings, frequency: value })}
      />{(fr
        ? ['À chaque vérification', 'Une fois par heure', 'Résumé quotidien à partir de 9 h']
        : ['At each check', 'Once an hour', 'Daily digest from 9 am'])[i]}</label
    >
  {/each}
  <label class="switch"
    ><input
      type="checkbox"
      checked={$settings.priorityOnly}
      onchange={() => save({ ...$settings, priorityOnly: !$settings.priorityOnly })}
    />{fr ? 'Alertes prioritaires uniquement' : 'Priority alerts only'}</label
  >
  <p>
    {fr
      ? 'Le site vérifie les nouveautés toutes les cinq minutes quand il est visible. Les notifications regroupent les nouveaux résultats non lus à la prochaine vérification prévue, selon ton heure locale.'
      : 'While visible, the site checks for updates every five minutes. New unread matches are grouped at the next scheduled check in local time.'}
  </p>
</div>
