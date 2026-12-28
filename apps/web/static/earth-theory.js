const width = document.querySelector('#width')
const format = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 0 })
function update() {
  for (const output of document.querySelectorAll('output[data-factor]')) {
    output.value = format.format(width.valueAsNumber * Number(output.dataset.factor))
  }
}
width.addEventListener('input', update)
document.querySelector('#reset').addEventListener('click', () => {
  width.value = width.defaultValue
  update()
})
