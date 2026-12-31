// Only the two public links in #satrobix-forms are configuration. No remote requests here.
function satrobixFormLinks(config, selected) {
  function responder(value) {
    if (!value || typeof value !== 'string') return null
    try {
      const url = new URL(value.trim())
      if (url.origin !== 'https://docs.google.com' || url.username || url.password) return null
      const path = url.pathname.match(/^\/forms\/(?:u\/\d+\/)?(d\/(?:e\/)?[\w-]+\/viewform)\/?$/)
      if (!path) return null
      return {base: url.origin + '/forms/' + path[1], params: url.searchParams}
    } catch { return null }
  }

  const form = responder(config?.responder)
  if (!form) return null
  const example = responder(config?.internship)
  const publicURL = new URL(form.base)
  if (example && example.base === form.base) {
    const answers = [...example.params].filter(([key]) => key.startsWith('entry.'))
    if (answers.length === 1 && /^entry\.\d+$/.test(answers[0][0]) &&
        answers[0][1] === 'Internship' && selected) {
      publicURL.searchParams.set('usp', 'pp_url')
      publicURL.searchParams.set(answers[0][0], selected)
    }
  }
  const embed = new URL(publicURL)
  embed.searchParams.set('embedded', 'true')
  return {direct: publicURL.href, embed: embed.href}
}

function bindSatrobixEnquiries() {
  const get = id => document.getElementById(id)
  const dialog = get('enquiry'), email = get('contactForm'), topic = get('topic')
  const panel = get('googlePanel'), actions = get('formActions'), external = get('externalForm')
  const swap = get('emailSwitch'), close = get('closeModal'), status = get('copied')
  const allowed = new Set(Array.from(topic.options, opt => opt.value))
  const training = new Set(['Course','Internship','Lab collaboration','Mobile Applications','Institutional partnership'])
  let config, trigger, label, links
  try { config = JSON.parse(get('satrobix-forms').textContent) }
  catch { config = null }

  function mail() {
    return training.has(topic.value) ? 'Vikramaerospace003@gmail.com' : 'v.gurunathanoff1051@gmail.com'
  }
  function updateRecipient() {
    const recipient = document.createElement('a')
    recipient.href = 'mailto:' + mail()
    recipient.textContent = mail()
    get('emailNote').replaceChildren('Copy your enquiry, then paste it into an email to ', recipient, '.')
    get('message').placeholder = topic.value === 'Internship' ? 'Field of study, skills and preferred dates'
      : topic.value === 'Course' ? 'Course interest and preferred schedule' : 'What would you like to build or discuss?'
    status.replaceChildren()
  }
  function setView(showGoogle) {
    email.hidden = showGoogle
    panel.hidden = !showGoogle
    actions.hidden = !links
    swap.textContent = showGoogle ? 'Email instead' : 'Back to form'
    get('dialogTitle').textContent = showGoogle ? label : 'Get in touch.'
    dialog.classList.toggle('with-google', !!links)
    dialog.classList.toggle('show-google', showGoogle)
    if (showGoogle && !panel.firstElementChild) {
      const frame = document.createElement('iframe')
      frame.title = 'SATROBIX enquiry form — ' + label
      frame.referrerPolicy = 'no-referrer'
      frame.src = links.embed
      panel.replaceChildren(frame)
    }
  }
  for (const button of document.querySelectorAll('[data-topic]')) {
    button.addEventListener('click', () => {
      trigger = button
      label = allowed.has(button.dataset.topic) ? button.dataset.topic : 'Project consultation'
      topic.value = label
      updateRecipient()
      links = satrobixFormLinks(config, label)
      if (links) external.href = links.direct
      panel.replaceChildren()
      dialog.showModal()
      setView(Boolean(links))
      dialog.scrollTop = email.scrollTop = 0
      close.focus({preventScroll:true})
    })
  }
  topic.onchange = updateRecipient
  swap.onclick = () => {
    setView(panel.hidden)
    if (panel.hidden) topic.focus()
    else swap.focus()
  }
  close.onclick = () => dialog.close()
  // Avoid discarding a partially completed enquiry on an accidental backdrop tap.
  // Native dialog Escape and Close share the same cleanup. Preserve drafts on view switch.
  dialog.addEventListener('close', () => {
    if (dialog.open) return
    panel.replaceChildren()
    external.removeAttribute('href')
    links = null
    setView(false)
    status.replaceChildren()
    trigger?.focus({preventScroll:true})
  })

  // The visitor's text goes only to their clipboard, never into a URL or a Google query.
  async function compose(openMail) {
    if (!email.reportValidity()) return
    const data = new FormData(email)
    const content = [data.get('msg'), '', data.get('name'), data.get('email'), data.get('org')].join('\n').trim()
    const recipient = mail(), subject = 'SATROBIX / ' + topic.value
    const text = openMail ? content : ['To: ' + recipient, 'Subject: ' + subject, '', content].join('\n')
    const destination = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject)
    try {
      await navigator.clipboard.writeText(text)
      if (!dialog.open || email.hidden) return
      status.textContent = 'Copied. Paste the enquiry into your email app and send it there.'
      if (openMail) window.location.href = destination
    } catch {
      if (!dialog.open || email.hidden) return
      const raw = document.createElement('textarea')
      raw.value = text
      raw.readOnly = true
      raw.setAttribute('aria-label','Enquiry to copy')
      const link = document.createElement('a')
      link.href = destination
      link.textContent = 'Open email app'
      status.replaceChildren('Select and copy your enquiry, then paste it in your email app.', raw, link)
      raw.focus()
      raw.select()
    }
    status.scrollIntoView({block:'nearest'})
  }
  get('copyMessage').onclick = () => compose(false)
  email.onsubmit = event => {
    event.preventDefault()
    compose(true)
  }
}
if (typeof document !== 'undefined') bindSatrobixEnquiries()
