// Coordinates are stored separately so the same survey outlines can be used for
// drawing, walking collisions, and both map scales.
const mapSolids=[],lakeOutlines=[],eastAngle=.437
function containsPoint(x,z,ring){
  let hit=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)hit=!hit
  }
  return hit
}
function bounds(ring){
  const xx=ring.map(p=>p[0]),zz=ring.map(p=>p[1])
  const l=min(...xx),r=max(...xx),s=min(...zz),n=max(...zz)
  return {l,r,s,n,x:(l+r)/2,z:(s+n)/2,ring}
}
function inOutline(x,z,b,margin=0){
  return x>b.l-margin&&x<b.r+margin&&z>b.s-margin&&z<b.n+margin&&
    (margin>0||containsPoint(x,z,b.ring))
}
const meshRing=(ring,y)=>{
  const pts=ring.map(([x,z])=>new T.Vector2(x,z))
  const tri=T.ShapeUtils.triangulateShape(pts,[])
  return tri.flatMap(t=>t.flatMap(i=>[pts[i].x,y,pts[i].y]))
}
function basin(name,y,material){
  const ring=campusSites[name]
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(meshRing(ring,y),3))
  scene.add(new T.Mesh(mesh,material))
  const pts=ring.map(([x,z])=>V(x,y,z))
  waters.push(pts);lakeOutlines.push(bounds(ring))
  const loop=pts.concat([pts[0]])
  const winding=T.ShapeUtils.isClockWise(ring.map(([x,z])=>new T.Vector2(x,z)))?1:-1
  ribbon(loop,3.8,0xc1b296,.01,y,winding*1.98)
  ribbon(loop,.47,0xe0d4bd,.14,y,winding*.22)
  for(let j=0;j<pts.length;j++){
    const a=pts[j],b=pts[(j+1)%pts.length]
    beam(0x968a7a,[a.x,y-.22,a.z],[b.x,y-.22,b.z],.42,.65)
  }
}
// A single texture atlas of windows, reveals, balcony rails and brickwork for
// the secondary teaching and residential buildings. Every pixel is generated.
function elevationMap(residential,lit){
  const tex=texture(1024,1024,(g,w,h)=>{
    const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
    fill(lit?'#000':'#c08161',0,0,w,h)
    if(!lit){
      for(let i=0;i<128;i++)for(let j=-1;j<42;j++){
        fill('rgba(76,28,12,'+range(.025,.19)+')',j*25+(i%2)*12.5,i*8,24,7)
      }
    }
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      g.save();g.translate(i*256,j*256)
      const on=rand()<.39
      const wid=residential?161:131,l=(256-wid)/2
      if(!lit){
        fill('#733d2d88',l-3,44,wid+22,179)
        fill('#f2d9b7',l-9,34,wid+18,171)
        fill('#d2b58f',l-17,204,wid+34,8)
        fill('#824f40',l-14,213,wid+29,4)
        const grd=g.createLinearGradient(0,32,0,204)
        grd.addColorStop(0,'#192934');grd.addColorStop(.26,pick(['#527387','#445665','#8c9da1']));grd.addColorStop(1,'#1c303a')
        g.fillStyle=grd;g.fillRect(l,41,wid,158)
        fill('#151f2877',l,41,9,158);fill('#141e2977',l,41,wid,14)
        if(rand()<.5)fill('#cec4b67a',l+3,45,wid*.31,150)
        if(!residential){fill('#fff0da',0,0,9,256);fill('#d7ba9c',9,0,6,256)}
      }else if(on)fill(pick(['#ffd19b','#ffa854','#e5d6bf']),l,41,wid,158)
      for(const x of [l+wid/3,l+wid*2/3])fill(lit?'black':'#b8c5c2',x,41,4,158)
      fill(lit?'black':'#b3babe',l,87,wid,4)
      if(residential){
        for(let r=0;r<17;r++)fill(lit?'black':'#4a443d',12+14*r,150,3,67)
        fill(lit?'black':'#655347',6,148,236,7)
        if(!lit){fill('#eed7b2',0,211,256,18);fill('#63382e99',0,229,256,21)}
      }
      g.restore()
    }
  })
  tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex
}
const urbanMaterials=[false,true].map(dorm=>CampusRender.finishSurface(new T.MeshStandardMaterial({
  map:elevationMap(dorm,false),emissiveMap:elevationMap(dorm,true),emissive:0xffdfaf,emissiveIntensity:0,
  vertexColors:true,side:T.DoubleSide,roughness:.89
}),'masonry',1.8,.28))
function campusArchitecture(){
  const walls=urbanMaterials.map(()=>({p:[],uv:[],cols:[]}))
  for(const [name,dorm,ring] of campusBlocks){
    if(ring.length<3)continue
    const b=bounds(ring),base=ground(b.x,b.z)
    mapSolids.push({...b,name})
    const floors=/碑廊|晚翠园|温室/.test(name)?1:/食堂|校史馆/.test(name)?3:dorm?6:pick([4,5,5,6])
    const roofHeight=base+floors*(dorm?3.42:4.26)
    const h=roofHeight-base
    const batch=walls[+dorm]
    const tint=rgb(pick([0xffe8cf,0xe7ede9,0xf6ece3,0xffdbc6,0xece7d4]))
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],l=hypot(u-x,v-z)
      if(l<.02)continue
      const repeat=max(1,Math.round(l/(dorm?4.15:4.35)))/4
      const O=[x,base,z],P=[u,base,v],Q=[u,roofHeight,v],R=[x,roofHeight,z]
      batch.p.push(...O,...P,...Q,...Q,...R,...O)
      batch.uv.push(0,0,repeat,0,repeat,floors/4,repeat,floors/4,0,floors/4,0,0)
      for(const m of [.66,.66,1,1,1,.66])batch.cols.push(tint.r*m,tint.g*m,tint.b*m)
      quad(0x938577,[x,base-17,z],[u,base-17,v],[u,base+.45,v],[x,base+.45,z])
      beam(0xd6c1a2,R,Q,.86,1.15)
      if(l>9){
        beam(0xe6ceb2,[x,roofHeight-3.96,z],[u,roofHeight-3.96,v],.53,.37)
        beam(0x80614b,[x,roofHeight-.83,z],[u,roofHeight-.83,v],.4,.18)
        if(l>31&&floors>=4){
          const dx=(u-x)/l,dz=(v-z)/l,midX=(u+x)/2,midZ=(v+z)/2
          for(const w of [-1,1])box(plaster,midX+w*dx*(l/2-1),base+h/2,midZ+w*dz*(l/2-1),1.2,h,.68,Math.atan2(-dz,dx))
        }
      }
    }
    const cap=meshRing(ring,roofHeight+.14)
    const color=pick(dorm?[0x58616b,0x5f6d77,0x8f5744]:[0xa2543b,0xaf604b,0xba6f53,0x9f634f])
    for(let k=0;k<cap.length;k+=9)triangle(color,cap.slice(k,k+3),cap.slice(k+3,k+6),cap.slice(k+6,k+9))
    for(let j=0;j<5;j++){
      const xx=range(b.l+5,b.r-5),zz=range(b.s+5,b.n-5)
      if(containsPoint(xx,zz,ring)&&containsPoint(xx+4,zz+4,ring)){
        box(0xc4b5a2,xx,roofHeight+.9,zz,5,1.42,3)
        box(0x7b8280,xx,roofHeight+1.66,zz,5.33,.2,3.4)
      }
    }
  }
  for(let j=0;j<walls.length;j++){
    const b=walls[j],geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(b.cols,3))
    geo.computeVertexNormals()
    const m=new T.Mesh(geo,urbanMaterials[j]);m.castShadow=m.receiveShadow=true;scene.add(m)
  }
}
function routes(){
  for(const [width,ring] of campusRoads){
    const pts=[]
    for(let i=0;i<ring.length-1;i++){
      const [x,z]=ring[i],[u,v]=ring[i+1]
      const n=Math.ceil(hypot(u-x,v-z)/4)
      for(let j=0;j<n;j++)pts.push(V(mix(x,u,j/n),0,mix(z,v,j/n)))
    }
    const [x,z]=ring[ring.length-1]
    pts.push(V(x,0,z))
    if(pts.length<2)continue
    const main=width>=7
    // Only the walking apron crosses the retaining walls of the ceremonial stairs.
    let segment=[]
    for(const p of [...pts,null]){
      if(p&&!(abs(p.x)<89&&p.z>11&&p.z<224)){
        segment.push(p);continue
      }
      if(segment.length>1)pave(segment,width,main)
      segment=[]
    }
  }
  function pave(pts,width,main){
    paths.push({pts,w:width,road:main})
    ribbon(pts,width+1.8,0xc8c6b6,.03)
    ribbon(pts,width,main?0x686d6f:0xb2a28c,.12)
    if(main){
      for(const s of [-1,1])ribbon(pts,.14,0xf7f2e4,.17,null,s*(width/2-.46))
      for(let j=1;j<pts.length;j+=3)ribbon(pts.slice(j-1,j+1),.12,0xf4e2a6,.19)
    }
  }
  // Main ceremonial axis, secondary lanes and the forecourt of the east entrance.
  path([[0,224],[0,283],[0,342],[0,410]],40)
  path([[-1304,-551],[-1206,-362],[-1118,-152],[-1062,-35],[-967,4],[-776,35],[-606,113]],17,true)
}
