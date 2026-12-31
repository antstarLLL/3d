// Campus coordinates in metres. Local +z points out of the campus. The
// footprints follow the overhead views, heights are visual estimates.
const southernFootway=campusRoads[28][1]
const campusGates=[
  {key:'north',name:'北门',area:'礼仪轴',x:0,z:451,a:0,span:44,depth:68,
    at:[0,5.3,0],eye:[0,8,50],walk:[-3.8,15],look:-.193,time:625,
    text:'绕过红石校名碑，从双塔之间沿礼仪轴望向明远楼。'},
  {key:'east',name:'东门',area:'东门运动区',x:-1189.4,z:-360.2,a:eastAngle-PI/2,span:49,depth:76,
    at:[0,2.6,3],eye:[-5,22,65],walk:[1.95,31],look:-.04,time:931,
    text:'两翼弧墙围合出入口，绕过分车岛和岗亭，沿林荫道走向运动区。'},
  {key:'west',name:'西门',area:'文典广场方向',x:800,z:-225,a:1.73,span:18,depth:23,
    at:[0,1.8,-3],eye:[-8,9,31],walk:[0,17],look:-.052,time:581,
    text:'两侧门岗分列在宽阔的铺地旁，向校内望去是林木夹道的广场。'},
  {key:'south-1',name:'南一门',area:'南侧校道',x:-202,z:-861,a:PI+.44,span:13,depth:22,
    at:[0,1.65,-2],eye:[8,8,27],walk:[2.84,15],look:-.018,time:907,
    text:'从两侧门岗之间经过，沿着坡道走向校内的路口。'},
  {key:'south-2',name:'南二门',area:'南侧校道',x:-714,z:-751,a:PI-.12,span:14,depth:22,
    at:[0,1.4,-1],eye:[-4,8,22],walk:[0,14],look:.07,time:912,
    text:'小路穿过林间的门岗，顺坡向下接入校园环路。'}
]
function gateXZ(g,u,v){
  return [g.x+cos(g.a)*u+sin(g.a)*v,g.z+cos(g.a)*v-sin(g.a)*u]
}
function gateBookmark(g){
  const point=([u,h,v])=>{
    const [x,z]=gateXZ(g,u,v)
    return [x,ground(g.x,g.z)+h,z]
  }
  return {name:g.name,type:'gate',area:g.area,text:g.text,at:point(g.at),eye:point(g.eye),
    pin:point([0,g.key==='north'?14:6,0]),foot:[...gateXZ(g,...g.walk),g.a],look:g.look,gate:g}
}
// Do not scatter verge grass, random trees or light poles across the aprons.
function gateApron(x,z){
  return campusGates.some(g=>{
    const u=x-g.x,v=z-g.z
    if(abs(u)>85||abs(v)>85)return false
    const d=u*sin(g.a)+v*cos(g.a)
    return d> -15&&d<g.depth&&abs(u*cos(g.a)-v*sin(g.a))<g.span
  })
}
// The southern road is crowned above the hillside at the second entrance.
// Sample its actual deck at the outside edge of the sloping stone apron.
function southApproach(x,z){
  const g=campusGates[4],dx=x-g.x,dz=z-g.z
  const u=dx*cos(g.a)-dz*sin(g.a),v=dx*sin(g.a)+dz*cos(g.a)
  const y=ground(x,z)
  if(abs(u)>=9.8||v<2||v>12.801)return y
  const [a,b]=gateXZ(g,u,12.8),[l,r]=gateXZ(g,u,2)
  const end=roadFloor(a,b,ground(a,b))-.1
  const grade=mix(ground(l,r),end,(v-2)/10.8)
  return mix(grade,y,smooth(5.6,9.8,abs(u)))
}
function gatePaths(){
  const [north,east,west,one,two]=campusGates
  const line=(g,pts,w,road=false)=>path(pts.map(p=>gateXZ(g,...p)),w,road)
  line(north,[[0,-19],[0,-13],[0,-8]],22)
  line(west,[[0,-53],[0,0],[0,15]],22)
  // The middle booth divides the walking apron into two entrances.
  for(const s of sides)line(one,[[s*3.12,-19],[s*3.12,0],[s*3.12,7]],4.1)
  // Use the outer sidewalk as the common reference for the southern
  // carriageway. The inside sidewalk and both gates meet its north kerb.
  const edge=southernFootway.filter(([x,z])=>x>=-1482&&x<=1440&&z< -600)
  path(edge.map(([x,z],i)=>{
    const [a,b]=edge[max(0,i-1)],[c,d]=edge[min(edge.length-1,i+1)]
    const r=6.2/hypot(c-a,d-b)
    return [x+(d-b)*r,z-(c-a)*r]
  }),14,true)
  pave([-12,-9,-6,-3,0,2,5,8,10,11.5,12.8].map(v=>{
    const [x,z]=gateXZ(two,0,v)
    return V(x,0,z)
  }),12,false,southApproach)
  path([[588,-1062],[648,-849],[819,-243],[829,-207],[1004,413],[1054,610]],15,true)
  // The outside road passes beyond the split entrance, not through it.
  path([[-1304,-551],gateXZ(east,-86,42),gateXZ(east,0,42),gateXZ(east,86,42),
    [-1118,-152],[-1062,-35],[-967,4],[-776,35],[-606,113]],17,true)
  // Each arm meets a different side of the centre booth. Keep the kerbs
  // outside the pedestrian crossing and off the plaza in front of the booths.
  for(const s of sides){
    const x=-3.25+s*4.89
    line(east,[[x,5.97],[x,9],[s*14,13],[s*23,18],[s*26,26],[s*27,43]],5.92,true)
  }
  line(east,[[0,16.5],[0,25],[0,34]],14)
  line(east,[[1.95,6],[1.95,12],[1.95,19]],4.8)
}
const gatePane=pane.clone()
function gateGlass(x,y,z,w,h){
  registerPane(x,y,z,w,h)
  part('plane',0xc3d4d7,x,y,z,w,h,1,0,gatePane)
  for(const s of sides){
    box(iron,x+s*w/2,y,z+.037,.072,h+.08,.11,0,casing)
    box(iron,x,y+s*h/2,z+.037,w,.078,.11,0,casing)
  }
}
function gateBooth(x,z,w,d,y){
  frame(x,z,0,()=>{
    mark(0,0,w,d)
    box(0x626562,0,y+.23,0,w+.25,1.22,d+.25,0,stoneFinish)
    box(0xc9c4b7,0,y+1.52,0,w,2.78,d,0,casing)
    for(let i=0;i<4;i++)frame(0,0,i*PI/2,()=>{
      const a=i%2?d:w,b=(i%2?w:d)/2
      gateGlass(0,y+1.76,b+.035,a-.27,1.52)
      for(const s of sides){
        box(iron,s*a*.198,y+1.76,b+.079,.057,1.52,.086,0,casing)
        box(0xb1aaa0,s*.26,y+1.57,b+.109,.024,.19,.05,0,casing)
      }
      box(iron,0,y+1.76,b+.083,.046,1.52,.076,0,casing)
      box(iron,0,y+2.24,b+.08,a-.27,.044,.076,0,casing)
      box(0x7a8482,0,y+.98,b+.065,a-.1,.08,.24,0,casing)
      for(const s of sides)box(iron,s*(a/2-.05),y+1.56,b, .1,2.72,.11,0,casing)
      box(ivory,0,y+2.84,b+.24,a*.64,.04,.12,0,lightMat)
    })
    box(iron,0,y+2.98,0,w+.97,.24,d+.97,0,casing)
    box(0xc7ced0,0,y+3.16,0,w+1,.16,d+1,0,casing)
    const [u,v]=world(0,d/2+.32)
    bulbs.push(u,y+2.68,v)
  })
}
// A section of retractable cross bracing, folded back to leave a clear lane.
function foldingGate(x,y,z,length,n){
  mark(x,z,length,.5)
  const step=length/n
  for(let i=0;i<=n;i++){
    const u=x-length/2+i*step
    for(const s of sides){
      box(0x697377,u,y+.82,z+s*.19,.063,1.49,.062,0,casing)
      if(i<n)beam(0x57605f,[u,y+.24,z+s*.156],[u+step,y+1.32,z+s*.156],.052,.044)
      if(i<n)beam(0x81827e,[u,y+1.32,z+s*.11],[u+step,y+.24,z+s*.11],.052,.044)
    }
    box(iron,u,y+.13,z,.13,.22,.48)
    box(0xd69d55,u,y+1.57,z,.084,.075,.44)
  }
}
function gatePost(x,y,z,w,h){
  mark(x,z,w,w)
  box(0xb3694c,x,y+h/2,z,w,h,w,0,masonry)
  box(0x9e9588,x,y+.23,z,w+.18,1.16,w+.18,0,stoneFinish)
  box(coping,x,y+h,z,w+.24,.21,w+.24,0,stoneFinish)
  box(0x847565,x,y+h+.14,z,w+.1,.1,w+.1)
}
function sideGates(){
  for(const g of campusGates.slice(2))frame(g.x,g.z,g.a,()=>{
    const west=g.key==='west',one=g.key==='south-1'
    const base=x=>ground(...world(x,0))+.12
    for(const s of sides){
      const span=west?(s>0?10:12):one?8.4:9.4
      const x=s*span
      // Match the ground at both edges instead of levelling the hillside.
      for(let j=0;j<5;j++){
        const u=x+s*(west?15.5:4.81),v=14-j*7.76
        tree(u,v,7.4+1.6*cos(j),j===1?'pine':'elm',ground(...world(u,v)))
      }
      if(one||west||s<0)gateBooth(x,0,west?3.9:2.75,west?3.15:2.42,base(x))
      gatePost(x-s*2.7,base(x-s*2.7),0,.84,2.73)
      foldingGate(x-s*3.89,base(x-s*3.89),0,1.32,6)
      // The west gate has a separate vehicle lane outside the south booth.
      const start=west?(s>0?14.5:1.95):(one||s<0?1.32:-2.3)
      const panels=west?(s>0?3:4):7
      mark(x+s*(start+panels*1.125),0,panels*2.25,.59)
      for(let k=0;k<panels;k++){
        const u=x+s*(start+1.125+k*2.25)
        box(0x995638,u,base(u)+.43,0,2.31,1.47,.59,0,masonry)
        box(coping,u,base(u)+1.21,0,2.33,.14,.71)
        for(let j=-3;j<=3;j++)box(iron,u+j*.31,base(u)+1.65,0,.041,.95,.04)
        box(iron,u,base(u)+2,0,2.32,.05,.05)
      }
    }
    if(one)gateBooth(0,0,2,2.15,base(0))
  })
}
function eastGate(){
  const g=campusGates[1]
  frame(g.x,g.z,g.a,()=>{
    // Three small roofs and two wings following the circular forecourt.
    gateBooth(-3.25,3.2,3.15,3.5,.32)
    // The narrow sheltered pedestrian passage abuts the northern wing.
    for(const u of [11.21,14.07])for(const v of [-1.88,1.05]){
      post(iron,u,1.75,v,.085,3.21)
      mark(u,v,.17,.17)
    }
    box(iron,12.66,3.21,-.39,4,.14,4.27,0,casing)
    box(0xc7ced0,12.66,3.34,-.39,4.11,.14,4.38,0,casing)
    for(const s of sides){
      for(let j=0;j<5;j++){
        const u=s*(10.2+j*5.4),v=-10.5-j%2*2
        tree(u,v,7.7+1.37*sin(j),'elm',ground(...world(u,v)))
      }
      const x=s>0?8.6:-14
      gateBooth(x,-.55,4.45,3.28,.24)
      foldingGate(x-s*3.5,.17,.3,1.85,7)
      const arc=t=>[s*(15+30*sin(t)),21-21*cos(t)]
      for(let i=0;i<18;i++){
        const [x,z]=arc(i*PI/36),[u,v]=arc((i+1)*PI/36)
        const w=hypot(u-x,v-z)
        frame((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),()=>{
          const y=ground(...world(0,0)),h=3.5-i*.048
          box(0xba7558,0,y+h/2,0,w+.18,h,1.32,0,masonry)
          box(0x918779,0,y+.27,0,w+.24,.94,1.66,0,stoneFinish)
          box(0xe0c7a6,0,y+h-.14,0,w+.23,.18,1.49,0,stoneFinish)
          box(coping,0,y+h+.14,0,w+.25,.22,1.73,0,stoneFinish)
          mark(0,0,w,1.6)
          if(i%6===0)gatePost(0,y,0,1.77,h+.39)
          if(i>3)hedge(0,y+.03,s*1.36,1.04)
        })
      }
      // Low stone kerbs around the planted islands in front of the car lanes.
      const u=s*14.1
      disc(0xa29682,u,.299,25.3,6.26,.44,7.31)
      disc(0x506432,u,.52,25.3,6.09,.08,7.14)
      mark(u,25.3,10,11.4)
      for(let j=0;j<68;j++){
        const r=sqrt((j+.5)/68),a=j*2.4
        const green=abs(r*cos(a)-.21*sin(5*r*sin(a)))<.16
        campusPlants.shrub(u+5.65*r*cos(a),.69,25.3+6.63*r*sin(a),.83,rgb(green?0x9fae4b:0x496c31))
      }
      lamp(s*10,.55,25)
      for(let i=0;i<12;i++){
        const a=(i+.5)*PI/24
        const u=s*(15.81+27.5*sin(a)),v=21-18.7*cos(a)
        hedge(u,ground(...world(u,v))+.05,v,.78)
      }
      for(let j=0;j<4;j++)box(ivory,s*(.52+.89*j),.139,-6.21,.47,.034,2.42)
      for(let j=0;j<6;j++){
        const v=5.22+j*2.55,u=s*(28+j*2)
        const y=ground(...world(u,v))
        for(let k=0;k<5;k++)hedge(u-s*k*.98,y,v,.86)
      }
    }
    box(0xb4ac9c,0,.07,1,32,.18,11,0,stoneFinish)
    for(const s of sides)for(let j=0;j<6;j++){
      const u=-3.25+s*(2.78+j*.82)
      box(ivory,u,.168,3.63,.42,.012,2.18)
    }
    // Keep the walking line through the bollards open.
    for(let j=0;j<5;j++)hedge(-3.44,.06,9.72+1.41*j,.72)
    box(0xb0a99b,-3.25,.22,3,3.88,.21,10,0,stoneFinish)
    mark(-3.25,3,3.88,10)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*1.95
      post(iron,x,.66,17.1,.083,.84)
      post(0xd8c7a4,x,.99,17.1,.087,.084)
      mark(x,17.1,.16,.16)
    }
    // Vehicle barrier arms (道闸) cleanly spanning the two vehicle lanes
    for(const [bx,bz,dir] of [[-5.35,4.15,-1],[2.45,4.15,1],[5.85,1.25,-1]]){
      box(0x283036,bx,.62,bz,.34,1.18,.36,0,casing)
      box(0xe26f24,bx,1.02,bz+.185,.24,.18,.025,0,casing)
      for(let k=0;k<7;k++){
        const ax=bx+dir*(.42+k*.58)
        box(k%2?0xf5f3ec:0xc62d26,ax,1.06,bz+.02,.54,.095,.055,0,casing)
      }
      box(0xe63b2b,bx+dir*4.22,1.06,bz+.02,.14,.11,.07,0,lightMat)
    }
    // Iconic sculpted granite boulder inscribed with "云南大学" on the East Gate central forecourt island (local y = 0.12 matches plaza)
    frame(0,24.8,0,()=>{
      const baseY=.12
      // Low bevelled stone kerb & manicured planting bed around the inscription rock
      disc(0x9d9486,0,baseY+.12,0,4.85,.34,2.85)
      disc(0x4b6332,0,baseY+.29,0,4.52,.10,2.52)
      mark(0,0,8.2,4.4)
      // Sculpted organic boulder geometry (seeded vertex displacement on subdivided ellipsoid)
      const rockGeo=new T.IcosahedronGeometry(1,3)
      const rp=rockGeo.attributes.position
      for(let i=0;i<rp.count;i++){
        let vx=rp.getX(i),vy=rp.getY(i),vz=rp.getZ(i)
        const n=sin(vx*3.1+vy*2.4)*cos(vz*2.7-vx*1.8)*.11+sin(vy*5.2+vz*4.1)*.045
        vx*=(3.25+n*.9)
        vy*=(1.68+n*.65)
        vz*=(1.12+n*.55)
        if(vy<-.48)vy=-.48
        // Slightly flatten the front & back faces so the engraved inscriptions sit crisply on the stone
        if(vz>.45&&abs(vx)<2.4&&vy>-.1&&vy<1.25)vz=mix(vz,.82,.45)
        if(vz<-.45&&abs(vx)<2.4&&vy>-.1&&vy<1.25)vz=mix(vz,-.82,.45)
        rp.setXYZ(i,vx,vy,vz)
      }
      rockGeo.computeVertexNormals()
      const rockMat=new T.MeshStandardMaterial({color:0xc4beb2,roughness:.86,metalness:.04})
      const rock=new T.Mesh(rockGeo,rockMat)
      const [wx,wz]=world(0,0)
      rock.position.set(wx,baseY+1.06,wz)
      rock.rotation.y=g.a
      rock.castShadow=true;rock.receiveShadow=true
      scene.add(rock)
      // Subtle low stone plinth collar beneath the boulder
      cutBlock(0x888175,0,baseY+.38,0,6.65,.24,2.35,0,stoneFinish)
      // Crimson-engraved "云南大学" inscription on the front (+Z, outward) & reverse (-Z, campus-facing) faces
      const frontSign=sign('云南大学',0,baseY+1.36,.94,4.55,1.12,'#8f1d1d')
      frontSign.rotation.x=-.08
      const backSign=sign('云南大学',0,baseY+1.36,-.94,4.15,1.02,'#8f1d1d')
      backSign.rotation.y=PI
      backSign.rotation.x=-.08
      // Two warm recessed bronze uplights illuminating the carved boulder at night
      for(const lx of [-2.05,2.05]){
        box(iron,lx,baseY+.36,1.62,.38,.18,.26,0,casing)
        box(ivory,lx,baseY+.455,1.62,.30,.024,.16,0,lightMat)
        warmPool(lx,baseY+.32,1.52,3.8,1.8)
        warmPool(lx,baseY+.32,-1.52,3.4,1.6)
      }
      // Low ornamental shrubs tucked around the boulder edges
      for(let k=0;k<28;k++){
        const a=k*2.39996,rad=sqrt((k+.45)/28)
        const sx=4.1*rad*cos(a),sz=2.05*rad*sin(a)
        if(abs(sx)<2.8&&abs(sz)<1.15)continue
        campusPlants.shrub(sx,baseY+.37,sz,.48,rgb(k%3?0x58763a:0x8c9e47))
      }
    })
  })
}

// Fill the spandrel above each opening without blocking the view through it.
function gateArchAt(y,w,h,d,r,color,trim){
  const key='arcade-'+[w,h,d,r].join('-')
  if(!forms[key]){
    const shape=new T.Shape()
    shape.moveTo(-w/2,0);shape.lineTo(-r,0)
    shape.absarc(0,0,r,PI,0,true)
    shape.lineTo(w/2,0);shape.lineTo(w/2,h);shape.lineTo(-w/2,h)
    forms[key]=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:12}).translate(0,0,-d/2)
  }
  part(key,color,0,y,0,1,1,1)
  arch(0,y,0,r,trim,d+.115,plaster)
}
function gateTower(x,z,outer){
  frame(x,z,0,()=>{
    const y=-28.83,top=outer?7.74:10.75
    mark(0,0,5.16,5.16)
    box(0xd9cbb6,0,y+1.63,0,4.94,3.59,4.94,0,stoneFinish)
    box(0xb66342,0,y+(top+3.42)/2,0,4.56,top-3.42,4.56,0,masonry)
    for(const [v,w,h] of [[.1,5.35,.27],[.37,5.16,.19],[3,5.1,.15],[3.44,5.38,.23],
      [3.65,5.2,.17],[top-.5,4.92,.16],[top-.23,5.14,.46],[top+.1,5.33,.16]]){
      box(coping,0,y+v,0,w,h,w,0,stoneFinish)
    }
    for(let i=0;i<4;i++)frame(0,0,i*PI/2,()=>{
      for(const s of sides){
        for(let j=0;j<7;j++)
          box(j%2?0xe6d7bf:0xe0cfb7,s*1.66,y+.61+.41*j,2.474,1.58,.394,.14,0,stoneFinish)
        box(0xb86747,s*1.92,y+(top+3.21)/2,2.3,.54,top-4.16,.15,0,masonry)
        box(plaster,s*1.8,y+3.17,2.53,.51,.41,.33)
      }
      gateGlass(0,y+1.45,2.49,1.25,2.08)
      frame(0,2.61,0,()=>{
        // The lower arch masks the square corners of the glazing.
        gateArchAt(y+1.98,1.79,.92,.18,.622,0xe0cfb7,.148)
        for(const s of sides)box(plaster,s*.693,y+1.18,0,.15,1.63,.33)
      })
      const h=top-4.58
      box(iron,0,y+4+h/2,2.292,.98,h+.12,.065,0,casing)
      gateGlass(0,y+4+h/2,2.335,.82,h)
      for(let j=1;j<4;j++)box(iron,0,y+4+h*j/4,2.391,.83,.039,.058)
      const upper=y+top
      for(let k=-1;k<=1;k++)frame(k*1.45,2.175,0,()=>{
        gateArchAt(upper+1.3,1.46,.98,.43,.53,0xe4c9a9,.114)
        for(let j=-2;j<=2;j++)box(iron,j*.172,upper+.5,.07,.024,.71,.028)
        box(iron,0,upper+.84,.07,1.32,.055,.062)
      })
      for(let j=0;j<3;j++){
        const u=-2.175+j*1.45
        column(u,upper+.15,2.175,1.16,.153)
        box(coping,u,upper+1.39,2.175,.41,.28,.5)
      }
    })
    box(0x6a4934,0,y+top+2.19,0,5.41,.2,5.41)
    part('disk',ivory,0,y+top+2,0,.67,.14,.67,0,lightMat)
    roof(0,y+top+2.5,0,4.77,4.77,1.59)
  })
}
// Give only the monument the wash of the four recessed uplights.
const inscriptionStone=dressedStone.clone()
inscriptionStone.onBeforeCompile=shader=>{
  dressedStone.onBeforeCompile(shader)
  shader.uniforms.wash=facadeLight
  shader.vertexShader='varying vec3 plaqueP;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    plaqueP=(instanceMatrix*vec4(position,1.)).xyz;`)
  shader.fragmentShader='varying vec3 plaqueP; uniform float wash;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float d=mod(plaqueP.x,3.0667)-1.53335;
    float height=clamp(plaqueP.y+28.45,0.,2.);
    float pool=exp(-d*d/(.55+.93*height));
    outgoingLight+=diffuseColor.rgb*vec3(1.95,1.42,.88)*wash*(.44+pool)*
      smoothstep(470.,470.52,plaqueP.z)/(1.+.52*height*height);
    #include <opaque_fragment>`)
}
function northEntrance(){
  const y=-28.83
  box(paving,0,y-.58,479,81,1.16,78,0,stoneFinish)
  for(const s of sides){
    gateTower(s*13.1,451,false)
    gateTower(s*34.65,472.5,true)
    const arc=a=>[s*(15.44+16.97*sin(a)),470.16-19.16*cos(a)]
    const count=7
    for(let j=0;j<count;j++){
      const [x,z]=arc(j*PI/(2*count)),[u,v]=arc((j+1)*PI/(2*count))
      const w=hypot(u-x,v-z)
      frame((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),()=>{
        gateArchAt(y+2.45,w+.21,2.56,1.92,w/2-.39,0xb86a49,.19)
        box(plaster,0,y+5.06,0,w+.47,.23,2.32)
        box(0x9e5538,0,y+5.24,0,w+.48,.13,2.41)
        if(j)for(const b of sides){
          const edge=-w/2
          column(edge,y,b*.65,2.46,.255)
          box(coping,edge,y+2.49,b*.65,.9,.21,.92)
          mark(edge,b*.65,.66,.66)
          part('post',0xf1dbb5,edge,y+4.19,b*1.013,.37,.12,.37,0,matte,PI/2)
          part('post',0x9d5739,edge,y+4.19,b*1.089,.263,.09,.263,0,matte,PI/2)
          part('ball',plaster,edge,y+4.19,b*1.133,.145,.145,.054)
        }
      })
    }
    gateBooth(s*40,473,3.62,3.46,y)
    foldingGate(s*7.66,y,451,5.4,12)
    // The trimmed beds follow the inside curve of the colonnade.
    for(let j=0;j<41;j++){
      const a=(j+.5)*2.4,r=sqrt((j+.5)/41)
      const x=s*(21.4+6.96*r*cos(a)),z=464+5.38*r*sin(a)
      campusPlants.shrub(x,y+.21,z,1.37,rgb(r<.64?0xe2bd39:0x7b9233))
    }
    disc(0x567334,21.4*s,y+.06,464,7.38,.14,5.7)
    mark(21.4*s,464,12,9)
    for(let j=0;j<9;j++){
      const z=433.5+j*1.25
      hedge(s*12.3,y,z,.78)
      hedge(s*30,y,z,.88)
    }
    for(let j=0;j<4;j++)tree(s*(17.3+5.36*j),439,7.7+cos(j),'elm',y)
    for(let j=0;j<5;j++)tree(s*28,409-7.9*j,8.5,'elm',y)
    for(let j=0;j<4;j++)lamp(s*36.6,y,480+10*j)
  }
  // Sloped, panelled red stone monument with dark raised lettering.
  mark(0,470,13.8,5.68)
  box(0xb5a698,0,y+.073,470,13.9,.16,5.8,0,stoneFinish)
  box(0x4f7031,0,y+.16,470,13.55,.16,5.51)
  cutBlock(0x793931,0,y+.41,470,12.8,.36,1.92)
  for(let j=0;j<8;j++){
    const x=(j-3.5)*1.58
    cutBlock(j%3===0?0xa95649:0xa45147,x,y+1.33,470,1.577,1.86,1.48,-.143,inscriptionStone)
  }
  for(const x of [-4.6,-1.53,1.53,4.6]){
    box(iron,x,y+.29,472.06,.42,.19,.26,0,casing)
    box(ivory,x,y+.392,472.06,.36,.021,.17,0,lightMat)
    warmPool(x,y+.24,472.03,4.15,1.36)
  }
  const title=sign('云南大学',0,y+1.365,470.76,9.15,1.84,'#211b19')
  title.rotation.x=-.143
  for(let k=0;k<42;k++){
    const a=k*2.4,r=sqrt((k+.4)/42)
    campusPlants.shrub(5.7*r*cos(a),y+.27,471+1.57*r*sin(a),.55,rgb(r<.72?0x863a38:0xc59337))
  }
}
