const enquiry = document.querySelector('#enquiry')
if (enquiry) {
  const key = 'arte.contactDraft'
  const status = document.querySelector('#draft-status')
  const forget = document.querySelector('#forget-contact')
  try {
    const draft = JSON.parse(localStorage.getItem(key))
    if (draft) {
      for (const field of ['sender', 'message']) {
        enquiry.elements[field].value = draft[field] || ''
      }
      status.textContent = 'Saved draft restored.'
      forget.hidden = false
    }
  } catch { status.textContent = 'Could not load a saved draft.' }

  enquiry.oninput = () => { status.textContent = 'Unsaved changes.' }
  document.querySelector('#save-contact').onclick = () => {
    const draft = Object.fromEntries(new FormData(enquiry))
    if (!Object.values(draft).some(value => value.trim())) {
      status.textContent = 'Enter something to save first.'
      return
    }
    try {
      localStorage.setItem(key, JSON.stringify(draft))
      status.textContent = 'Draft saved on this device.'
      forget.hidden = false
    } catch { status.textContent = 'Could not save in this browser.' }
  }
  forget.onclick = () => {
    try {
      localStorage.removeItem(key)
      forget.hidden = true
      status.textContent = 'Saved copy deleted. Your form is unchanged.'
    } catch { status.textContent = 'Could not delete the saved copy.' }
  }

  const message = enquiry.elements.message
  function validateMessage() {
    message.setCustomValidity(!message.value || message.value.trim() ? '' : 'Please enter a message.')
  }
  message.addEventListener('input', validateMessage)
  validateMessage()

  const preview = document.querySelector('#contact-preview')
  const previewControls = document.querySelector('#contact-preview-controls')
  const previewToggle = document.querySelector('#contact-preview-toggle')
  enquiry.querySelector('[type=submit]').disabled = false
  const send = document.querySelector('#send-contact-demo')
  const sendStatus = document.querySelector('#send-contact-status')
  const initialSendStatus = sendStatus.textContent
  send.disabled = false
  send.onclick = () => {
    if (!enquiry.reportValidity()) return
    sendStatus.textContent = 'Demo only. Your message was not sent.'
  }
  enquiry.addEventListener('input', event => {
    if (event.target === previewToggle) return
    status.textContent = 'Unsaved changes.'
    previewToggle.checked = false
    preview.hidden = true
    sendStatus.textContent = initialSendStatus
  })
  previewToggle.onchange = () => {
    if (!previewToggle.checked) {
      preview.hidden = true
      return
    }
    previewToggle.checked = false
    enquiry.requestSubmit()
  }
  enquiry.addEventListener('submit', event => {
    event.preventDefault()
    preview.textContent = enquiry.elements.sender.value.trim() + '\n\n' + message.value.trim()
    previewControls.hidden = false
    previewToggle.checked = true
    preview.hidden = false
  })
}

// Mark past listings using the local date in Nicosia.
const nicosiaDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Nicosia'
}).format(new Date())
document.querySelectorAll('[data-until]').forEach(card => {
  if (card.dataset.until < nicosiaDate) {
    const label = card.querySelector('small')
    label.textContent = label.textContent.replace('Through', 'Ended')
  }
})

const booking = document.querySelector('#booking')
if (booking) {
  const { firstName, surname, age, show, day, slot } = booking.elements
  const result = booking.querySelector('output')
  const savedHeading = document.querySelector('#saved-reservation-heading')
  const savedDetails = document.querySelector('#saved-reservation')
  const cancel = document.querySelector('#cancel')
  const key = 'arte.reservation'
  const localTime = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Nicosia' })
  day.min = localTime().slice(0, 10)
  document.querySelectorAll('.visit section article').forEach(card => {
    const option = new Option(card.querySelector('h3').textContent)
    option.dataset.end = card.dataset.until || ''
    option.disabled = Boolean(option.dataset.end && option.dataset.end < day.min)
    option.dataset.hours = card.dataset.hours || ''
    option.dataset.lastEntry = card.dataset.lastEntry || ''
    show.add(option)
  })

  const hours = document.querySelector('#opening-hours')
  const note = document.querySelector('#hours-note')
  const save = booking.querySelector('[type=submit]')
  // data-hours holds opening time, closing time and optional closed weekday (Sunday = 0).
  function updateTimes() {
    const destination = show.selectedOptions[0]
    day.max = destination.dataset.end || ''
    const now = localTime()
    day.min = now.slice(0, 10)
    hours.textContent = ''
    const previous = slot.value
    slot.replaceChildren(new Option(show.value ? 'Choose a time' : 'Choose an exhibition or museum first', ''))
    slot.disabled = save.disabled = true
    function unavailable(message) {
      slot.options[0].text = 'No times available'
      note.textContent = message
    }
    note.textContent = 'Choose an exhibition or museum to view opening hours and times.'
    if (!show.value) return
    if (!destination.dataset.hours) {
      return unavailable('Visiting hours are unconfirmed. Contact the venue before planning your visit.')
    }
    const [start, end, closed] = destination.dataset.hours.split(' ')
    hours.textContent = 'Open ' + start + '–' + end + ' (Cyprus time)' +
      (closed === '0' ? ' · Closed Sundays.' : closed === '1' ? ' · Closed Mondays.' : '.')
    const last = destination.dataset.lastEntry
    if (last) hours.textContent += ' Last entry ' + last + '.'
    note.textContent = 'Choose an arrival time in 15-minute intervals. Check holiday hours with the venue.'
    if (day.value && !day.validity.valid) return unavailable('Select a date within the exhibition period.')
    if (day.valueAsDate?.getUTCDay() === Number(closed)) {
      return unavailable('Closed on this weekday. Please choose another date.')
    }
    const [hour, minute] = start.split(':').map(Number)
    for (let m = hour * 60 + minute; m < 1440; m += 15) {
      const time = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
      if (time >= end || (last && time > last)) break
      if (!day.value || day.value + ' ' + time > now) slot.add(new Option(time, time, false, previous === time))
    }
    if (slot.length === 1) return unavailable('No times left today. Choose a later date.')
    slot.disabled = false
    save.disabled = !day.value
  }
  show.onchange = day.oninput = updateTimes
  updateTimes()
  function display(plan) {
    // Older versions saved the reservation summary as plain text.
    savedDetails.textContent = plan && typeof plan === 'object'
      ? plan.show + ' · ' + plan.day + ' at ' + plan.slot + ' (Cyprus time) · ' +
        plan.firstName + ' ' + plan.surname + (plan.guests > 1 ? ' · Visitors: ' + plan.guests : '')
      : plan || 'No saved reservation yet.'
    cancel.disabled = !plan
  }
  try {
    const saved = localStorage.getItem(key)
    display(saved?.startsWith('{') ? JSON.parse(saved) : saved)
  } catch {
    savedDetails.textContent = 'Saved reservations are unavailable in this browser.'
  }
  booking.onsubmit = event => {
    event.preventDefault()
    updateTimes()
    if (slot.disabled || !slot.value) {
      result.textContent = 'Choose an available visit date and time.'
      if (!slot.disabled) slot.focus()
      return
    }
    if (!booking.reportValidity()) {
      return
    }
    const plan = {
      firstName: firstName.value.trim(),
      surname: surname.value.trim(),
      age: age.valueAsNumber,
      show: show.value,
      day: day.value,
      slot: slot.value
    }
    try {
      localStorage.setItem(key, JSON.stringify(plan))
      result.textContent = 'Demo reservation saved.'
      display(plan)
      savedHeading.focus()
    } catch {
      result.textContent = 'Unable to save in this browser.'
    }
  }
  cancel.onclick = () => {
    try {
      localStorage.removeItem(key)
      display('')
      result.textContent = ''
      savedDetails.textContent = 'Reservation cancelled. No saved reservation.'
      savedHeading.focus()
    } catch {
      savedDetails.textContent = 'Unable to cancel the reservation. It is still saved in this browser.'
    }
  }
}
