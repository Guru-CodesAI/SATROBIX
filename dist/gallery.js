(() => {
  const get = selector => document.querySelector(selector)
  const filters = [...document.querySelectorAll('.filters button')]
  const entries = [...document.querySelectorAll('.entry')]
  const records = get('.records')
  const modal = get('#viewer')
  const image = get('#fullphoto')
  const previous = get('#previous')
  const next = get('#next')
  let current = 0
  let photos = []
  function selectedEntries() {
    return entries.filter(card => !card.hidden)
  }

  for (const button of filters) {
    button.addEventListener('click', () => {
      const label = button.textContent.trim()
      filters.forEach(item => item.setAttribute('aria-pressed',String(item === button)))
      entries.forEach(card => card.hidden = label !== 'All' && label !== card.dataset.category)
      const count = selectedEntries().length
      records.classList.toggle('filtered',label !== 'All')
      records.classList.toggle('solo',count === 1)
      get('#total').textContent = String(count).padStart(2,'0') + (count === 1 ? ' entry' : ' entries')
    })
  }

  function display(index) {
    current = (index + photos.length) % photos.length
    const photo = photos[current]
    const title = photo.closest('.entry').querySelector('h3').textContent
    get('#viewerTitle').textContent = title
    image.style.visibility = "hidden"
    image.onload = () => {image.style.visibility = "visible"}
    image.onerror = () => {image.style.visibility = "visible"}
    image.alt = photo.alt
    image.src = photo.src
    get('#caption').textContent = photo.alt
    get('#counter').textContent = [current + 1, photos.length].map(i => String(i).padStart(2,'0')).join(' / ')
  }
  for (const card of entries) {
    card.querySelector('button').addEventListener('click', () => {
      photos = selectedEntries().flatMap(item => [...item.querySelectorAll('img')])
      previous.hidden = next.hidden = photos.length === 1
      display(photos.indexOf(card.querySelector('img')))
      modal.showModal()
    })
  }
  for(const link of document.querySelectorAll('[data-album]')) {
    link.onclick=()=>{
      const cover=document.querySelector('.pic-'+link.dataset.album)
      if (!cover) return
      photos=[...cover.closest('.entry').querySelectorAll('img')]
      previous.hidden=next.hidden=photos.length===1
      display(0)
      modal.showModal()
    }
  }
  next.onclick = () => display(current + 1)
  previous.onclick = () => display(current - 1)
  get('#viewerClose').onclick = () => modal.close()
  modal.addEventListener('click',e => {if (e.target === modal) modal.close()})
  modal.addEventListener('keydown',e => {
    if (e.key === 'ArrowRight') next.click()
    if (e.key === 'ArrowLeft') previous.click()
  })
  let start
  image.addEventListener('touchstart',e => {
    start = e.touches.length === 1 ? e.touches[0].clientX : null
  },{passive:true})
  image.addEventListener('touchend',e => {
    if(start === null || e.touches.length) return
    const delta = e.changedTouches[0].clientX - start
    if(Math.abs(delta)>55) display(current + (delta>0 ? -1 : 1))
    start=null
  },{passive:true})
})()
