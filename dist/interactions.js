// A single player keeps all four films off the initial critical path.
(() => {
  const clips = [...document.querySelectorAll('.clip')]
  const player = document.getElementById('player')
  const video = document.getElementById('footage')
  const openFilm = document.getElementById('openFilm')
  const title = document.getElementById('filmTitle')
  const info = document.getElementById('filmInfo')
  let position = 0, objectURL = ''
  function unload() {
    video.pause()
    video.removeAttribute('src')
    video.load()
    if (objectURL) URL.revokeObjectURL(objectURL)
    objectURL = ''
  }
  function start(index) {
    unload()
    position = (index + clips.length) % clips.length
    const clip = clips[position]
    // Only the portable edition embeds media. Decode just the requested clip.
    const data = document.getElementById('media-' + position)
    if (data) {
      const encoded=data.textContent.trim()
      let bytes
      if (Uint8Array.fromBase64) bytes=Uint8Array.fromBase64(encoded)
      else {
        const raw = atob(encoded)
        bytes = new Uint8Array(raw.length)
        for (let i=0;i<raw.length;i++) bytes[i] = raw.charCodeAt(i)
      }
      objectURL = URL.createObjectURL(new Blob([bytes], {type:'video/mp4'}))
    }
    title.textContent = clip.querySelector('b').textContent
    info.textContent = clip.dataset.description
    player.querySelector('.film-index').textContent = 'Rocket tests / 0' + (position + 1) + ' of 04'
    video.poster = clip.querySelector('img').src
    video.setAttribute('aria-label', 'Rocket test '+(position+1)+' – '+title.textContent)
    openFilm.href = objectURL || clip.href
    video.src = openFilm.href
    if (!player.open) player.showModal()
    video.play().catch(error => {
      if (error.name === 'NotAllowedError') info.textContent = 'Press play to watch. ' + clip.dataset.description
    })
  }
  video.addEventListener('error',()=>{
    if (player.open && video.hasAttribute('src')) info.textContent = 'Playback unavailable here. Open the MP4 to watch the recording.'
  })
  clips.forEach((clip,i)=>clip.addEventListener('click',e=>{
    if((e.ctrlKey||e.metaKey||e.shiftKey)&&!clip.hasAttribute('data-packed'))return
    e.preventDefault()
    start(i)
  }))
  document.getElementById('closeVideo').onclick=()=>player.close()
  document.getElementById('nextFilm').onclick=()=>start(position+1)
  document.getElementById('prevFilm').onclick=()=>start(position-1)
  player.addEventListener('click',e=>{if(e.target===player)player.close()})
  player.addEventListener('close',unload)
  player.addEventListener('keydown',e=>{
    if(e.target===video)return
    if(e.key==='ArrowRight')start(position+1)
    if(e.key==='ArrowLeft')start(position-1)
  })

  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const canHover=matchMedia('(pointer:fine) and (hover:hover)')
  const animated=()=>!reduced.matches && !document.body.classList.contains('quiet')
  const header=document.querySelector('header')
  const progress=document.getElementById('reading')
  const links=Array.from(document.querySelectorAll('nav a'),a=>[a,document.querySelector(a.hash)])
  const sections=[...document.querySelectorAll('.block')]
  const visible = new Set()
  const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v))
  let running=false
  function paint(){
    running=false
    const h=innerHeight, top=scrollY
    const pct=clamp(top / Math.max(1,document.documentElement.scrollHeight-h))
    const show=animated()
    const offsets=Array.from(visible,s=>[s,clamp((h-s.getBoundingClientRect().top)/(s.offsetHeight+h))])
    const active=links.find(([a,s])=>{
      const r=s.getBoundingClientRect()
      return r.top<=h*.38 && r.bottom>h*.38
    })
    for(const pair of links) pair[0].classList.toggle('current',pair===active)
    header.classList.toggle('moving',top>40)
    progress.style.transform='scaleX('+pct+')'
    for(const [s,t] of offsets) s.style.setProperty('--travel',show?(t-.5).toFixed(3):0)
  }
  function request(){
    if(!running){running=true;requestAnimationFrame(paint)}
  }
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(items=>{
      for(const item of items) {
        if(item.isIntersecting) visible.add(item.target)
        else visible.delete(item.target)
      }
      request()
    })
    sections.forEach(s=>io.observe(s))
    const reveal=new IntersectionObserver(items=>{
      for(const item of items) if(item.isIntersecting) {
        item.target.classList.remove('wait')
        reveal.unobserve(item.target)
      }
    },{rootMargin:'0px 0px -2% 0px'})
    const nodes=document.querySelectorAll('.reveal,.lift,.entry,.sectionhead,.lab-paths,.footgrid,.word')
    const pending=Array.from(nodes).filter(node=>node.getBoundingClientRect().top>=innerHeight*.98)
    document.body.classList.add('anim')
    for(const node of pending){
      node.classList.add('reveal','wait')
      node.style.setProperty('--delay',Math.min(3,Array.from(node.parentNode.children).indexOf(node)%4)*45+'ms')
      reveal.observe(node)
    }
  }
  addEventListener('scroll',request,{passive:true})
  addEventListener('resize',request,{passive:true})
  new ResizeObserver(request).observe(document.body)
  document.getElementById('motion').addEventListener('click',request)
  request()
  for(const tile of document.querySelectorAll('.lift,.entry .photo')){
    let pending=0, mx=0, my=0
    function neutral(){
      cancelAnimationFrame(pending)
      pending=0
      tile.classList.remove('tracking')
      tile.style.removeProperty('--rx')
      tile.style.removeProperty('--ry')
    }
    tile.addEventListener('pointermove',event=>{
      if(!canHover.matches||!animated()||event.pointerType!=='mouse')return
      mx=event.clientX;my=event.clientY
      if(pending)return
      pending=requestAnimationFrame(()=>{
        pending=0
        const rect=tile.getBoundingClientRect()
        const x=clamp((mx-rect.left)/rect.width)-.5
        const y=clamp((my-rect.top)/rect.height)-.5
        tile.style.setProperty('--rx',(-6*y).toFixed(2)+'deg')
        tile.style.setProperty('--ry',(7*x).toFixed(2)+'deg')
        tile.classList.add('tracking')
      })
    },{passive:true})
    tile.addEventListener('pointerleave',neutral)
    tile.addEventListener('pointercancel',neutral)
    tile.addEventListener('click',neutral)
  }
})()
