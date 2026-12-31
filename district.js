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
  const ring=campusSites[name],outline=bounds(ring)
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(meshRing(ring,y),3))
  basinUV(mesh,outline,waters.length)
  scene.add(new T.Mesh(mesh,material))
  const pts=ring.map(([x,z])=>V(x,y,z))
  waters.push(pts);lakeOutlines.push(outline)
  // The shoreline is also the walking collision boundary. Offset the path
  // toward dry land and close the vertical edge down to the lower lawn.
  const outward=T.ShapeUtils.isClockWise(ring.map(([x,z])=>new T.Vector2(x,z)))?-1:1
  const edges=pts.map((a,i)=>{
    const prev=pts[(i+pts.length-1)%pts.length],next=pts[(i+1)%pts.length]
    const before=a.clone().sub(prev).normalize(),after=next.clone().sub(a).normalize()
    const tangent=before.add(after).normalize()
    const width=outward/max(.72,tangent.dot(after))
    const point=(d,h)=>[a.x+d*tangent.z*width,y+h,a.z-d*tangent.x*width]
    return [point(-.11,-.59),point(-.11,.08),point(.36,.08),point(.36,.055),point(3.54,.055),point(3.54,-.65)]
  })
  // Each strip shares the same metric distance along the shore. The
  // capstone, its riser and the path keep separate normals at the lip.
  const pos=[],uv=[],colors=[],across=[-.11,-.11,.36,.36,3.54,3.54]
  const palette=[0x978c75,0xb4ad9c,0x847c6a,0xb6ac98,0x908572].map(rgb)
  let along=0
  for(let j=0;j<pts.length;j++){
    const k=(j+1)%pts.length,a=pts[j],b=pts[k]
    // The stream empties into the lower basin through this break in the kerb.
    if(name==='泽湖2'&&a.x===456.2&&b.x===462.7)continue
    const end=along+a.distanceTo(b)
    for(let i=0;i<palette.length;i++){
      const color=palette[i]
      for(const [q,r] of [[j,i],[k,i],[k,i+1],[j,i],[k,i+1],[j,i+1]]){
        pos.push(...edges[q][r])
        uv.push(across[r],q===j?along:end)
        colors.push(color.r,color.g,color.b)
      }
      if(i===1||i===3){
        indexFloorTriangle(edges[j][i],edges[k][i],edges[k][i+1],ring)
        indexFloorTriangle(edges[j][i],edges[k][i+1],edges[j][i+1],ring)
      }
    }
    along=end
  }
  const shore=polygons(pos,colors,false,shoreFinish(material,y))
  shore.userData.bank=true
  shore.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
}
// The distant facade and the close-up shader share 256 units per bay.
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
      }else{
        // The atlas encodes the light distribution inside each reveal.
        // Occupancy is evaluated separately for every room on every facade.
        const gLight=g.createLinearGradient(l,41,l+wid*.22,199)
        gLight.addColorStop(0,'#bea68b')
        gLight.addColorStop(.22,on?pick(['#ffd19b','#ffce96','#e5d6bf']):'#fff1da')
        gLight.addColorStop(1,'#9f846a')
        g.fillStyle=gLight;g.fillRect(l,41,wid,158)
        fill('#372c2377',l,41,12,158)
        if((i+2*j)%3===0)fill('#60564a80',l,41,wid*.37,158)
      }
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
  tex.anisotropy=lit?4:wallNoise.anisotropy
  tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex
}
const bayDetail=`
  uniform bool residential;
  varying float phase;
  // Screen coverage of a thin strip, even when narrower than a pixel.
  float strip(float d,float radius,float px){
    return clamp((min(d+px*.5,radius)-max(d-px*.5,-radius))/px,0.,1.);
  }
  float panel(vec2 d,vec2 radius,vec2 px){
    return strip(d.x,radius.x,px.x)*strip(d.y,radius.y,px.y);
  }
`
const urbanMaterials=[false,true].map(dorm=>{
  const m=new T.MeshStandardMaterial({
    map:elevationMap(dorm,false),emissiveMap:elevationMap(dorm,true),emissive:0xffecd5,emissiveIntensity:0,
    vertexColors:true,side:T.DoubleSide,roughness:.89
  })
  m.onBeforeCompile=shader=>{
    cloudLighting(shader,undefined,'brickLight')
    // The face seed avoids repeating a four-window lighting pattern down a block.
    shader.vertexShader='attribute float facade; varying float phase;\n'+shader.vertexShader.replace(
      '#include <uv_vertex>','#include <uv_vertex>\nphase=facade;')
    brickFinish.bind(shader)
    shader.uniforms.residential={value:dorm}
    shader.fragmentShader=brickRelief+bayDetail+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      float brickLight=1.;
      vec2 cell=floor(vMapUv*4.);
      vec3 noise=fract(vec3(cell,floor(phase+.5))*vec3(.1031,.103,.0973));
      noise+=dot(noise,noise.yzx+33.33);
      vec3 room=fract((noise.xxy+noise.yzz)*noise.zyx);
      float occupied=smoothstep(.58,.63,room.x);
      vec3 temperature=mix(vec3(1.,.69,.41),vec3(.66,.91,1.34),room.y*room.y);
      totalEmissiveRadiance*=occupied*temperature*(.34+1.27*room.z);
      // Vary the glazing independently from the surrounding brick and lintels.
      float glass=1.-smoothstep(.08,.26,diffuseColor.r);
      diffuseColor.rgb*=mix(.96+.08*room.x,.7+.63*room.z,glass);
      roughnessFactor=mix(roughnessFactor,.28,.85*glass);

      vec2 bay=vMapUv*vec2(4.,-4.);
      vec2 px=max(fwidth(bay)*256.,vec2(.01));
      float detail=1.-smoothstep(1.55,6.5,max(px.x,px.y));
      if(detail>0.){
        vec3 axis=inverseTransformDirection(normalize(vNormal),viewMatrix);
        vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
        vec2 q=fract(bay)*256.-vec2(128.,120.);
        float w=residential?80.5:65.5;
        vec3 brick=vec3(.485,.195,.113);
        // Staining originates at both ends of each sill and below the balcony.
        float below=mod(q.y-(residential?109.:92.)+256.,256.);
        float ends=1.-smoothstep(1.,11.,abs(abs(q.x)-w-15.));
        float runoff=exp(-below*.027)*(.23+.77*ends);
        vec4 relief=firedBrick(brick,vNormalMapUv*1.8,vec2(.31,.108),axis,eye,runoff);
        vec4 grain=texture2D(wallNoise,vNormalMapUv*.63)-.5;
        vec3 stone=vec3(.865,.715,.5)*(1.+dot(grain,vec4(.23,.12,.084,.08)));
        float trim=panel(q,vec2(w+9.,86.),px);
        float reveal=panel(q,vec2(w,79.),px);
        float shade=panel(q-vec2(5.,8.),vec2(w+11.,88.),px);
        vec3 finish=brick*(1.-.39*shade);
        float bevel=panel(q-vec2(1.6,1.6),vec2(w+7.4,84.4),px);
        finish=mix(finish,stone*(1.26-.26*bevel),trim);

        // A recessed sash slides behind the front plane of the opening.
        vec2 ray=vec2(dot(eye.xz,vec2(axis.z,-axis.x)),-eye.y)/max(.32,abs(dot(eye,axis)));
        vec2 sash=q-5.5*ray;
        float aperture=panel(sash,vec2(w-3.,76.),px)*reveal;
        float dx=abs(sash.x)-w/3.,dy=sash.y+31.;
        float gasket=max(strip(dx,3.1,px.x),strip(dy,3.,px.y));
        float bar=max(strip(dx,1.63,px.x),strip(dy,1.65,px.y));
        float glint=max(strip(dx+.94,.42,px.x),strip(dy+.94,.42,px.y));
        float glaze=aperture*(1.-gasket);
        vec2 inside=sash-4.*ray;
        float blind=strip(inside.y+79.,12.+64.*smoothstep(.45,1.,room.y),px.y);
        float slats=cos(inside.y*1.42)*(1.-smoothstep(1.,2.25,px.y));
        float curtain=strip(inside.x+w,room.z*room.z*w*.91,px.x);
        float folds=cos(inside.x*.66)*(1.-smoothstep(2.,4.7,px.x));
        vec3 curtainColor=vec3(.38,.35,.295)*(.8+.23*folds);
        float grazing=1.-abs(dot(eye,axis));
        vec3 sky=vec3(.11,.192,.266)*(.53+.7*room.z+.77*grazing);
        vec3 glazing=sky*mix(.38,1.,smoothstep(-22.,15.,-sash.y));
        glazing=mix(glazing,curtainColor,.66*curtain);
        glazing=mix(glazing,vec3(.31,.367,.39)*(.79+.34*slats),.77*blind);
        // The tree line is reflected across adjacent panes, not repeated per room.
        vec3 reflected=reflect(-eye,axis);
        vec4 trees=texture2D(wallNoise,reflected.xz*.18+reflected.y*.04);
        float horizon=.036+.16*(trees.a-.5)+.053*(trees.b-.5)+.015*(trees.g-.5);
        float above=smoothstep(horizon-.013,horizon+.013,reflected.y);
        vec3 outside=mix(vec3(.045,.078,.059),vec3(.44,.62,.76),above);
        glazing=mix(glazing,outside,.11+.48*grazing*grazing);
        glazing*=.49+.51*smoothstep(0.,15.,min(q.y+79.,w-abs(q.x)));
        vec3 seal=vec3(.038,.045,.047);
        vec3 metal=vec3(.415,.482,.495);
        finish=mix(finish,stone*.38,reveal);
        finish=mix(finish,mix(glazing,seal,gasket)+metal*(bar+.69*glint),aperture);

        float sill=panel(q-vec2(0.,88.),vec2(w+17.,4.),px);
        finish=mix(finish,stone*(.79+.42*strip(q.y-85.,1.,px.y)),sill);
        finish*=1.-.49*panel(q-vec2(2.,95.),vec2(w+16.,3.),px);
        float cover=max(trim,sill);
        if(residential){
          float post=mod(q.x+121.5,14.)-7.;
          float rail=strip(q.y-31.5,3.5,px.y)*strip(q.x+4.,118.,px.x);
          float run=panel(q-vec2(-2.5,64.),vec2(114.,34.),px);
          float bars=strip(post,1.5,px.x)*run;
          float edge=max(strip(q.y-29.,.57,px.y)*rail,strip(post+.93,.46,px.x)*run);
          float iron=max(rail,bars);
          finish=mix(finish,vec3(.075,.065,.059),iron)+vec3(.29,.28,.26)*edge;
          float slab=strip(q.y-100.,9.,px.y);
          finish=mix(finish,stone*(.87+.32*strip(q.y-92.,1.,px.y)),slab);
          finish*=1.-.45*strip(q.y-116.,7.,px.y);
          cover=max(cover,max(slab,iron));
          glaze*=1.-iron;
        }else{
          float column=strip(q.x+120.5,7.5,px.x);
          finish=mix(finish,stone*(1.06-.37*strip(q.x+116.,3.,px.x)),column);
          finish*=1.-.23*strip(q.x+110.,3.,px.x);
          cover=max(cover,column);
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,finish*mix(vColor.rgb,sqrt(vColor.rgb),.32),detail);
        float rough=mix(.86*relief.z,.78,cover);
        roughnessFactor=mix(roughnessFactor,mix(rough,.245,glaze),detail);
        normal=reliefNormal(normal,axis,relief.xy*faceDirection*detail*(1.-cover));
        brickLight=mix(1.,relief.w,detail*(1.-cover));
        normal=normalize(mix(normal,normalize(vNormal)*faceDirection,glaze*detail));
        vec3 lit=emissive*temperature*occupied*(.34+1.27*room.z)*glaze;
        lit*=mix(.88,.32+.115*folds,curtain)*mix(.94,.44+.23*slats,blind);
        totalEmissiveRadiance=mix(totalEmissiveRadiance,lit,detail);
      }
    `)
  }
  return CampusRender.finishSurface(m,'masonry',1.8,.28)
})
// The lakeside trail shares the boundary of the monument parcel. Place
// individual stone panels inside that edge, leaving the path itself open.
function tabletWalk(footprint){
  const edge=footprint.slice(7,18)
  // Offset the alignment before measuring the bays. Offsetting individual
  // stones around the two tight bends made adjacent plinths overlap.
  const boundary=new T.CatmullRomCurve3(edge.map(([x,z])=>V(x,0,z)))
  const line=new T.CatmullRomCurve3(boundary.getSpacedPoints(5).map((p,i)=>{
    const d=boundary.getTangentAt(i/5)
    return p.addScaledVector(V(-d.z,0,d.x),3.78)
  }))
  const spans=Math.floor(line.getLength()/3.65)
  const artwork=zehuTrail.tabletAtlas(spans)
  for(let i=0;i<spans;i++){
    const p=line.getPointAt((i+.5)/spans),d=line.getTangentAt((i+.5)/spans)
    const y=ground(p.x,p.z)
    frame(p.x,p.z,Math.atan2(d.x,d.z),()=>{
      mark(0,0,1.16,2.84)
      cutBlock(0x898779,0,y-.33,0,1.16,1.09,2.84)
      cutBlock(0xb7b19d,0,y+.235,0,1.12,.12,2.79)
      cutBlock(0x696b63,0,y+.38,0,.86,.18,2.55)
      cutBlock(0x686b64,0,y+1.42,0,.47,2.05,2.34)
      cutBlock(0x353b37,.23,y+1.45,0,.08,1.76,2.03)
      for(const s of sides){
        cutBlock(0x858578,.189,y+1.45,s*1.093,.253,1.93,.152)
        cutBlock(0x9f9c8d,.189,y+1.45+s*.92,0,.254,.103,2.03)
        cutBlock(0x999684,0,y+.47,s*1.014,.69,.119,.351)
      }
      artwork.panel(i)
      cutBlock(0xaaa491,0,y+2.47,0,.79,.14,2.59)
      cutBlock(0x766e61,0,y+2.59,0,.56,.135,2.41)
      zehuTrail.readingPath.push(world(3.44,0))
      if(i===spans-1)zehuTrail.poemView.push(...world(3.6,-.35),angle+PI/2+.097,.116,1.59)
    })
  }
  artwork.finish()
}
function campusArchitecture(){
  const walls=urbanMaterials.map(()=>({p:[],uv:[],cols:[],seeds:[]}))
  for(const [name,dorm,footprint] of campusBlocks){
    if(footprint.length<3)continue
    const b=bounds(footprint)
    const floors=/碑廊|晚翠园|温室/.test(name)?1:/食堂|校史馆/.test(name)?3:dorm?6:pick([4,5,5,6])
    const wings=collegeExteriors.sites.get(name)
    if(wings){
      for(const wing of wings)mapSolids.push({...bounds(wing.ring),name})
      // Match the old parcel's tint, roof colour and five equipment positions.
      for(let i=0;i<12;i++)rand()
      continue
    }
    if(name===softwareSchool.name){
      // The rear hall is separate at ground level. Walk under the link.
      for(const ring of [softwareSchool.outline,softwareSchool.yard.annex])mapSolids.push({...bounds(ring),name})
      for(let i=0;i<12;i++)rand()
      continue
    }
    // The anonymous footprint on this parcel lies within the west stand.
    if(name==='楼宇'&&hypot(b.x-378,b.z+884)<3){
      for(let i=0;i<12;i++)rand()
      continue
    }
    if(name==='晚翠园'||name==='云大校史馆'||name==='温室'){
      // Hold back planting until the individual walls and passages are in place.
      mapSolids.push({...b,name})
      for(let i=0;i<12;i++)rand()
      continue
    }
    if(name==='东陆碑廊'||detailedParcels.has(name)){
      if(name==='东陆碑廊')tabletWalk(footprint)
      else studentParcels.push(b)
      // Keep district colours and later planting independent of these replacements.
      for(let i=0;i<12;i++)rand()
      continue
    }
    const rings=campusCourts.outlines.get(name)??[qiuWalk.outlines.get(name)??footprint]
    for(const ring of rings)mapSolids.push({...bounds(ring),name})
    if(name==='东附楼'||name==='西附楼'){
      libraryAnnex(footprint)
      // Preserve the former wall tint, roof colour and roof equipment sequence.
      for(let i=0;i<12;i++)rand()
      continue
    }
    // Draw all wings with the same finishes. Sample roof equipment once per
    // source parcel so splitting a court does not reshuffle the district.
    const tint=rgb(pick([0xffe8cf,0xe7ede9,0xf6ece3,0xffdbc6,0xece7d4]))
    const color=pick(dorm?[0x58616b,0x5f6d77,0x8f5744]:[0xa2543b,0xaf604b,0xba6f53,0x9f634f])
    const hospital=name==='云大校医院'
    const roofs=rings.map((ring,i)=>drawWing(ring,dorm,hospital&&i===1?2:floors,tint,color))
    if(hospital){
      campusCourts.hospitalRoof(rings,roofs)
      for(let i=0;i<10;i++)rand()
      continue
    }
    for(let j=0;j<5;j++){
      const xx=range(b.l+5,b.r-5),zz=range(b.s+5,b.n-5)
      const i=rings.findIndex(ring=>sides.every(dx=>sides.every(dz=>containsPoint(xx+dx*2.67,zz+dz*1.7,ring))))
      if(i<0)continue
      box(0xc4b5a2,xx,roofs[i]+.9,zz,5,1.42,3)
      box(0x7b8280,xx,roofs[i]+1.66,zz,5.33,.2,3.4)
    }
  }
  function drawWing(ring,dorm,floors,tint,color){
    // Retain a horizontal roof. On a hillside, continue the facade down
    // to the lower street instead of leaving a high, blank plinth.
    const b=bounds(ring)
    const edges=ring.map(([x,z])=>ground(x,z))
    const storey=dorm?3.42:4.26
    const base=max(ground(b.x,b.z),max(...edges)-storey)
    const foot=h=>base-storey*max(0,Math.round((base-h)/storey))
    const roofHeight=base+floors*storey
    const h=roofHeight-base
    const batch=walls[+dorm]
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],l=hypot(u-x,v-z)
      if(l<.02)continue
      const repeat=max(1,Math.round(l/(dorm?4.15:4.35)))/4
      const low=foot(edges[i]),high=foot(edges[(i+1)%ring.length])
      const O=[x,low,z],P=[u,high,v],Q=[u,roofHeight,v],R=[x,roofHeight,z]
      batch.p.push(...O,...P,...Q,...Q,...R,...O)
      const start=(low-base)/(4*storey),end=(high-base)/(4*storey)
      batch.uv.push(0,start,repeat,end,repeat,floors/4,repeat,floors/4,0,floors/4,0,start)
      const phase=Math.round(x*.41+z*.79)
      for(const m of [.51,.51,1,1,1,.51]){
        batch.cols.push(tint.r*m,tint.g*m,tint.b*m)
        batch.seeds.push(phase)
      }
      quad(0x938577,[x,low-17,z],[u,high-17,v],[u,high+.45,v],[x,low+.45,z])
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
    for(let k=0;k<cap.length;k+=9)triangle(color,cap.slice(k,k+3),cap.slice(k+3,k+6),cap.slice(k+6,k+9))
    return roofHeight
  }
  collegeExteriors.build()
  campusCourts.build()
  studentDistrict()
  for(let j=0;j<walls.length;j++){
    const b=walls[j],geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    geo.setAttribute('facade',new T.Float32BufferAttribute(b.seeds,1))
    geo.setAttribute('color',new T.Float32BufferAttribute(b.cols,3))
    geo.computeVertexNormals()
    const m=new T.Mesh(geo,urbanMaterials[j]);m.castShadow=m.receiveShadow=true;scene.add(m)
  }
}
function streetAlignment(line){
  // Align only the affected links. Keep the original nodes for the hill
  // viewpoints and the roads that meet the back of Mingyuan.
  const [x,z]=line[0]
  // End the narrow axial footpath before the north gate's shuttle lane.
  if(line===campusRoads[158][1])return [...line.slice(0,-1),[-1,419.8]]
  // Leave the west gate's central apron clear and bring its two vehicle
  // approaches up to the shoulders, beyond the two gatehouses.
  const west=campusGates[2]
  if(line===campusRoads[172][1])return [gateXZ(west,-1,-51),line.at(-1)]
  if(line===campusRoads[1][1])return [...line.slice(0,-2),gateXZ(west,21.5,-12.5),gateXZ(west,20.6,-2.5)]
  if(line===campusRoads[192][1])return [[20.6,-2.5],[20.7,5],[20.8,10.5],[20.2,18]].map(p=>gateXZ(west,...p))
  if(line===campusRoads[38][1])return [gateXZ(campusGates[3],3.8,-19),...line.slice(1)]
  // Taper the east avenue into the forecourt before the two lanes separate.
  if(x===-1066.9&&z===-420.5)return [...line.slice(0,-1),gateXZ(campusGates[1],0,eastSections[0][0])]
  // Join the existing perimeter drive instead of cutting across the museum steps.
  if(x===44.7&&z===268.6)return [line[0],line[1],[138,272.2],[167,279],[179.9,271]]
  if(x===77&&z===-32.7)return [line[0],[76,-24],[73,-21]]
  if(x===-78.9&&z===-29.2)return [line[0],[-85,-24],[-86,-14],[-86,9],[-85,23]]
  // The mapped spur at Qiu 7 shares a vertex with the dormitory wall.
  if(x===-491.8&&z===-592.2)return [[-498,-590],[-498.3,-597.6],...line.slice(3)]
  if(x===172.7&&z===-353.9){
    return line.map(([x,z])=>x===85.3&&z===5.5?[88,11]:[x,z])
  }
  if(x===334.2&&z===-425.9){
    // Cross the library forecourt below all three flights and their beds.
    const across=[[-55,69],[-45,74],[-40,76],[-34,79],[34,79],[40,76],[45,74],[61,69]].map(([u,v])=>{
      const [x,,z]=libraryPoint(u,0,v)
      return [x,z]
    })
    const i=line.findIndex(([x,z])=>x===283.5&&z===-496.4)
    if(i>=0)return [...line.slice(0,i+1),...across,...line.slice(i+1)]
  }
  return line
}
function routes(){
  const east=campusGates[1],[entryX,entryZ]=gateXZ(east,0,34)
  for(const [width,source] of campusRoads){
    const ring=streetAlignment(source)
    // The divided street and south-2 ramp replace these two centre lines.
    if(ring===southernFootway||ring===campusRoads[22][1])continue
    // The old straight spur ended inside the new split driveway.
    if(ring.length===2&&ring[0][0]===campusGates[1].x&&ring[0][1]===campusGates[1].z)continue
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
      // Stop the raised footway before it crosses the gate driveways.
      const acrossEntry=p&&ring===campusRoads[27][1]&&(
        hypot(p.x-entryX,p.z-entryZ)<41||campusGates.slice(2).some(g=>
          hypot(p.x-g.x,p.z-g.z)<(g.key==='west'?34:14)))
      if(p&&!acrossEntry&&!(abs(p.x)<89&&p.z>11&&p.z<224)){
        segment.push(p);continue
      }
      if(segment.length>1)pave(segment,width,main)
      segment=[]
    }
  }
  // Main ceremonial axis, secondary lanes and the forecourt of the east entrance.
  path([[0,224],[0,283],[0,342],[0,420]],40)
  // Lakeside walk outside the straight of the east track. It meets the
  // existing shoreline paving at both ends, beyond the two bends.
  path([[-67,-58],[-63,-49],[-62,-26],[-64,7],[-63,38],[-59,58],[-50,72],[-47,92]].map(([u,v])=>{
    const [x,,z]=eastTrackPoint(u,0,v)
    return [x,z]
  }),3.35)
  gatePaths()
  for(const walk of campusCourts.walks)path(walk,3.6)
  path([museum.at(3,32),museum.at(3,41),museum.at(0,53)],5.6)
  path([weatherStation.at(0,17),[-91,-200],[-107,-207],[-132,-214],[-150,-225],observatory.worldAt(0,22)],2.3)
  qinghe.paths()
  softwareSchool.yard.paths()
}
