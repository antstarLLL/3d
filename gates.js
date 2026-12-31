// Campus coordinates in metres. Local +z points out of the campus. The
// footprints follow the overhead views, heights are visual estimates.
const southernFootway=campusRoads[28][1]
const campusGates=[
  {key:'north',name:'北门',area:'礼仪轴',x:0,z:451,a:0,span:44,depth:68,
    at:[0,5.3,0],eye:[0,8,50],walk:[-3.8,15],look:-.116,time:625,
    text:'从红石校名碑后穿过双塔，沿礼仪轴望向明远楼。'},
  {key:'east',name:'东门',area:'东门运动区',x:-1189.4,z:-360.2,a:eastAngle-PI/2,axis:-3.7,span:51,depth:85,
    at:[0,1.8,9],eye:[-3.6,12.8,64],walk:[10.05,31],look:.018,time:931,
    text:'从校名碑右侧穿过门前广场，沿长雨棚下的人行通道走向运动区。'},
  {key:'west',name:'西门',area:'文典广场方向',x:800,z:-225,a:1.73,span:24,depth:46,
    at:[0,1.4,-2],eye:[-3,8.5,27],walk:[0,17],look:-.052,time:581,
    text:'从中央岗亭左侧穿过广场，两侧车道沿林带绕入校园。'},
  {key:'south-1',name:'南一门',area:'南侧校道',x:-202,z:-861,a:PI+.44,span:15,depth:31,
    at:[0,1.65,-2],eye:[8,8,27],walk:[2.84,15],look:-.018,time:907,
    text:'从中央岗亭右侧穿过南一门，沿坡道走向校内路口。'},
  {key:'south-2',name:'南二门',area:'南侧校道',x:-714,z:-751,a:PI-.12,span:17,depth:32,
    at:[0,1.4,-1],eye:[-4,8,26],walk:[0,14],look:.07,time:912,
    text:'经过右侧蓝顶门房，顺着坡道向下走到校园环路。'}
]
function gateXZ(g,u,v){
  u+=g.axis??0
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
    const across=abs(u*cos(g.a)-v*sin(g.a)-(g.axis??0))
    if(g.key==='east'&&d<=-15)return d>=eastSections[0][0]&&across<13
    return d> -15&&d<g.depth&&across<g.span
  })
}
// The two south entrances face the same divided street. Trace both carriageways
// and the planted median from the same curve, including the bend between them.
const southernMedian=[]
function southernStreet(){
  const edge=southernFootway.filter(([x,z])=>x>=-1482&&x<=1440&&z< -600)
  const centre=edge.map(([x,z],i)=>{
    const [a,b]=edge[max(0,i-1)],[c,d]=edge[min(edge.length-1,i+1)]
    const r=6.2/hypot(c-a,d-b)
    return V(x+(d-b)*r,0,z-(c-a)*r)
  })
  const curve=new T.CatmullRomCurve3(centre)
  const pts=curve.getSpacedPoints(Math.ceil(curve.getLength()/4))
  const first=pts.findIndex(p=>p.x>=-944),last=pts.findIndex(p=>p.x>=0)
  pave(pts.slice(0,first+1),14,true)
  pave(pts.slice(last),14,true)
  const run=pts.slice(first,last+1)
  const offset=s=>run.map((p,i)=>{
    const a=run[max(0,i-1)],b=run[min(i+1,run.length-1)]
    const t=smooth(0,25,min(i,run.length-1-i))
    const h=(s*3.5+t*(2.8+s*2.5))/hypot(b.x-a.x,b.z-a.z)
    return V(p.x+(b.z-a.z)*h,0,p.z-(b.x-a.x)*h)
  })
  for(const s of sides)pave(offset(s),7,true,ground,true)
  const mid=offset(0)
  for(let i=1;i<mid.length;i++){
    if(!campusGates.slice(3).some(g=>hypot(g.x-mid[i].x,g.z-mid[i].z)<53))continue
    for(let j=0;j<3;j++)southernMedian.push(mid[i-1].clone().lerp(mid[i],j/3))
  }
}
// A shared set of transverse sections for asphalt, kerbs and the paved
// shoulders. The first and last rows overlap the adjoining street slightly.
// Columns: local depth, lane centre, asphalt half width, total half width.
function gateDrive(g,rows){
  const at=(x,z,h)=>{
    const [a,b]=gateXZ(g,x,z)
    return [a,ground(a,b)+h,b]
  }
  let prev
  for(const [v,u,half,edge] of rows){
    const h=(v===rows[0][0]||v===rows.at(-1)[0]) ? .05 : .154
    const deck=Array.from({length:7},(_,i)=>at(u+(i-3)*half/3,v,h))
    if(prev){
      const {z,x,w,r}=prev
      gateAsphalt(prev.deck,deck,rows,z,v)
      if(edge>half||r>w)for(const s of sides){
        const l=x+s*w,b=u+s*half
        const a=at(l,z,.212),c=at(b,v,.212)
        stoneBand(0xa99985,at(l,z,.04),a,c,at(b,v,.04),-2.11,-2,z,v)
        stoneBand(0xc6b498,a,at(x+s*r,z,.21),at(u+s*edge,v,.21),c,0,r-w,z,v)
      }
    }
    prev={z:v,x:u,w:half,r:edge,deck}
  }
}
// Normalise lane coordinates for tyre wear without drawing a dashed line
// through the open forecourt. Walking uses these same triangles.
function gateAsphalt(from,to,route,v,z){
  for(let i=0;i<6;i++){
    const u=(i-3)*.9
    asphaltTriangle(from[i],from[i+1],to[i+1],route)
    asphaltTriangle(from[i],to[i+1],to[i],route)
    for(const [x,t] of [[u,v],[u+.9,v],[u+.9,z],[u,v],[u+.9,z],[u,z]])roadProfile.push(x,2.7,t,0)
  }
}
function gatePaths(){
  const [north,east,west,one,two]=campusGates
  const line=(g,pts,w)=>path(pts.map(p=>gateXZ(g,...p)),w)
  line(north,[[0,-19],[0,-13],[0,-8]],28)
  line(west,[[0,-53],[0,-26],[0,-6],[0,1]],22)
  southernStreet()
  path([[588,-1062],[648,-849],[819,-243],[829,-207],[1004,413],[1054,610]],15,true)
  // West: through traffic turns past the ends of the pedestrian square.
  gateDrive(west,[[.65,0,10.9,11.6],[2.6,-.45,12.4,14.1],[5,-1.9,15.8,16.5],
    [7.5,-2.5,19.6,19.6],[10,-2,21,21],[13,-2,22,22],[17,-2,22,22],[21,-2,22,22]])
  gateDrive(one,[[-21,3.8,4,4],[-19,2.7,5.4,5.4],[-17,1.55,6,7],[-12,0,6.4,8],[-7,0,6.3,8],
    [-2,0,6.3,9],[2,0,6.5,10],[5,0,7.2,14],[7,0,8.8,14],[9,0,11.5,11.5],
    [11,0,13.7,13.7],[15,0,14,14],[18,0,13,13],[21,0,12,12],[24,0,12,12]])
  gateDrive(two,[[-19,-1.5,4,4],[-16,-.95,4.6,4.6],[-15,-.82,4.7,6],[-11,-.3,4.9,6.6],[-6,0,4.7,6.6],
    [-1,.45,4.4,7],[4,.65,4.7,10],[7,.85,5.2,11.5],[10,1,6.8,13],
    [11.8,1.1,8.4,13.5],[12.1,1.12,9.1,9.1],[15,1.2,12,12],[18,1.4,13.5,13.5],
    [22,1.5,13.5,13.5],[26,1.5,13.5,13.5]])
  // The outside road passes beyond the split entrance, not through it.
  path([[-1304,-551],gateXZ(east,-86,42),gateXZ(east,0,42),gateXZ(east,86,42),
    [-1118,-152],[-1062,-35],[-967,4],[-776,35],[-606,113]],17,true)
  eastForecourt(east)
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
// Place each painted bar on the local road triangles, including the crowns.
function gateCrossing(g,u,v,width,count){
  const point=(x,z)=>{
    const [a,b]=gateXZ(g,x,z)
    return [a,roadFloor(a,b,ground(a,b))+.023,b]
  }
  for(let j=0;j<count;j++){
    const z=v+(j-(count-1)/2)*.86
    for(let k=0;k<4;k++){
      const x=u+width*(k/4-.5),b=x+width/4
      quad(0xe6e2d4,point(x,z-.21),point(x,z+.21),point(b,z+.21),point(b,z-.21))
    }
  }
}
// Booth extents, centres and recesses are estimated separately for each
// entrance. The second south gate has a larger, blue-roofed right shelter.
function sideGates(){
  southernMedian.forEach(({x,z},i)=>{
    if(roadFloor(x,z)===-Infinity)
      campusPlants.shrub(x,ground(x,z)+.54,z,1.18,rgb(i%6?0x557437:0x798b44))
  })
  for(const g of campusGates.slice(2)){
    const west=g.key==='west',one=g.key==='south-1'
    if(!west)gateCrossing(g,one?8.75:-6.85,one?13.24:15.78,one?5.52:4.42,8)
    frame(g.x,g.z,g.a,()=>{
      const base=(x,v=0)=>ground(...world(x,v))+.12
      function booth(x,z,w,d,roof){
        const y=base(x,z)
        gateBooth(x,z,w,d,y)
        if(roof){
          box(roof,x,y+3.24,z,w+1.15,.145,d+1.2,0,casing)
          const n=Math.ceil((w+1)/.29)
          for(let i=0;i<n;i++)
            box(0x87a5bb,x+(w+1)*((i+.5)/n-.5),y+3.322,z,.041,.046,d+1.13,0,casing)
        }
      }
      if(west){
        booth(-14.05,-1.56,3.96,5.1)
        booth(14.47,-2.22,3.57,3.51)
        booth(4.13,4.52,3.57,2.75)
      }else if(one){
        booth(-8.7,.24,3.84,2.48)
        booth(8.88,-1.24,3.73,2.42)
        booth(0,.84,2.34,2.21)
      }else{
        booth(-8.28,6.28,2.42,2.62)
        booth(8.68,1.51,4.36,3.85,0x527b96)
        // The small walled yard lies behind the near-side booth.
        for(const x of [-17.24,-9.81])box(coping,x,base(x)+.57,0,.36,1.64,4.2,0,stoneFinish)
        box(coping,-13.52,base(-13.52,-2)+.61,-2,7.8,1.3,.42,0,stoneFinish)
        mark(-13.52,0,7.85,4.2)
        for(const x of [-16,-14,-12])hedge(x,base(x,-.94),-.94,.84)
      }
      for(const s of sides){
        const u=s*(west?10.14:one?6.35:5.92)
        const v=west?1.68+s*.93:one?.91:4.19
        gatePost(u,base(u,v),v,.87,2.59)
        const x=u-s*1.28
        foldingGate(x,base(x,v),v,1.46,7)
        // Keep the west vehicle lanes outside the pedestrian gate clear.
        const start=west?(s>0?26.8:16.1):one?10.6:s>0?11.34:17.34
        const panels=west?(s>0?4:2):one?7:5
        for(let k=0;k<panels;k++){
          const b=s*(start+1.125+k*2.25),y=base(b)
          mark(b,0,2.25,.59)
          box(0x995638,b,y+.43,0,2.31,1.47,.59,0,masonry)
          box(coping,b,y+1.21,0,2.33,.14,.71,0,stoneFinish)
          for(let j=-3;j<=3;j++)box(iron,b+j*.31,y+1.65,0,.041,.95,.04)
          box(iron,b,y+2,0,2.32,.05,.05)
        }
        for(let j=0;j<6;j++){
          const b=s*((west?16.8:13.6)+1.06*cos(j)),z=west?5.5-j*6.1:1.64-j*5.3
          if(west&&s>0&&z> -12)continue
          tree(b,z,8.45+cos(j),j===1?'pine':'elm',ground(...world(b,z)))
        }
      }
    })
  }
}
// Trace the flared approach as a single junction. Each station gives local
// depth, outer asphalt edge, extent of the paved apron and inner island edge.
// The narrow median inside the gate and the wide forecourt outside share this profile.
const eastSections=[
  [-54,4,5],[-50,4.7,7],[-47,5.8,8.2],[-45,6.42,8.9,0],
  [-44.4,6.7,9,1.85],[-43.5,6.95,9.2,2.67],[-42,7,9.5,3],
  [-38,7,9.5,3],[-34,7,9.5,3],[-30,7,9.5,3],[-26,7,9.5,3],
  [-24,7,9.5,3],[-22.5,7,9.5,2.67],[-21.6,7,9.5,1.85],[-21,7,9.5,0],
  [-18,7,10.1],[-14,7,11.4],[-11,7,12.2],[-9,7.1,16],[-6,7.3,17],[-3,7.5,21],[-1,7.6,26],
  [2,7.75,34],[5,8.35,39],[7,9.6,42],[9,11.7,44],[11,15,45],
  [12.5,18.6,46],[14,21.4,46],[16,24,46],[17.5,25.45,46,11],
  [17.8,25.7,46,14],[18.45,26.3,46,16.4],[19.6,27.2,46,18.9],
  [21,28.15,46,20.9],[23,29.35,46,22.95],[25,30.25,46,24.42],
  [27,31,46,25.43],[29,31.85,46,26.05],[31,33.1,46,26.26],
  [32,34.4,46,26.15],[33,36.15,46,25.8],[34.8,40,46,24.5]
]
function eastForecourt(g){
  const point=(u,v,h)=>{
    const [x,z]=gateXZ(g,u,v)
    return [x,ground(x,z)+h,z]
  }
  // Sample across the slope as well as along it. Maintain the same slab
  // joints from street to booth, including at the curved kerbs.
  function paving(v,z,a,b,c,d){
    const n=Math.ceil(max(b-a,d-c)/2)
    for(let i=0;i<n;i++){
      const x=mix(a,b,i/n),y=mix(a,b,(i+1)/n)
      const l=mix(c,d,i/n),r=mix(c,d,(i+1)/n)
      const corners=[point(x,v,.21),point(l,z,.21),point(y,v,.21),
        point(y,v,.21),point(l,z,.21),point(r,z,.21)]
      for(const p of corners){
        pavementPos.push(...p);pavementColors.push(.50,.43,.34)
      }
      pavementUV.push(x+48,v,l+48,z,y+48,v,y+48,v,l+48,z,r+48,z)
    }
  }
  function kerb(x,v,u,z,side){
    const a=point(x,v,.212),b=point(u,z,.212)
    const length=hypot(u-x,z-v)
    stoneBand(0xb5ad9f,point(x,v,.05),a,b,point(u,z,.05),-2.11,-2,v,v+length)
    stoneBand(0xd2cabc,a,point(x+side*.23,v,.218),point(u+side*.23,z,.218),b,-2,-1.77,v,v+length)
  }
  for(let j=1;j<eastSections.length;j++){
    const [v,w,edge,inner]=eastSections[j-1],[z,b,end,next]=eastSections[j]
    const split=inner!==undefined&&next!==undefined
    for(const s of sides){
      const l=split?inner:0,r=split?next:0
      // Match the open ends of the campus road and the outer street.
      const row=(t,p,q)=>Array.from({length:7},(_,k)=>{
        const x=mix(p,q,k/6),h=t===eastSections[0][0]?.12-.009*x:t===34.8?.025:.135
        return point(s*x,t,h)
      })
      const from=row(v,l,w),to=row(z,r,b)
      gateAsphalt(from,to,eastSections,v,z)
      kerb(s*w,v,s*b,z,s)
      paving(v,z,s>0?w:-edge,s>0?edge:-w,s>0?b:-end,s>0?end:-b)
      if(split)kerb(s*l,v,s*r,z,-s)
    }
    if(split&&v>0)paving(v,z,-inner,inner,-next,next)
  }
  const [v,,,nose]=eastSections.find(row=>row[0]>0&&row.length===4)
  const a=point(-nose,v,.214),b=point(nose,v,.214)
  stoneBand(0xb5ad9f,point(-nose,v,.08),a,b,point(nose,v,.08),-2.11,-2,0,nose*2)
  stoneBand(0xd2cabc,a,point(-nose,v+.22,.218),point(nose,v+.22,.218),b,-2,-1.78,0,nose*2)
}
function eastFloorAt(x,z,y){
  const g=campusGates[1],dx=x-g.x,dz=z-g.z
  if(abs(dx)>63||abs(dz)>63)return y
  const u=abs(dx*cos(g.a)-dz*sin(g.a)-g.axis),v=dx*sin(g.a)+dz*cos(g.a)
  if(v<eastSections[0][0]||v>34.8)return y
  const i=eastSections.findIndex(row=>row[0]>=v)
  if(i<1)return y
  const [a,w,e,l]=eastSections[i-1],[b,r,f,m]=eastSections[i],t=(v-a)/(b-a)
  if(u>mix(e,f,t)||u<mix(w,r,t)&&(l===undefined||m===undefined||u>mix(l,m,t)))return y
  return max(y,ground(x,z)+.21)
}
// The narrow horizontal feature sits at the back of the paved island.
// Integrate the inset lettering into the granite so it cannot float or clip
// through the face when approached from the side.
function eastTablet(){
  const lettering=texture(2560,480,(ctx,w,h)=>{
    ctx.font='bold 326px "STKaiti","KaiTi","AR PL UKai CN","Noto Serif CJK SC",serif'
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='white'
    Array.from('云南大学').forEach((ch,i)=>ctx.fillText(ch,w/2+(i-1.5)*524,h*.49))
  })
  const granite=dressedStone.clone()
  granite.onBeforeCompile=shader=>{
    dressedStone.onBeforeCompile(shader)
    shader.uniforms.inscription={value:lettering}
    shader.uniforms.wash=facadeLight
    shader.vertexShader='varying vec3 tabletP;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      tabletP=position;`)
    shader.fragmentShader='varying vec3 tabletP; uniform sampler2D inscription; uniform float wash;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 titleUV=tabletP.xy+.5;
        float front=step(.49,tabletP.z);
        float ink=texture2D(inscription,titleUV).a*front;
        vec2 bevel=vec2(.0008,-.004);
        float cut=(texture2D(inscription,titleUV+bevel).a-texture2D(inscription,titleUV-bevel).a)*front;
      `).replace('#include <normal_fragment_maps>',`
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.335,.013,.008),ink)*clamp(1.+cut*.68,.32,1.6);
        #include <normal_fragment_maps>
      `).replace('#include <opaque_fragment>',`
        float x=10.4*tabletP.x,y=1.95*titleUV.y;
        float lampOffset=mod(x,2.13)-1.065;
        float flood=exp(-lampOffset*lampOffset/(.25+.57*y));
        outgoingLight+=diffuseColor.rgb*wash*front*vec3(1.34,.94,.59)*(.27+flood)/(1.+.47*y*y);
        #include <opaque_fragment>`)
  }
  frame(0,20.65,0,()=>{
    mark(0,0,10.96,1.8)
    cutBlock(0x888075,0,.325,0,11.08,.32,1.8)
    cutBlock(0x5b544e,0,.565,0,10.78,.19,1.36)
    cutBlock(0xd3bca1,0,1.63,0,10.4,1.95,.86,0,granite)
    shade(0,.175,0,16,4.7)
    for(const x of [-3.195,-1.065,1.065,3.195]){
      box(iron,x,.487,.681,.44,.04,.15,0,casing)
      box(ivory,x,.51,.681,.35,.017,.1,0,lightMat)
      warmPool(x,.3,1.06,2.9,1.46)
    }
  })
}
// The two clipped beds share their curved edge with the asphalt. A sinuous
// light-green strip runs through each darker planting, mirrored across the axis.
function eastParterres(){
  const rows=eastSections.filter(([v,,,x])=>x!==undefined&&v>0&&v<=31)
  for(const s of sides){
    const bed=(x,v,h)=>[s*x,ground(...world(s*x,v))+h,v]
    const rim=(a,b)=>{
      const [x,y,z]=a,[u,h,v]=b
      beam(0xc9bca8,a,b,.19,.14)
      quad(0x888174,[x,y-.32,z],[u,h-.32,v],b,a)
    }
    for(let i=2;i<rows.length;i++){
      const [v,,,r]=rows[i-1],[z,,,w]=rows[i]
      const a=bed(11.2,v,.36),b=bed(r-.37,v,.36),c=bed(w-.37,z,.36),d=bed(11.2,z,.36)
      quad(0x40522a,a,b,c,d)
      rim(a,d);rim(b,c)
      if(i===2)rim(a,b)
      if(i===rows.length-1)rim(c,d)
      mark(s*(11.2+r-.37)/2,(z+v)/2,r-.37-11.2,z-v)
    }
    for(let j=0;j<14;j++){
      const v=18.4+.92*j,i=rows.findIndex(row=>row[0]>=v)
      const [a,,,l]=rows[i-1],[b,,,r]=rows[i]
      const edge=mix(l,r,(v-a)/(b-a))-.73
      for(let x=11.79+.41*(j%2);x<edge;x+=.98){
        const z=v+.085*sin(x*4),stripe=abs(z-24.9-2.23*sin(.51*x-3.43))
        const radius=.77+.09*sin(x*5+z)
        const tint=stripe<1.05||z<19.42?0xacc556:stripe<1.58?0x738936:0x386331
        const [u,y,t]=bed(x,z,.68+.055*cos(3*x+z)+(stripe<1.05?.17:0))
        campusPlants.shrub(u,y,t,radius,rgb(tint))
      }
    }
  }
}
function eastMedian(){
  // A second, much narrower island divides the avenue inside the gate.
  mark(0,-33,5.9,19)
  for(const z of [-43.5,-22.5])mark(0,z,4.4,2.95)
  for(let j=0;j<16;j++){
    const z=-43.55+1.41*j
    for(const x of [-1.78,0,1.78]){
      const u=x*(j===0||j===15?.52:1)
      campusPlants.shrub(u,ground(...world(u,z))+.52,z,1.09,rgb(j%5?0x456935:0x64803d))
    }
  }
  for(const z of [-40,-33,-26])tree(0,z,6.6,'elm',ground(...world(0,z)))
  for(const s of sides)for(let j=0;j<6;j++){
    const x=s*12.4,z=-17.2-j*6.7
    tree(x,z,9.2+cos(j*2),'elm',ground(...world(x,z)))
  }
}
function eastWing(s){
  // Elliptical returns, with a continuous stone sill and slightly projecting
  // ends. The outer edge backs onto the tree belt, leaving the apron open.
  const arc=t=>[s*(14.48+34*sin(.903*t)),-1.64+31.8*(1-cos(.903*t))]
  for(let i=0;i<20;i++){
    const [x,z]=arc(i/20),[u,v]=arc((i+1)/20)
    const w=hypot(u-x,v-z),a=Math.atan2(s*(z-v),s*(u-x))
    frame((x+u)/2,(z+v)/2,a,()=>{
      const y=ground(...world(0,0)),h=3.67
      box(0xa6634c,0,y+1.91,0,w+.05,3.48,1.22,0,masonry)
      box(0x9b9081,0,y+.44,0,w+.08,.91,1.53,0,stoneFinish)
      box(0xdbccb2,0,y+.96,0,w+.08,.16,1.59,0,stoneFinish)
      box(0x785341,0,y+h-.29,0,w+.09,.14,1.36)
      box(0xe6d4b8,0,y+h-.09,0,w+.1,.26,1.57,0,stoneFinish)
      box(0x998673,0,y+h+.12,0,w+.11,.16,1.79,0,stoneFinish)
      mark(0,0,w,1.53)
      // Recessed bed and low edge along the foot of the curved wing.
      box(0x776244,0,y+.29,1.91,w+.06,.28,2.34)
      box(0xc6b69c,0,y+.33,3.02,w+.02,.32,.29,0,stoneFinish)
      mark(0,1.96,w,2.12)
      for(const dx of [-.36,.35])campusPlants.shrub(dx,y+.68,1.94,.83,rgb(i%7===3?0x948642:0x576533))
      if(i%5===0){
        box(0xe1ccb0,-s*w/2,y+2,0,.32,3.54,1.49,0,stoneFinish)
        box(0xae9b85,-s*w/2,y+3.68,0,.48,.2,1.75,0,stoneFinish)
      }
    })
  }
  for(const t of [0,1]){
    const [u,v]=arc(t)
    frame(u,v,-s*t*.83,()=>{
      const y=ground(...world(0,0))
      gatePost(0,y,0,1.95,4.1)
      for(const h of [.96,3.65,3.96])box(0xe0ceb0,0,y+h,0,2.09,.15,2.1,0,stoneFinish)
      box(0xd6c4a8,0,y+2.29,.99,1.12,2.18,.11,0,stoneFinish)
      box(0x927f6a,0,y+2.29,1.05,.91,1.95,.05,0,stoneFinish)
    })
  }
  for(let j=0;j<6;j++){
    const [x,z]=arc((j+.4)/6)
    tree(x,z-6.8,8.7+1.4*sin(j),'elm',ground(...world(x,z-6.8)))
  }
  // Step the wall down at the side entrance, with the planting against
  // the back edge of the return rather than across the pedestrian paving.
  const [x,z]=arc(1)
  frame(x,z,-s*1.17,()=>{
    for(let i=0;i<3;i++){
      const u=s*(2.03+2.12*i),y=ground(...world(u,0)),h=2.65-.68*i
      box(0xb57054,u,y+h*.5,0,2.12,h,1.05,0,masonry)
      box(0xb4a795,u,y+.35,0,2.12,.7,1.25,0,stoneFinish)
      box(0xe1ceb0,u,y+h,0,2.14,.19,1.3,0,stoneFinish)
      mark(u,0,2.12,1.26)
      for(const d of [-.53,.53])hedge(u+d,y+.07,-1.44,.92)
    }
  })
}
function eastPassage(){
  // A deep pedestrian roof to the right of the central booth, open at both ends.
  const metal=0x485254
  for(const x of [9.04,13.12])for(const v of [-4.55,.55,5.65]){
    box(metal,x,1.86,v,.15,3.43,.16,0,casing)
    box(0x77736b,x,.44,v,.28,.54,.31,0,stoneFinish)
    mark(x,v,.22,.22)
    for(const s of sides)beam(metal,[x,2.81,v],[x,3.51,v+s*.68],.095)
  }
  box(metal,11.08,3.57,.55,4.63,.21,12.12,0,casing)
  box(0xc4c4bb,11.08,3.7,.55,4.75,.095,12.25,0,casing)
  for(let j=0;j<16;j++)box(0xe1ded4,8.83+.3*j,3.77,.55,.052,.06,12.21,0,casing)
  for(const v of [-4.4,-1.1,2.2,5.5]){
    box(metal,11.08,3.41,v,4.49,.18,.14,0,casing)
    box(ivory,11.08,3.31,v,1.38,.03,.11,0,lightMat)
    warmPool(11.08,.218,v,4.2,4.7)
  }
  for(const x of [9.04,11.08,13.12]){
    box(0x758087,x,.75,.3,.32,1.08,1.92,0,casing)
    box(0x253336,x,1.29,.3,.34,.073,1.95,0,casing)
    box(metal,x,1.51,.83,.09,.51,.09,0,casing)
    box(0x1d2a32,x,1.82,.83,.25,.33,.09,0,casing)
    box(0xa3e6bd,x,1.31,1.29,.21,.046,.018,0,lightMat)
    mark(x,.3,.32,1.92)
  }
  for(const x of [9.04,13.12])for(const s of sides){
    for(const y of [.61,1.23])beam(metal,[x,y,.5+s],[x,y,.5+5.1*s],.053)
    for(let j=0;j<4;j++)post(metal,x,.72,.5+s*(1.37+1.08*j),.031,1.03)
    mark(x,.5+3*s,.13,4.23)
  }
}
function eastGate(){
  const g=campusGates[1]
  frame(...gateXZ(g,0,0),g.a,()=>{
    eastParterres();eastTablet();eastMedian()
    for(const s of sides)eastWing(s)
    gateBooth(-11.75,-6.32,6.81,4.51,.21)
    eastPassage()
    // The centre booth stands forward of the masonry returns. The divider
    // tapers at the campus end, leaving a clear lane on either side.
    box(0xaaa599,0,.19,1.03,3.5,.24,11.35,0,stoneFinish)
    mark(0,1.03,3.5,11.35)
    gateBooth(0,3.64,2.71,3.64,.31)
    for(let i=0;i<5;i++)hedge(0,.31,-3.99+i*1.18,.79)
    for(const s of sides){
      foldingGate(s*6.94,.17,-1.83,1.4,8)
      const v=s>0?-.27:4.27
      box(0x283036,s*1.97,.75,v,.39,1.23,.39,0,casing)
      box(0xe26f24,s*1.97,1.13,v+.206,.29,.21,.025,0,casing)
      box(0x424543,s*1.97,1.38,v,.45,.1,.46,0,casing)
      for(let k=0;k<9;k++){
        box(k%2?0xf6f2e8:0xbf3425,s*(2.34+k*.57),1.13,v,.57,.115,.07,0,casing)
      }
      mark(s*4.59,v,5.45,.24)
      for(let j=0;j<5;j++)box(ivory,s*(2.63+j*.91),.146,v+1.24,.48,.014,1.42)
      // Wing lighting is local to the outer pavement, clear of the bend.
      const x=s*38,z=22
      lamp(x,ground(...world(x,z))+.21,z)
    }
  })
}
function eastVisitors(){
  // Standing pairs give the two wings a scale reference without obstructing
  // the through route or scheduling animation when the scene is idle.
  const g=campusGates[1]
  for(const [u,v,yaw] of [[-8.18,24.7,1.29],[-6.93,25.07,-1.92],[16.8,6.4,1.84],[18.1,6.08,-1.17]]){
    const [x,z]=gateXZ(g,u,v)
    pedestrian(x,floorAt(x,z),z,g.a+yaw,'chatting')
  }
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
        if(!outer){
          box(iron,0,y+1.97,-.04,1.24,.074,.071,0,casing)
          box(iron,0,y+1.47,-.04,.056,2.1,.062,0,casing)
          for(const s of sides){
            beam(iron,[0,y+1.98,-.046],[s*.427,y+2.407,-.046],.043)
            box(iron,s*.31,y+.74,-.049,.62,.092,.04,0,casing)
            box(0xc1b393,s*.092,y+1.26,.017,.034,.33,.044,0,casing)
          }
        }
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
// Project a single lettering mask across all eight sloped slabs. Sampling
// neighbouring strokes gives the bronze edges a highlight and a short shadow.
const northLetters=texture(2304,352,(ctx,w,h)=>{
  ctx.font='bold 241px "STKaiti","KaiTi","AR PL UKai CN","Noto Serif CJK SC",serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  Array.from('云南大学').forEach((ch,i)=>ctx.fillText(ch,w/2+(i-1.5)*408,h*.485))
})
const inscriptionStone=dressedStone.clone()
inscriptionStone.onBeforeCompile=shader=>{
  dressedStone.onBeforeCompile(shader)
  shader.uniforms.wash=facadeLight
  shader.uniforms.letters={value:northLetters}
  shader.vertexShader='varying vec3 plaqueP;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    plaqueP=(instanceMatrix*vec4(position,1.)).xyz;`)
  shader.fragmentShader='varying vec3 plaqueP; uniform float wash; uniform sampler2D letters;\n'+shader.fragmentShader
  .replace('#include <lights_physical_fragment>',`
    vec2 st=vec2(plaqueP.x/12.64,(plaqueP.y+27.395)/1.84)+.5;
    float face=step(470.55,plaqueP.z);
    float ink=texture2D(letters,st).a*face;
    vec2 edgeUV=vec2(.0013,-.009);
    float rim=texture2D(letters,st+edgeUV).a-texture2D(letters,st-edgeUV).a;
    float shade=texture2D(letters,st-3.*edgeUV).a*face;
    vec3 bronze=vec3(.096,.049,.022)+vec3(.67,.46,.24)*max(rim,0.);
    diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.68*shade),bronze,ink);
    roughnessFactor=mix(roughnessFactor*.68,.29,ink);
    metalnessFactor=.48*ink;
    #include <lights_physical_fragment>
  `).replace('#include <opaque_fragment>',`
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
    gateCrossing(campusGates[0],s*36,s<0?-24.75:-24.1,5.1,12)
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
    // Staggered gatehouses, with the deeper canopy on the right.
    const x=s<0?-40.3:39.55,z=s<0?469:475.55
    const w=s<0?6.1:8.3,d=s<0?8.45:11.38
    gateBooth(x,z,4.06,4.72,y)
    // The inner corner steps around the right-hand tower.
    if(s>0){
      box(0xccc6bc,x+1,y+3.31,z,w-2,.21,d,0,casing)
      box(0xccc6bc,x-w/2+1,y+3.31,z+2.7,2,.21,d-5.4,0,casing)
    }else box(0xccc6bc,x,y+3.31,z,w,.21,d,0,casing)
    for(const end of sides)for(const edge of sides){
      if(s>0&&end<0&&edge<0)continue
      const u=x+end*(w/2-.5),v=z+edge*(d/2-.49)
      box(iron,u,y+1.55,v,.15,3.38,.15,0,casing)
      mark(u,v,.15,.15)
    }
    foldingGate(s*7.66,y,451,5.4,12)
    northParterre(s,y)
    // Keep the shuttle platform clear behind the left-hand planting.
    const edge=[[15,440],[41.6,440],[41.6,463],[34,463],[32,458],[28,453],[22,449],[15,447]]
    const rim=edge.map(([u,v])=>[s*u,v])
    const top=([u,v])=>[u,y+.11,v]
    for(let j=1;j<rim.length-1;j++){
      triangle(0x5b7838,top(rim[1]),top(rim[j+1]),top(rim[(j+2)%rim.length]))
    }
    northBedRim(rim,y,1.25)
    for(let j=0;j<9;j++){
      const z=433.5+j*1.25
      hedge(s*12.3,y,z,.78)
      hedge(s*30,y,z,.88)
    }
    for(let j=0;j<4;j++)tree(s*(17.3+5.36*j),439,7.7+cos(j),'elm',y)
    for(let j=0;j<5;j++)tree(s*28,409-7.9*j,8.5,'elm',y)
    for(let j=0;j<4;j++)lamp(s*36.6,y,480+10*j)
  }
  // Palms rise behind the arcades on the campus side of the gate.
  for(const [x,z,scale,turn] of [[-36,454,1.88,.9],[-34,445,1.88,.6],[-26,444,1.68,2.2],[-18,444,1.83,4.1],
    [18,435,1.73,.9],[25,434.5,1.78,3.3],[34,443,1.94,5.2],[37,453,1.8,3.1]]){
    qinghePlants.add('palm',x,z>440?y+.1:ground(x,z),z,scale,turn)
    mark(x,z,.31*scale,.31*scale)
  }
  // Sloped, panelled red stone monument with simulated bronze relief.
  northMonumentBed(y)
  cutBlock(0x692b31,0,y+.41,470,12.8,.36,1.92)
  for(let j=0;j<8;j++){
    const x=(j-3.5)*1.58
    cutBlock(j%3===0?0x933d44:0x8d3941,x,y+1.33,470,1.577,1.86,1.48,-.143,inscriptionStone)
  }
  for(const x of [-4.6,-1.53,1.53,4.6]){
    box(iron,x,y+.29,472.06,.42,.19,.26,0,casing)
    box(ivory,x,y+.392,472.06,.36,.021,.17,0,lightMat)
    warmPool(x,y+.24,472.03,4.15,1.36)
  }
}

function northBedRim(outline,y,spacing){
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length]
    const length=hypot(u-x,v-z),count=Math.ceil(length/spacing),yaw=Math.atan2(x-u,z-v)
    for(let j=0;j<count;j++){
      const t=(j+.5)/count
      box((i+j)%3===0?0xc6baa7:0xb9ae9c,mix(x,u,t),y+.092,mix(z,v,t),
        .22,.19,length/count-.012,yaw,stoneFinish)
    }
  }
}

function northParterre(s,y){
  // The outer green band follows the arcade. The yellow band widens toward
  // the paved forecourt, with both ends a short distance from the towers.
  const at=(t,r)=>{
    const a=mix(.095,1.43,t)
    const inner=.64-.30*sin(PI*t)**.9-.045*t
    const reach=mix(inner,1,r)
    return [s*(15.45+15.45*reach*sin(a)),469.38-17.17*reach*cos(a)]
  }
  const line=(t,r)=>{const [x,z]=at(t,r);return [x,y+.147,z]}
  const outer=[],inner=[],segments=18
  for(let i=0;i<=segments;i++){
    const t=i/segments
    outer.push(at(t,1));inner.push(at(t,0))
    if(i===segments)continue
    const next=(i+1)/segments
    quad(i%3===0?0xb5a735:0xbdae39,line(t,0),line(next,0),line(next,.60),line(t,.60))
    quad(i%3===0?0x557435:0x5a7e32,line(t,.60),line(next,.60),line(next,1),line(t,1))
    const [x,z]=at((t+next)/2,0),[u,v]=at((t+next)/2,1)
    const [a,b]=at(t,.56),[c,d]=at(next,.56)
    frame((x+u)/2,(z+v)/2,Math.atan2(u-x,v-z),()=>{
      mark(0,0,hypot(c-a,d-b),hypot(u-x,v-z))
    })
  }
  northBedRim(outer.concat(inner.reverse()),y,.95)
  for(let j=0;j<24;j++){
    for(let row=0;row<6;row++){
      const t=(j+.36+.23*(row%2))/24
      const r=.082+.166*row+.024*sin(j*3.11+row)
      const [x,z]=at(t,r)
      const tint=row<3?(j%3===0?0xe4ca3f:0xffdc36):(j%3===0?0x73933a:0x547833)
      campusPlants.shrub(x,y+.25,z,.55+.25*sin(PI*t)+.05*cos(j*2.4+row),rgb(tint))
    }
  }
}

function northMonumentBed(y){
  const width=6.92,back=467.25,front=472.16,half=4.60,bulge=2.08,steps=24
  const arc=t=>[-half+2*half*t,front+bulge*sin(PI*t)]
  const top=(x,z)=>[x,y+.151,z]
  const turf=0x58743b
  quad(turf,top(-width,back),top(width,back),top(width,front),top(-width,front))
  const outline=[[-width,back],[width,back],[width,front]]
  for(let i=0;i<=steps;i++){
    const [x,z]=arc(1-i/steps)
    outline.push([x,z])
    if(i){
      const [u,v]=outline[outline.length-2]
      triangle(turf,top(0,front),top(u,v),top(x,z))
    }
  }
  outline.push([-width,front])
  northBedRim(outline,y,.49)
  mark(0,(back+front)/2,width*2,front-back)
  for(let j=0;j<8;j++){
    const x=(j-3.5)*half/4
    const l=bulge*sin(PI*(.5+abs(x)/2/half))
    mark(x,front+l/2,half/4,l)
  }
  for(let j=0;j<20;j++){
    const x=(j-9.5)*.638
    campusPlants.shrub(x,y+.235,471.59+.12*cos(j*1.97),.37,rgb(j%3===0?0x667835:0x57763c))
  }
  for(let j=0;j<22;j++){
    const t=(j+.5)/22,[x,z]=arc(t)
    campusPlants.shrub(x,y+.225,z-.42,.29,rgb(j%3===0?0xa59847:0x75943d))
  }
}
