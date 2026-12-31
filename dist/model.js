/* SATROBIX: orthographic spacecraft study, model coordinates in metres.
   Precompiled satellite + CPU depth rasterizer for browsers with or without WebGL. */
(()=>{
const surface=document.querySelector('#sat'),globe=document.querySelector('#earth')
const canvas=surface.getContext('2d',{alpha:true})
let seed=44667
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function texture(cell){
 const tex=document.createElement('canvas');tex.width=tex.height=1024
 const g=tex.getContext('2d')
 g.fillStyle='#ddd';g.fillRect(0,0,1024,1024)
 if(cell){
  for(let i=0;i<6;i++)for(let j=0;j<10;j++){
   let x=i*1024/6,y=j*102.4
   g.fillStyle='hsl(218,22%,'+(10+rand()*16)+'%)'
   g.beginPath();g.roundRect(x+1,y+1,169,100,8);g.fill()
   g.fillStyle='#cddffa46';for(let k=9;k<96;k+=6)g.fillRect(x+1,y+k,169,1.4)
   g.fillStyle='#ded3ba';for(let k of [41,127])g.fillRect(x+k,y,1.8,101)
  }
 }else{
  for(let i=0;i<7800;i++){
   let x=rand()*1024,y=rand()*1024,r=4+rand()*74,a=rand()*Math.PI,l=rand()*rand()
   let t=g.createLinearGradient(x,y,x-12*Math.sin(a),y+12*Math.cos(a))
   t.addColorStop(0,l>.44?'#fffa':'#160c00d4');t.addColorStop(.44,'#c9c5b5b3');t.addColorStop(1,l>.44?'#30160069':'#fff5')
   g.fillStyle=t;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x-22*Math.sin(a),y+22*Math.cos(a));g.fill()
  }
 }
 return new Uint32Array(g.getImageData(0,0,1024,1024).data.buffer)
}
const foil=texture(false),cells=texture(true)
function material(rgb,metal=0,texture=null){return {rgb,metal,texture}}
const silver=material([175,174,171],1),white=material([237,236,228],.4),black=material([23,23,25],.35),gold=material([255,164,42],.8,foil),blue=material([25,29,39],.27,cells),lens=material([9,15,21],.09),bronze=material([182,116,41],.8)
// Decode the indexed mesh once and calculate flat normals in object space.
function decodeMesh(raw) {
 const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(raw) : Uint8Array.from(atob(raw), c=>c.charCodeAt(0))
 const data = new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2)
 const verts=[], triangles=[], mats=[silver,white,black,gold,blue,lens,bronze]
 let i=1
 for(let j=0;j<data[0];j++,i+=5){
  verts.push({x:data[i]/5000,y:data[i+1]/5000,z:data[i+2]/5000,u:data[i+3],v:data[i+4]})
 }
 for(;i<data.length;i+=4){
  const a=verts[data[i]],b=verts[data[i+1]],c=verts[data[i+2]]
  const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,l=c.x-a.x,h=c.y-a.y,w=c.z-a.z
  const nx=y*w-z*h,ny=z*l-x*w,nz=x*h-y*l,len=Math.hypot(nx,ny,nz)
  if(len>1e-8)triangles.push({a,b,c,n:{x:nx/len,y:ny/len,z:nz/len},m:mats[data[i+3]&127],both:!!(data[i+3]&128)})
 }
 return triangles
}
const faces=decodeMesh(satelliteData)
let W,H,frame,depth,pixels,reflection,glintTable
// Two short lookup tables replace per-pixel trigonometry on the solar cells.
function prepareReflections() {
 const count=2*(W+H+1)
 reflection=new Float32Array(count)
 glintTable=new Float32Array(count)
 for (let i=0; i<count; i++) {
  reflection[i]=.79+.18*Math.sin(i*7/W)
  glintTable[i]=6+8*Math.sin(i*5.5/W)
 }
}
function render(yaw,pitch,roll){
 const a=Math.cos(pitch),b=Math.sin(pitch),c=Math.cos(yaw),d=Math.sin(yaw),e=Math.cos(roll),f=Math.sin(roll)
 const m=[e*c-f*b*d, f*c+e*b*d, -a*d,0, -f*a,e*a,b,0, e*d+f*b*c,f*d-e*b*c,a*c]
 const k=Math.min(W/11.65,H/8.9),cx=W/2,cy=H/2
 depth.fill(-Infinity);pixels.fill(0)
 for(let i=0;i<faces.length;i++){
  let f=faces[i],n=f.n
  let nz=m[2]*n.x+m[6]*n.y+m[10]*n.z
  if(nz<=0&&!f.both)continue
  let nx=m[0]*n.x+m[4]*n.y+m[8]*n.z,ny=m[1]*n.x+m[5]*n.y+m[9]*n.z
  if(nz<0){nx=-nx;ny=-ny;nz=-nz}
  let a=f.a,b=f.b,c=f.c
  let ax=cx+k*(m[0]*a.x+m[4]*a.y+m[8]*a.z),ay=cy-k*(m[1]*a.x+m[5]*a.y+m[9]*a.z)
  let bx=cx+k*(m[0]*b.x+m[4]*b.y+m[8]*b.z),by=cy-k*(m[1]*b.x+m[5]*b.y+m[9]*b.z)
  let dx=cx+k*(m[0]*c.x+m[4]*c.y+m[8]*c.z),dy=cy-k*(m[1]*c.x+m[5]*c.y+m[9]*c.z)
  let x0=Math.max(0,Math.ceil(Math.min(ax,bx,dx))),x1=Math.min(W-1,Math.max(ax,bx,dx))
  let y0=Math.max(0,Math.ceil(Math.min(ay,by,dy))),y1=Math.min(H-1,Math.max(ay,by,dy))
  if(x0>x1||y0>y1)continue
  let det=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax)
  if(Math.abs(det)<.0001)continue
  let az=m[2]*a.x+m[6]*a.y+m[10]*a.z,bz=m[2]*b.x+m[6]*b.y+m[10]*b.z-az,dz=m[2]*c.x+m[6]*c.y+m[10]*c.z-az
  let ux=(dy-ay)/det,uy=(ax-dx)/det,vx=(ay-by)/det,vy=(bx-ax)/det
  const mat=f.m,tex=mat.texture,col=mat.rgb
  let sun=-nx*.48+ny*.69+nz*.54
  let rim=Math.pow(Math.max(0,nx*.94-ny*.25+nz*.25),10)
  let spec=Math.pow(Math.max(0,-nx*.28+ny*.395+nz*.875),45)
  let light=.22+.1*ny+.91*Math.max(0,sun)+rim*.45
  let glint=mat.metal*(spec*234+rim*107+Math.pow(1-nz,5)*35)
  let r=col[0]*light+glint,g=col[1]*light+glint,bv=col[2]*light+glint
  let flat=0xff000000|(Math.min(bv,255)<<16)|(Math.min(g,255)<<8)|Math.min(255,r)
  for(let y=y0;y<=y1;y++){
   let u=(x0-ax)*ux+(y-ay)*uy,v=(x0-ax)*vx+(y-ay)*vy
   let pos=y*W+x0
   for(let x=x0;x<=x1;x++,pos++,u+=ux,v+=vx){
    if(u<-.00001||v<-.00001||u+v>1.00001)continue
    let z=az+bz*u+dz*v
    if(z<=depth[pos])continue
    depth[pos]=z
    if(!tex){pixels[pos]=flat;continue}
    let tx=(a.u+(b.u-a.u)*u+(c.u-a.u)*v)|0,ty=(a.v+(b.v-a.v)*u+(c.v-a.v)*v)|0
    let val=tex[tx+ty*1024]
    if(tex===cells){
     const band=(2*x+y*.96)|0,bright=reflection[band]+light*.32,shine=glintTable[band]
     let rr=Math.min(255,(val&255)*bright+shine),gg=Math.min(255,((val>>8)&255)*bright+shine),bb=Math.min(255,((val>>16)&255)*bright+shine)
     pixels[pos]=0xff000000|(bb<<16)|(gg<<8)|rr
    }else{
     let l=Math.max(0,(val&255)-85)/100
     pixels[pos]=0xff000000|(Math.min(255,bv*l*l)<<16)|(Math.min(255,g*l)<<8)|Math.min(255,r*l)
    }
   }
  }
 }
 canvas.putImageData(frame,0,0)
}
// Orthographic spherical projection. Precompute latitude, longitude and light per pixel.
// The base map is NASA's 2002 Blue Marble, credited in the footer.
let map,earthFrame,longitude,latitude,light,edge,start
const globeCtx=globe.getContext('2d')
function sizeGlobe(){
 let w=globe.width=Math.min(1152,Math.ceil(globe.clientWidth*Math.min(1.65,devicePixelRatio+0.16)))
 let h=globe.height=Math.round(w*globe.clientHeight/globe.clientWidth),r=w*1.05
 earthFrame=globeCtx.createImageData(w,h)
 longitude=new Float32Array(w*h);latitude=new Uint16Array(w*h);light=new Uint8Array(w*h);edge=new Uint8Array(w*h)
 start=new Int32Array(h)
 for(let y=0;y<h;y++){
  let ny=1-(y-2)/r,theta=.94,c=Math.cos(theta),s=Math.sin(theta)
  let x0=start[y]=Math.min(w,Math.max(0,Math.ceil(w*.964-Math.sqrt(Math.max(0,1-ny*ny))*r)))
  if(y<2){start[y]=w;continue}
  for(let x=x0;x<w;x++){
   let nx=(x-w*.964)/r,nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny)),p=y*w+x
   let lat=ny*c-nz*s,lng=Math.atan2(nx,ny*s+nz*c)
   longitude[p]=2048+lng*1024/Math.PI
   latitude[p]=Math.floor(512-1024*Math.asin(lat)/Math.PI)
   light[p]=Math.max(0,Math.min(255,297-358*nz+55*ny-55*nx))
   edge[p]=Math.round(179*Math.exp(-12*nz))
  }
 }
}
function paintEarth(phase){
 if(!map||!earthFrame)return
 let w=globe.width,h=globe.height,buf=earthFrame.data,offset=phase%2048
 for(let y=2;y<h;y++)for(let p=y*w+start[y],end=(y+1)*w;p<end;p++){
  let u=longitude[p]+offset,ix=u|0,off=latitude[p]*2048
  let a=map[off+(ix&2047)],b=map[off+((ix+1)&2047)]
  let val=4+edge[p]+(a+(b-a)*(u-ix))*(light[p]/255)
  let j=p*4;buf[j]=buf[j+1]=buf[j+2]=val;buf[j+3]=255
 }
 globeCtx.putImageData(earthFrame,0,0)
}
let earth=new Image()
earth.onload=()=>{
 let t=document.createElement('canvas');t.width=2048;t.height=1024
 let g=t.getContext('2d',{willReadFrequently:true});g.drawImage(earth,0,0,2048,1024)
 let d=g.getImageData(0,0,2048,1024).data;map=new Uint8ClampedArray(2048*1024)
 for(let i=0;i<map.length;i++)map[i]=(d[i*4]*.35+d[i*4+1]*.53+d[i*4+2]*.12)*1.28-14
 paintEarth(phase)
}
earth.src='earth.webp'
let yaw=0,tilt=0,drag=null,time=0,phase=1360,progress=0,show=true,dirty=true
const stage=document.querySelector('.stage'),hero=document.querySelector('.hero'),pause=document.getElementById('motion'),rm=matchMedia('(prefers-reduced-motion: reduce)')
let paused=rm.matches
function setMotion(state){
 paused=state
 if(paused)targetX=targetY=lookX=lookY=0
 document.body.classList.toggle('quiet',paused)
 pause.setAttribute('aria-pressed',String(paused))
 pause.setAttribute('aria-label',paused?'Play motion':'Pause motion')
 pause.title=pause.getAttribute('aria-label')
 dirty=true
 onScroll()
}
pause.onclick=()=>setMotion(!paused)
rm.addEventListener('change',e=>setMotion(e.matches))
let targetX=0,targetY=0,lookX=0,lookY=0,oldPhase=-Infinity
const copy=stage.querySelector('.copy')
const limit=(v,lo=-1,hi=1)=>Math.max(lo,Math.min(hi,v))
function draw(){
 let p=progress
 lookX+=(targetX-lookX)*.13;lookY+=(targetY-lookY)*.13
 render(yaw-.45+.105*Math.sin(time*.43)+p*.94+lookX*.20,tilt+.23+.06*Math.sin(time*.61)+p*.25+lookY*.13,.59+.045*Math.cos(time*.45)-p*.68)
 phase=1360+time*8.8+progress*235
 if(Math.abs(phase-oldPhase)>.33){paintEarth(phase);oldPhase=phase}
}
function resize(){
 let d=Math.min(2,devicePixelRatio+.35,1240/surface.clientWidth,Math.sqrt(1260000/(surface.clientWidth*surface.clientHeight)))
 W=surface.width=Math.round(surface.clientWidth*d)
 H=surface.height=Math.round(surface.clientHeight*d)
 frame=canvas.createImageData(W,H);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(W*H)
 prepareReflections();oldPhase=-Infinity;sizeGlobe();dirty=true;onScroll()
}

let handle=0,last=0,scrollDirty=true
function wake(){
 if(!handle&&!document.hidden) handle=requestAnimationFrame(loop)
}
function onScroll(){
 scrollDirty=true
 wake()
}
function measure(){
 let r=hero.getBoundingClientRect()
 show=r.bottom>0&&r.top<innerHeight
 if(!show)return
 const range=Math.max(1,r.height-stage.parentElement.offsetHeight)
 const p=paused?0:limit(-r.top/range,0,1)
 const next=p*p*(3-2*p)
 if (progress===next)return
 progress=next
 if(copy.inert!==(progress>.35))copy.inert=progress>.35
 stage.style.setProperty('--fly',progress)
 dirty=true
}
function loop(n){
 handle=0
 if(scrollDirty){scrollDirty=false;measure()}
 if(!show||!W||document.hidden)return
 if(dirty||(!paused&&n-last>=1000/30-.6)){
  if(!paused&&!drag)time+=Math.min(.08,(n-last)/1000)
  last=n;draw();dirty=false
 }
 if(!paused)wake()
}
function invalidate(){dirty=true;wake()}
document.addEventListener('visibilitychange',onScroll)
setMotion(paused)
new ResizeObserver(resize).observe(stage)
addEventListener('scroll',onScroll,{passive:true})
stage.addEventListener('pointermove',e=>{
 if(paused||drag||e.pointerType!=='mouse')return
 targetX=limit((e.clientX/innerWidth-.55)*2)
 targetY=limit((e.clientY/innerHeight-.50)*2)
},{passive:true})
stage.addEventListener('pointerleave',()=>{targetX=targetY=0})
surface.onpointerdown=e=>{drag=e;surface.setPointerCapture(e.pointerId);surface.classList.add('held')}
surface.onlostpointercapture=()=>{drag=null;surface.classList.remove('held')}
surface.onpointermove=e=>{
 if(!drag)return
 yaw+=(e.clientX-drag.clientX)*.008;tilt+=(e.clientY-drag.clientY)*.008;drag=e;invalidate()
}
surface.onkeydown=e=>{
 if(e.key.startsWith('Arrow')){
  e.preventDefault();yaw+=({ArrowLeft:-.14,ArrowRight:.14}[e.key]||0);tilt+=({ArrowUp:-.14,ArrowDown:.14}[e.key]||0);invalidate()
 }
 if(e.key==='Home'){e.preventDefault();targetX=targetY=lookX=lookY=yaw=tilt=0;invalidate()}
}
document.getElementById('reset').onclick=()=>{targetX=targetY=lookX=lookY=yaw=tilt=0;invalidate()}
})()
