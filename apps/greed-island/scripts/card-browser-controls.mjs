export function pressControl(locator) {
  return locator.evaluate((element) => {
    if (!(element instanceof HTMLElement) || !element.getClientRects().length)
      throw new Error('Contrôle absent du décor')
    if (element instanceof HTMLButtonElement && element.disabled)
      throw new Error(`Action indisponible · ${element.textContent}`)
    element.click()
  })
}
