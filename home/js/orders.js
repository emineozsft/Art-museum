function readOrders() {
  return JSON.parse(localStorage.getItem('arte.orders') || '[]')
}
function renderOrders() {
  const panel = document.querySelector('#orders')
  const status = document.querySelector('#order-status')
  panel.replaceChildren()
  const records = readOrders()
  const legacy = localStorage.getItem('arte.pickup')
  if (legacy) records.push({text: legacy})
  if (!records.length) panel.textContent = 'No saved orders.'
  for (const record of records) {
    const row = document.createElement('div')
    const label = document.createElement('span')
    label.textContent = record.text
    const cancel = document.createElement('button')
    cancel.className = 'btn'
    cancel.textContent = record.id ? 'Cancel order' : 'Remove pickup list'
    cancel.onclick = () => {
      if (!confirm('Remove this saved order from this device?')) return
      if (record.id) {
        localStorage.setItem('arte.orders', JSON.stringify(readOrders().filter(item => item.id !== record.id)))
      } else localStorage.removeItem('arte.pickup')
      renderOrders()
      status.textContent = 'Saved order cancelled.'
      const feedback = document.querySelector('#feedback')
      if (feedback) feedback.textContent = ''
    }
    row.append(label, cancel)
    panel.append(row)
  }
}
try { renderOrders() } catch {
  document.querySelector('#order-status').textContent = 'Browser storage unavailable.'
}
