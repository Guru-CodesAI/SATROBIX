(()=>{
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const tape=$('.tape>div'),text=tape.firstElementChild
text.innerHTML=text.textContent.split(' ✳').map(s=>s.trim()).filter(Boolean).join('<svg><use href="#burst"/></svg>')+'<svg><use href="#burst"/></svg>'
tape.append(text.cloneNode(true))
let menu=$('.menu'),nav=$('nav')
function toggle(state){nav.classList.toggle('open',state);menu.setAttribute('aria-expanded',state)}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
function tick(){$('#time').textContent=clock.format(new Date())+' IST'}
tick();setInterval(tick,15000)
})()
