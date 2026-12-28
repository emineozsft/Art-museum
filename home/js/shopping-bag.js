const shoppingBag = (() => {
  const key = 'arte.bag'
  const items = document.querySelector('#bag-items')
  const totalLabel = document.querySelector('#bag-total')
  const bagLink = document.querySelector('#bag-link')
  const status = document.querySelector('#bag-status')

  function read() {
    const snapshot = localStorage.getItem(key)
    const savedBag = JSON.parse(snapshot || '{}') ?? {}
    const bag = new Map()
    let total = 0
    for (const [name, price] of Object.entries(giftPrices)) {
      const quantity = savedBag[name]
      if (!Number.isSafeInteger(quantity) || quantity < 1) continue
      bag.set(name, quantity)
      total += price * quantity
    }
    return { snapshot, bag, total }
  }

  function announce(message, isError = false) {
    status.textContent = message
    status.classList.toggle('visually-hidden', !isError)
  }

  function changeQuantity(name, change, keepFocus = false) {
    try {
      const { bag } = read()
      const quantity = (bag.get(name) || 0) + change
      if (!Number.isSafeInteger(quantity)) return
      if (quantity > 0) bag.set(name, quantity)
      else bag.delete(name)
      localStorage.setItem(key, JSON.stringify(Object.fromEntries(bag)))
      render(read(), keepFocus ? name : undefined, change)
      announce(quantity > 0
        ? name + ' in your shopping bag: ' + quantity
        : name + ' removed from your shopping bag.')
      window.dispatchEvent(new Event('shopping-bag-change'))
    } catch {
      announce('Unable to update your shopping bag in this browser.', true)
    }
  }

  function render({ bag, total }, focusedName, change) {
    if (bagLink) {
      const count = [...bag.values()].reduce((sum, quantity) => sum + quantity, 0)
      bagLink.textContent = 'Shopping bag (' + count + ')'
    }
    if (!items) return

    let focusTarget = document.querySelector('#bag-title')
    items.replaceChildren()
    for (const [name, quantity] of bag) {
      const subtotal = giftPrices[name] * quantity

      const item = document.createElement('li')
      const description = document.createElement('span')
      description.textContent = name + ' × ' + quantity + ' · ' + formatGiftPrice(subtotal)
      item.append(description)
      for (const step of [-1, 1]) {
        const control = document.createElement('button')
        control.type = 'button'
        control.textContent = step === -1 ? '−' : '+'
        control.setAttribute('aria-label', (step === -1 ? 'Remove one ' : 'Add one ') + name)
        control.onclick = () => changeQuantity(name, step, true)
        item.append(control)
        if (focusedName === name && change === step) focusTarget = control
      }
      items.append(item)
    }
    totalLabel.textContent = bag.size ? 'Total · ' + formatGiftPrice(total) : 'Your shopping bag is empty.'
    if (focusedName) focusTarget.focus()
  }

  function refresh() {
    try {
      render(read())
      announce('')
    } catch {
      announce('Your shopping bag is unavailable in this browser.', true)
    }
  }

  window.addEventListener('pageshow', refresh)
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      refresh()
      window.dispatchEvent(new Event('shopping-bag-change'))
    }
  })
  refresh()

  return { changeQuantity, read, refresh }
})()
