const portuguese = document.documentElement.lang === 'pt-BR'
const spanish = document.documentElement.lang === 'es'
function revealResource() {
  const target = document.getElementById(location.hash.slice(1))
  if (target instanceof HTMLDetailsElement) {
    target.open = true
    target.scrollIntoView()
  }
}
window.addEventListener('hashchange', revealResource)
revealResource()

const notice = document.querySelector('output')
let timer
function announce(message) {
  clearTimeout(timer)
  notice.textContent = message
  timer = setTimeout(() => {
    notice.textContent = ''
  }, 3500)
}
for (const snippet of document.querySelectorAll('.snippet')) {
  const button = snippet.querySelector('button')
  const field = snippet.querySelector('textarea')
  button.hidden = false
  button.setAttribute(
    'aria-label',
    (portuguese || spanish ? 'Copiar ' : 'نسخ ') + snippet.querySelector('bdi').textContent,
  )
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(field.value)
      announce(portuguese ? 'Link copiado' : spanish ? 'Enlace copiado' : 'تم النسخ')
    } catch {
      field.focus()
      field.select()
      announce(
        portuguese
          ? 'Texto selecionado. Copie manualmente.'
          : spanish
            ? 'Texto seleccionado. Cópialo manualmente.'
            : 'تم تحديد النص. انسخه يدويًا.',
      )
    }
  })
}
