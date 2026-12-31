// Build-time mesh compiler. Run with Node. No install required.
const T=require('./three.cjs'),root=new T.Group()
const silver=0,white=1,black=2,gold=3,blue=4,lens=5,bronze=6
function add(geo,m,x,y,z,parent=root){let o=new T.Mesh(geo);o.userData.mat=m;parent.add(o);o.position.set(x,y,z);return o}
const box=(m,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d),m,x,y,z)
function rod(m,a,b,r,n=12){let v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v),o=add(new T.CylinderGeometry(r,r,d.length(),n),m,...v.lerp(w,.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
box(gold,0,0,0,1.87,2.12,1.64)
for(const s of [-1,1]){
 box(silver,0,s*1.07,0,2,.09,1.8)
 box(black,0,s*.99,0,1.9,.06,1.7)
 box(black,s*.947,0,0,.035,1.78,1.42)
 for(let i=0;i<3;i++)box(i===1?gold:white,s*.968,.56-i*.56,0,.048,.50,1.34)
 for(let j of [-1,1]){
  box(silver,s*.94,0,j*.83,.06,2.15,.06)
  rod(silver,[s*1,0,0],[s*1.67,j*.82,0],.04)
  rod(black,[s*.85,j*1,.7],[s*1.2,j*1.86,.78],.017)
  rod(white,[s*1.19,j*1.84,.78],[s*1.22,j*1.91,.78],.026)
  for(let i=0;i<9;i++)box(black,s*.998,.85-i*.21,j*.58,.026,.044,.044)
 }
 rod(black,[s*.8,0,0],[s*1.9,0,0],.13)
 rod(gold,[s*1.05,0,0],[s*1.44,0,0],.168)
 for(let i=0;i<3;i++){
  let x=s*(2.28+i*1.32)
  box(black,x,0,0,1.305,2.28,.085)
  box(silver,x,0,.021,1.279,2.252,.064)
  box(blue,x,0,.044,1.227,2.182,.034)
  for(let y of [-1,1]){
   box(gold,x+s*.635,y*.93,.01,.089,.15,.136)
   box(silver,x,y*1.13,-.03,1.215,.024,.153)
   box(silver,x,y*.76,-.06,1.28,.065,.05)
   box(black,x,y*.93,.083,1.29,.024,.013)
  }
  for(let j of [-1,1])box(silver,x+j*.48,0,-.06,.036,2.26,.04)
 }
 box(black,0,.42,s*.846,1.58,1.01,.12)
 for(let i=0;i<11;i++)box(white,0,.02+i*.08,s*.934,1.43,.052,.08)
 for(let i=0;i<4;i++)box(gold,-.68+i*.45,-.55,s*.88,.398,.77,.13)
}
for(let [y,h,r,c] of [[1.14,.06,.71,silver],[1.2,.13,.63,gold],[1.33,.32,.55,black],[1.65,.037,.58,silver],[1.688,.04,.51,lens],[1.73,.016,.34,black],[1.75,.01,.28,lens],[-1.14,-.24,.54,gold],[-1.38,-.05,.47,black]])rod(c,[0,y,0],[0,y+h,0],r,40)
for(let i=0;i<20;i++){let a=i*Math.PI/10;rod(silver,[.55*Math.cos(a),1.34,.55*Math.sin(a)],[.55*Math.cos(a),1.64,.55*Math.sin(a)],.012,5)}
let dish=new T.Group();root.add(dish);dish.position.set(.05,-.68,1.21);dish.rotation.x=.17
rod(black,[0,-.65,.82],[0,-.68,1.26],.16)
let points=Array.from({length:12},(_,i)=>new T.Vector2(.001+i*.071,.0022*i*i))
add(new T.LatheGeometry(points,48),white,0,0,0,dish).rotation.x=Math.PI/2
add(new T.TorusGeometry(.78,.022,6,48),silver,0,0,.267,dish)
for(let i=0;i<3;i++){let a=i*2.094;dish.add(rod(black,[.75*Math.cos(a),.75*Math.sin(a),.254],[0,0,.88],.018))}
dish.add(rod(bronze,[0,0,.82],[0,0,.97],.098))
dish.add(rod(black,[0,0,.97],[0,0,1.03],.078))
/* Flatten the hierarchy once. Retain UVs for the cell and foil materials. */
const faces=[]
root.updateMatrixWorld()
root.traverse(o=>{
 if(!o.isMesh)return
 let g=o.geometry,idx=g.index.array,att=g.attributes
 let verts=Array.from({length:att.position.count},(_,i)=>{
  let p=new T.Vector3().fromBufferAttribute(att.position,i).applyMatrix4(o.matrixWorld)
  return {x:p.x,y:p.y,z:p.z,u:att.uv.getX(i)*1023,v:att.uv.getY(i)*1023}
 })
 for(let i=0;i<idx.length;i+=3){
  let a=verts[idx[i]],b=verts[idx[i+1]],c=verts[idx[i+2]]
  let n=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).normalize()
  faces.push({a,b,c,n,m:o.userData.mat,both:g.type==='LatheGeometry'})
 }
})

const unique=new Map(),verts=[],indices=[]
function index(p,uv) {
 const data=[Math.round(p.x*5000),Math.round(p.y*5000),Math.round(p.z*5000),uv?Math.round(p.u):0,uv?Math.round(p.v):0]
 const key=data.join(',')
 if(!unique.has(key)){
   unique.set(key,verts.length/5)
   verts.push(...data)
 }
 return unique.get(key)
}
for(const {a,b,c,m,both,n} of faces){
 if(n.lengthSq()<.1)continue
 const uv=m===gold||m===blue
 indices.push(index(a,uv),index(b,uv),index(c,uv),m+(both?128:0))
}
const data=new Int16Array([verts.length/5,...verts,...indices])
console.log(verts.length/5,'vertices,',indices.length/4,'triangles')
const output='const satelliteData="'+Buffer.from(data.buffer).toString('base64')+'"\n'
require('fs').writeFileSync(require('path').resolve(__dirname,'../dist/spacecraft.js'),output)
