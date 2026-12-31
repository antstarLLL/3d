const brick=0xc97454, darkBrick=0xac553c, sandstone=0xe3b68d, plaster=0xf7e5cb, ivory=0xfff3da, granite=0xbdb6a6,
      roofRed=0xc35739, coping=0xe4ceb1, paving=0xe1d3be,glassBlue=0x35556a,iron=0x34494b
const sides=[-1,1]
function roof(x,y,z,w,d,rise,color=roofRed,inset){
  const e=.56
  box(plaster,x,y-.13,z,w+e*2,.48,d+e*2)
  box(color===roofRed?0x823e2f:0x333d48,x,y+.15,z,w+e*2,.25,d+e*2)
  const k=inset??(min(w,d)/2+e)*.82
  tiledRoof(x,y,z,w/2+e,d/2+e,rise,color,k)
  for(let i=0;i<4;i++)frame(x,z,i*PI/2,()=>{
    const a=(i%2?d:w)/2+e,b=(i%2?w:d)/2+e
    const p=[-a,y+.31,b],u=[a-k,y+rise+.04,b-k],v=[-a+k,y+rise+.04,b-k]
    ridgeTiles(p,v,color)
    ridgeTiles(u,v,color)
  })
  const m=k*2
  box(color,x,y+rise-.07,z,w+1.12-m,.15,d+1.12-m)
}
function arch(x,y,z,r,t,d,c=ivory){
  for(let j=0;j<12;j++){
    const a=(j+.5)*PI/12
    part('box',c,x+cos(a)*(r+t/2),y+sin(a)*(r+t/2),z,t,(r+t)*.269,d,0,matte,0,a)
  }
}
function column(x,y,z,h,r){
  post(ivory,x,y+h*.51,z,r,h*.88)
  for(const [f,s,l] of [[.035,1.44,.07],[.09,1.21,.04],[.90,1.14,.028],[.938,1.32,.052]]){
    post(f===.9?coping:plaster,x,y+f*h,z,s*r,l*h)
  }
  for(const f of [.025,.978])box(ivory,x,y+h*f,z,r*3.05,h*.05,r*3.05)
}
function portico(x,y,z,w,h,n,pediment=true){
  frame(x,z,0,()=>{
    const step=(w-2.5)/(n-1)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*step
      column(u,y,0,h,min(step*.175,1.06))
      if(i<n-1&&h>14)arch(u+step/2,y+h-3.6,-.1,step*.36,.42,1.25)
    }
    box(plaster,0,y+h+.55,-1,w+1.4,2,5)
    box(ivory,0,y+h+1.6,-1,w+2,.46,5.5)
    box(coping,0,y+h-.4,-1,w+.95,.32,5.2)
    for(let u=-w/2;u<=w/2;u+=.68)box(ivory,u,y+h+1,1.56,.3,.38,.32)
    if(!pediment)return
    const b=y+h+1.86,H=w*.211
    for(const s of sides){
      triangle(plaster,[0,b,1.36],[0,b+H,1.36],[s*(w/2+1),b,1.36])
      triangle(0xeccca6,[0,b+.48,1.4],[0,b+H-.8,1.4],[s*(w/2-1.9),b+.48,1.4])
      beam(ivory,[0,b+H,1.7],[s*(w/2+1.4),b,1.7],.82,.8)
      beam(coping,[0,b+H-1,1.63],[s*(w/2-1.6),b+.17,1.63],.28,.29)
      quad(roofRed,[0,b+H,1.64],[s*(w/2+1.4),b,1.64],[s*(w/2+1.4),b,-9],[0,b+H,-9])
    }
  })
}
function windowPane(x,y,z,w,h,detail=0){
  if(detail)box(detail===2?ivory:sandstone,x,y,z,w+.47,h+.54,.24)
  registerPane(x,y,z+.135,w,h)
  part('plane',pick([0xdbe4ea,0xb0c6d0,0xffffff,0xadb7ba]),x,y,z+.135,w,h,1,0,rand()<.37?litPane:pane)
  if(detail)part('casement',0x626661,x,y,z+.17,w,h,.158,0,casing)
  if(detail===2){
    cutBlock(coping,x,y-h/2-.24,z+.1,w+.8,.25,.58)
    cutBlock(plaster,x,y+h/2+.29,z+.09,w+.72,.27,.45)
    // Recess the glazing between stone returns. The cap overhangs the
    // lower course, leaving a narrow shadow line at the drip edge.
    for(const s of sides){
      cutBlock(ivory,x+s*(w/2+.133),y+.02,z+.102,.205,h+.274,.23)
      box(0x48423d,x+s*(w/2+.014),y,z+.147,.034,h+.05,.061,0,casing)
    }
    box(0x706354,x,y-h/2-.108,z+.295,w+.74,.024,.17)
    cutBlock(plaster,x,y-h/2-.068,z+.205,w+.87,.068,.47)
    cutBlock(ivory,x,y+h/2+.462,z+.13,w+.86,.073,.51)
  }
}
// The downpipes step around the two projecting string courses and meet
// a wider cast shoe at the base. All offsets are local to the end wall.
function wingDrain(x,wall){
  const pipe=(color,y,z,r,h,tilt=0)=>part('post',color,x,y,wall+z,r,h,r,0,casing,tilt)
  const path=[[.26,.47],[4.46,.47],[4.66,.63],[5.56,.63],[6.02,.17],
    [22.39,.17],[22.85,.63],[23.75,.63],[24.21,.17],[28.36,.17],[28.82,.63],[29.89,.63]]
  for(let i=1;i<path.length;i++){
    const [y,z]=path[i-1],[u,v]=path[i]
    pipe(0x847663,(y+u)/2,(z+v)/2,.086,hypot(u-y,v-z)+.052,Math.atan2(v-z,u-y))
    pipe(0x655d52,y,z,.099,.105)
  }
  for(const y of [1.27,3.88,6.45,9.42,12.39,15.36,18.33,21.3,24.61,27.58]){
    const z=y<5?.47:.17
    box(0x514e48,x,y,wall+z-.105,.255,.084,.135,0,casing)
    pipe(0x514e48,y,z,.1,.061)
  }
  pipe(0x504b43,.39,.47,.128,.79)
  pipe(0x645c52,.78,.47,.148,.084)
  box(0x716656,x,29.89,wall+.62,.43,.39,.37,0,casing)
  box(0x504d48,x,30.08,wall+.62,.5,.067,.43,0,casing)
}
function stairs(x,front,w,start,end,h,count=14,rail=false){
  const step=(end-start)/count,dh=h/count
  for(let i=0;i<count;i++){
    const y=front-(i+.65)*dh,z=start+(i+.5)*step
    cutBlock(i%7===0?0xc7bbae:0xdcd1c1,x,y,z,w,dh*.8+.16,step+.015)
  }
  if(rail)for(const s of sides){
    const u=x+s*(w/2+.18)
    beam(plaster,[u,front+.4,start],[u,front-h+.4,end],.85,1.1)
    for(const z of [start,end])box(ivory,u,front-(z===end?h:0)+.52,z,1.17,1.3,1.17)
    const railX=u-s*.51,posts=Math.ceil((end-start)/2.4)
    for(let j=0;j<=posts;j++){
      const f=j/posts
      post(iron,railX,front+.55-h*f,mix(start,end,f),.05,1.08)
    }
    beam(iron,[railX,front+1.1,start],[railX,front+1.1-h,end],.087,.085)
  }
}
function mingyuan(){
  mark(0,0,162,33)
  box(granite,0,-1.7,5,176,3.36,49)
  box(0xc66a4b,0,15,0,154,29.8,23,0,masonry)
  box(coping,0,2.4,0,155,4.8,24)
  roof(0,30.3,0,156,24,4.5)
  for(const s of sides){
    frame(0,0,s<0?PI:0,()=>{
      for(let j=-18;j<=18;j++){
        const x=j*4.05
        if(abs(x)>54&&abs(x)<77)continue
        for(let i=0;i<5;i++){
          if(i===0&&abs(x)<12)continue
          const y=2.5+i*5.92
          windowPane(x,y,11.96,1.85,3.52,2)
          if(i===4)arch(x,y+1.11,12.18,1.05,.31,.45)
        }
        if(j%7===3||j%7===-3)box(sandstone,x+2,17.6,11.7,.66,24,.56)
      }
      for(const [y,h,off] of [[.28,.56,.7],[4.8,.65,.55],[5.55,.36,.49],[23.1,.48,.47],[23.85,.29,.5],[29.35,.69,.6],[30.1,.6,1]]){
        box(plaster,0,y,11.52,155,h,off*2)
      }
      for(let j=-65;j<=65;j++)box(ivory,j*1.16,29,12.03,.4,.55,.42)
    })
    const x=s*66
    box(brick,x,15,0,26,30,29,0,masonry)
    box(coping,x,2.53,0,26.6,5.06,30)
    for(let i=0;i<4;i++)frame(x,0,i*PI/2,()=>{
      const half=i%2?13:14.5
      for(let j=-2;j<=2;j++)for(let k=0;k<5;k++){
        // The stone plinth is wider than the upper brickwork on both axes.
        const face=half+(k?.12:i%2?.30:.50)
        windowPane(j*4.5,2.6+k*5.93,face,1.98,3.36,2)
      }
      if(i===(s>0?1:3))for(const v of sides)wingDrain(v*11.62,half)
      for(const y of [5.1,23.3,29.28])box(plaster,0,y,half,i%2?30:27,.71,1)
      for(const v of sides)for(let k=0;k<17;k++)cutBlock(k%2?plaster:coping,v*(i%2?13.9:12.37),5.8+k*1.42,half,1.37,1.35,.65)
    })
    roof(x,30.52,0,27.2,30,4.45)
    box(coping,x,2.62,16,22.9,5.24,4)
    for(const j of [-1,0,1]){
      windowPane(x+j*5.6,2.32,18.04,2,3,1)
      arch(x+j*5.6,3.13,18.26,1.07,.23,.27)
    }
    portico(x,5.3,16.76,20.6,23.35,4,false)
    box(paving,s*37,2.59,14,43,5.18,4,0,stoneFinish)
    // sloped ramps each side of the ceremonial entrance
    for(let j=0;j<36;j++){
      const u=s*(15+j*1.16),h=5.18*(1-j/36)
      box(paving,u,h/2,19.1,1.17,h,5.4,0,stoneFinish)
      box(ivory,u,h+.45,21.72,1.16,.9,.35)
    }
    beam(ivory,[s*14.5,6.33,21.72],[s*56,.95,21.72],.52,.34)
  }
  box(plaster,0,2.66,15,33,5.32,9.5)
  box(darkBrick,0,16.34,12.2,30,22.16,1.5,0,masonry)
  for(let j=-2;j<=2;j++){
    for(let k=0;k<4;k++)windowPane(j*5.55,8.22+k*5.95,13.06,k?2.5:4.22,k?3.74:5.18,2)
  }
  portico(0,5.39,17.48,30.5,23.35,6)
  stairs(0,5.4,30,19,31.2,5.4,26,true)
  // Forecourt, motto wall, paired stairs and fountain
  box(paving,0,-.5,30.65,173,1,24.7,0,stoneFinish)
  for(let i=-41;i<=41;i++)box(0xc5baaa,i*2,0,36,.038,.02,13)
  for(let i=0;i<6;i++)box(0xc5baaa,0,0,31+i*2,170,.025,.046)
  box(0xe3d9c9,0,-5.56,36.5,64,11.1,14,0,stoneFinish)
  cutBlock(plaster,0,.17,43.38,64.6,.47,1.37)
  box(coping,0,-10.75,43.94,64,.79,2.2)
  for(let i=-15;i<=15;i++)box(0xb9ae9b,i*2,-5.3,43.51,.025,10,.03)
  sign('会泽百家　至公天下',0,-4.21,43.57,51,5.6,'#343732','serif',4096)
  mingyuanSteps.build()
  for(const s of sides){
    for(let i=0;i<22;i++){
      const a=s*i*32/22,b=s*(i+1)*32/22,x=(a+b)/2,z=mingyuanSteps.planter(x)
      const u=mingyuanSteps.planter(a),v=mingyuanSteps.planter(b)
      box(0x48462b,x,-9.76,(z+43)/2,1.46,2.87,z-43)
      beam(0x938a78,[a,-9.58,u],[b,-9.58,v],.73,2.88)
      beam(0xd7cbb7,[a,-8.12,u],[b,-8.12,v],.84,.19)
      for(let j=0;j<4;j++){
        const tint=rgb(pick(j===0?[0x87933a,0x9eae49,0x889348]:[0x527038,0x466637,0x425b31]))
        campusPlants.shrub(x+range(-.38,.38),-7.94+.21*j,mix(z-1,44.5,j/3),1.03+j*.13,tint)
      }
    }
  }
  courtyardFountain()
  for(const s of sides){
    for(let j=0;j<6;j++)hedge(s*(35+j*6.7),.23,26.4,2.13)
    for(const [z,row] of mingyuanSteps.pots)for(const u of row)pot(s*u,ground(u,z),z,.64)
  }
}
function school(x,z,w,d,h,a=0,style=0,y=ground(x,z)){
  frame(x,z,a,()=>{
    mark(0,0,w,d)
    const wall=pick([0xca7552,0xd2865d,0xc77852,0xce795a,0xd08a64])
    box(0xbfb5a2,0,y-12.1,0,w+3,24.51,d+3)
    box(wall,0,y+h/2,0,w,h,d,0,masonry)
    const high=style===1, floors=max(2,Math.round(h/4.3)), fh=h/floors
    for(const v of [1,h-fh,h-.5])box(plaster,0,y+v,0,w+.94,.51,d+.94)
    if(style===2){
      box(coping,0,y+h,0,w+.8,.54,d+.8)
      box(0xa69680,0,y+h+.34,0,w-2,.34,d-2)
    }else roof(0,y+h,0,w,d,min(d*.17,4.6),style===3?0x536273:roofRed)
    for(let i=0;i<4;i++)frame(0,0,i*PI/2,()=>{
      const len=i%2?d:w,depth=(i%2?w:d)/2,n=floor(len/(high?4.1:4.9))
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*(len-2)/n
        if(high)box(sandstone,u,y+h*.5,depth,2.89,h-.96,.22)
        for(let l=0;l<floors;l++){
          windowPane(u,y+(l+.55)*fh,depth+.062,high?1.8:2.46,fh*(l===0?.76:.59))
        }
      }
      for(const s of sides)box(plaster,s*(len/2-.76),y+h*.51,depth,1.2,h*.98,.44)
    })
  })
}
// A square stone landing with short, axial flights. Distances are measured
// from the centre of the tower, including the first and last tread.
const towerBase={half:9.4,run:4.8,width:4.6,rise:.84,steps:6}
function towerFloor(x,z,y){
  const {half,run,width,rise}=towerBase
  const u=abs(x-147),v=abs(z+95),d=max(u,v)
  if(d>half+run)return y
  // Ease the walking camera off the landing when crossing a step sideways.
  const landing=1-smooth(half,half+.9,d)
  const stair=clamp((half+run-d)/run,0,1)*(1-smooth(width/2,width/2+.9,min(u,v)))
  return mix(y,max(y,ground(147,-95)+rise),max(landing,stair))
}
function clockTower(){
  frame(147,-95,0,()=>{
    const y=ground(147,-95),{half,run,width,rise,steps}=towerBase
    const ashlar=0xc5bcae,ledge=0xe4d9c4,metal=0x464849
    mark(0,0,13.56,13.56)
    box(paving,0,y+rise/2-.06,0,half*2,rise+.12,half*2,0,stoneFinish)
    box(0x827b73,0,y+4.54,0,13.14,7.52,13.14,0,stoneFinish)
    box(darkBrick,0,y+29.49,0,11.56,42.4,11.56,0,masonry)
    for(let i=0;i<4;i++)frame(0,0,i*PI/2,()=>{
      for(let j=0;j<steps;j++){
        const h=rise*(1-j/steps)
        box(j%2?0xcfc5b5:0xded6c8,0,y+h/2-.025,half+(j+.5)*run/steps,width,h+.05,run/steps+.005,0,stoneFinish)
      }
      // Alternate the joints of the rusticated stone courses at the returns.
      for(let j=0;j<11;j++){
        const h=y+1.56+j*.6
        for(const s of sides){
          const split=j%2===0?4.28:5.23
          for(const [a,b] of [[2.16,split],[split,6.77]])
            box(j%3?ashlar:0xbeb6a9,s*(a+b)/2,h,6.65,b-a-.025,.553,.24,0,stoneFinish)
          if(j<10)box(ledge,s*2.02,h,6.81,.32,.558,.34,0,stoneFinish)
        }
        if(j>8)box(ashlar,0,h,6.65,4.3,.553,.24,0,stoneFinish)
      }
      windowPane(0,y+3.94,6.66,3.22,5.36,2)
      for(const s of sides){
        box(ledge,s*1.86,y+3.96,6.87,.19,5.73,.4,0,stoneFinish)
        box(metal,s*.81,y+2.62,6.89,1.54,2.98,.11,0,casing)
        for(const k of sides)box(0x67696a,s*.81+k*.7,y+2.62,6.97,.055,2.92,.08,0,casing)
        box(0xbcb8ab,s*.17,y+2.57,7.05,.04,.63,.085,0,casing)
      }
      cutBlock(ledge,0,y+6.93,6.88,4.65,.26,.57)
      cutBlock(ashlar,0,y+1.12,6.65,13.57,.39,.47)
      // Deep vertical brick ribs flank the eight recessed window bays.
      for(const s of sides){
        for(const [x,w,d,c] of [[2.35,1.32,.84,0xb96445],[3.58,1.14,.5,brick],[5,1.66,.92,0xbc6949]])
          box(c,s*x,y+29.58,5.73,w,42.13,d,0,masonry)
        box(0x803f33,s*1.54,y+29.58,5.82,.17,42.13,.37,0,masonry)
      }
      for(let j=0;j<8;j++){
        const h=y+11.27+j*5.18
        windowPane(0,h,5.78,2.34,3.52)
        for(const s of sides)box(metal,s*1.19,h,5.94,.092,3.65,.19,0,casing)
        box(metal,0,h-.36,5.95,.068,2.84,.12,0,casing)
        box(metal,0,h+1.04,5.95,2.42,.076,.13,0,casing)
        box(0x794734,0,h-1.83,6,2.87,.15,.63,0,stoneFinish)
        box(brick,0,h+1.87,5.94,2.86,.26,.45,0,masonry)
      }
      // The cornice is carried by three round arches on each face.
      for(let j=-1;j<=1;j++)frame(j*3.8,5.73,0,()=>{
        gateArchAt(y+55.29,3.8,2.65,1.12,1.39,ashlar,.16)
        box(ledge,0,y+56.86,.62,.31,.53,.22,0,stoneFinish)
      })
      for(const x of [-5.7,-1.9,1.9]){
        box(ashlar,x,y+53.97,5.7,1.04,3.02,1.04,0,stoneFinish)
        for(const [h,w,t] of [[52.66,1.32,.33],[55.04,1.26,.22],[55.29,1.59,.26]])
          box(ledge,x,y+h,5.7,w,t,w,0,stoneFinish)
      }
      // Tension rings tie the four corner struts to a slender central mast.
      const corner=j=>[5.56*(1-j/6),y+61.46+j*1.87,5.56*(1-j/6)]
      beam(iron,corner(0),corner(6),.29)
      for(let j=0;j<6;j++){
        const [a,h]=corner(j),[b,k]=corner(j+1)
        beam(metal,[-a,h,a],[a,h,a],.14)
        beam(iron,[-a,h,a],[0,k,b],.113)
        beam(iron,[a,h,a],[0,k,b],.113)
        box(0x8c8577,a,h,a,.37,.22,.37,0,casing)
      }
    })
    for(const [h,w,d,c] of [[7.94,13.97,.28,ashlar],[8.21,14.46,.3,ledge],[8.43,14.63,.14,metal],
      [50.54,12.52,.32,ledge],[50.98,13.07,.56,ashlar],[51.41,13.63,.29,ledge],[51.94,14,.76,ashlar],
      [52.42,14.45,.22,metal],[58.55,12.64,1.4,ashlar],[59.4,13.11,.31,ledge],[59.9,13.46,.71,ashlar],
      [60.41,13.9,.31,ledge],[60.97,14.13,.82,ashlar],[61.42,14.43,.14,metal]])
      box(c,0,y+h,0,w,d,w,0,c===metal?casing:stoneFinish)
    post(metal,0,y+57.24,0,.16,1.87)
    part('cone',0x80593d,0,y+55.3,0,1.61,2.8,1.61)
    post(0x62432d,0,y+53.92,0,1.77,.28)
    post(metal,0,y+67.04,0,.28,11.49)
    post(iron,0,y+74.18,0,.059,3.21)
    part('ball',0xccab76,0,y+72.78,0,.29,.29,.29)
  })
}
function northAcademicBlocks(){
  // The cross street runs in front of both pairs of wings at z ≈ 368.
  // Keep the inner passage open under the short connecting gallery.
  for(const s of sides){
    const x=s*54.5
    school(s*39,333,20,56,14.9,0,1,-29)
    school(s*78,351,36,20,14.9,0,1,-29)
    for(const z of [349,354]){
      for(const b of sides)post(plaster,x+b*4.86,-26.3,z,.41,5.4)
      arch(x,-25.1,z,4.29,.49,.84)
    }
    box(brick,x,-20.27,351.5,11.2,1.6,6,0,masonry)
    box(plaster,x,-19.4,351.5,11.4,.23,6.5)
  }
}

const hallBase=ground(310,-186)
function hall(){
  const y=hallBase
  frame(310,-186,PI/2,()=>{
    const beforeHall=seed
    wendian.facade()
    // Preserve the sequence used by neighbouring schools and gardens.
    seed=beforeHall
    for(let i=0;i<1474;i++)rand()
    // The four returns face different yards. Local +x is campus -z.
    // Leave the two side streets and the rear of the auditorium clear.
    for(const [u,v,w,d] of [
      [-92,85,20,50],[-119,74,34,22],
      [-83,155,20,66],[-112,176,38,24],[-134,164,16,48],
      [103,68,22,46],[128,55,28,20],[165,66,18,44],
      [93,145,21,66],[124,165,41,22]
    ])school(u,v,w,d,21,0,1,y)
    for(const s of sides)for(let i=0;i<7;i++){
      const z=53+i*13
      box(0x799d42,s*56,y+.4,z,11,.66,11)
      tree(s*56,z,10,'elm',y+.6)
      lamp(s*44,y+.22,z)
      pot(s*32,y+.22,z,.71)
    }
    wendian.forecourt()
    for(let i=0;i<22;i++)rand()
    post(iron,0,y+15.74,146,.17,29.58)
    box(0xe02c23,-4,y+28,146,8,5,.19)
    const star=(x,y,r,a)=>{
      for(let k=0;k<5;k++){
        const p=(j,t)=>[x+t*sin(a+j*PI/5),y+t*cos(a+j*PI/5),146.112]
        triangle(0xffdb5a,p(k*2-1,r*.382),p(k*2,r),p(k*2+1,r*.382))
        triangle(0xffdb5a,p(k*2-1,r*.382),p(k*2+1,r*.382),p(0,0))
      }
    }
    star(-1.34,y+29.25,.73,0)
    for(const [x,y] of [[2.65,.51],[3.21,1.04],[3.21,1.78],[2.65,2.31]])star(-x,hallBase+30.5-y,.245,Math.atan2(x-1.34,y-1.25))
  })
}
// Track centres are offset from the centres of their land parcels. The
// eastern terraces curve around the bends, the western stand is straight.
const tracks=[[-898,-184.6],[311.5,-918.4]],trackAngle=-.317
function eastTrackPoint(x,y,z){
  return [tracks[0][0]+x*cos(trackAngle)+z*sin(trackAngle),y,tracks[0][1]+z*cos(trackAngle)-x*sin(trackAngle)]
}
function eastTrackBlocked(x,z){
  const dx=x-tracks[0][0],dz=z-tracks[0][1]
  if(abs(dx)>76||abs(dz)>107)return false
  const across=dx*cos(trackAngle)-dz*sin(trackAngle),v=dx*sin(trackAngle)+dz*cos(trackAngle)
  if(abs(across+49.72)<.29&&abs(v)<46.8)return true
  const u=abs(across)
  if(u<7.42&&abs(v+94.47)<2.31)return true
  return u<4.01&&abs(v)>52.2&&abs(v)<54.92&&(u>3.34||abs(v)>54.2)
}
function stadium(x,z){
  const east=x<0,y=ground(x,z)+.16
  frame(x,z,trackAngle,()=>{
    mark(0,0,158,211)
    footprints[footprints.length-1].track=true
    function oval(r,c,h){
      box(c,0,y+h,0,2*r,.035,84.4)
      for(const s of sides)disc(c,0,y+h,s*42.2,r,.035)
    }
    box(0x628047,0,y-3,0,105,6,85)
    for(const s of sides)disc(0x628047,0,y-3,s*42.2,52.5,6)
    const clay=east?0xd07a57:0xb95c4c
    oval(49.2,clay,.057)
    for(let j=0;j<=8;j++){
      const radius=46.3-j*1.22
      oval(radius,ivory,.097+j*.03)
      oval(radius-.095,clay,.112+j*.03)
    }
    // The field has straight touchlines and distinct goal and penalty areas.
    for(let j=0;j<14;j++)box(j%2?0x498548:0x5b974c,0,y+.403,(j-6.5)*7.5,68,.062,7.5)
    for(const s of sides){
      box(ivory,s*34,y+.47,0,.18,.047,105)
      box(ivory,0,y+.47,s*52.5,68,.047,.18)
      for(const [w,d] of [[40.32,16.5],[18.32,5.5]]){
        box(ivory,0,y+.47,s*(52.5-d),w,.047,.16)
        for(const t of sides)box(ivory,t*w/2,y+.47,s*(52.5-d/2),.16,.047,d)
      }
      disc(ivory,0,y+.48,s*41.5,.21,.058)
      for(const t of sides)post(ivory,t*3.66,y+1.69,s*52.5,.092,2.45)
      box(ivory,0,y+2.94,s*52.5,7.5,.18,.18)
    }
    disc(ivory,0,y+.48,0,9.3,.03);disc(0x539149,0,y+.51,0,9.14,.03)
    box(ivory,0,y+.54,0,68,.05,.18)
    if(east){
      eastAthletics(y)
      eastTerraces(y)
    }else{
      for(let j=0;j<8;j++)box(j%2?0xbaaca1:0xe0d7c6,54+j*.85,y+.38+j*.21,0,.92,.68+j*.42,107)
      box(0xe7ded4,59,y+6.13,0,7.76,.43,110)
      for(let j=-5;j<=5;j++)post(iron,61,y+3,j*10,.13,6)
      westCourts(y-.16)
    }
  })
}
// The field handover views put the display at the gym end, opposite the
// paired landing pits. Keep the screen dark outside events.
function eastAthletics(y){
  const frameColor=0x454e58
  // The lakeside straight has a fence, with room for runners to enter
  // near the bends. Plant on the sloping verge rather than the oval.
  for(let j=-17;j<=17;j++){
    const z=j*2.74
    post(0x3c5a4c,-49.72,y+1.27,z,.051,2.65)
    if(abs(j)>14||(j&1))continue
    const [u,v]=world(-54.4,z)
    tree(-54.4,z,5.7+.63*cos(j),'elm',ground(u,v))
  }
  for(const h of [.41,1.51,2.56])box(0x44644e,-49.72,y+h,0,.057,.058,93.24,0,casing)
  for(const s of sides)for(let j=0;j<9;j++){
    const x=-62+j*.52,z=s*(38+j*2.9)
    const [u,v]=world(x,z)
    if(roadFloor(u,v)===-Infinity&&!nearWater(u,v))hedge(x,ground(u,v),z,1.28)
  }
  for(const x of [-5.6,0,5.6]){
    box(0x837d72,x,y+.21,-93.6,1.36,.56,1.79)
    box(frameColor,x,y+5,-93.6,.39,10,.51,0,casing)
    beam(frameColor,[x,y+.3,-96.32],[x,y+7.82,-93.96],.24)
  }
  box(frameColor,0,y+6.6,-93.4,14.12,7.48,1.03,0,casing)
  box(0x20282e,0,y+6.6,-92.83,13.66,7,.13,0,casing)
  for(let j=-4;j<=4;j++)box(0x566069,j*1.52,y+6.6,-93.96,.082,7.39,.12,0,casing)
  for(const s of sides){
    for(const z of [58.16,66.8]){
      box(ivory,s*13,y+.374,z,4.64,.07,7.16)
      box(0xdec391,s*13,y+.416,z,4.27,.022,6.8,0,stoneFinish)
      for(const k of sides)box(ivory,s*7.37,y+.39,z+k*.64,6.66,.025,.081)
    }
    // Short approach marks and the stagger at the start of each bend.
    for(let j=0;j<8;j++){
      const u=37.15+j*1.22
      box(ivory,s*u,y+.368-j*.03,42-s*j*.73,1.19,.019,.13)
      for(let k=0;k<3;k++)box(0xf4bd45,s*u,y+.37-j*.03,-33+3*k,.33,.025,.14)
    }
  }
  // Fine netting uses the same cutout grid on both goals.
  const threads=texture(256,256,(g,w,h)=>{
    g.fillStyle='#f4f4ed'
    for(let i=0;i<256;i+=16){g.fillRect(i,0,2,h);g.fillRect(0,i,w,2)}
  })
  threads.wrapS=threads.wrapT=T.RepeatWrapping
  threads.repeat.set(3,1)
  const net=new T.MeshLambertMaterial({map:threads,alphaTest:.24,side:T.DoubleSide})
  const sideNet=net.clone();sideNet.map=threads.clone();sideNet.map.repeat.set(.83,1)
  for(const s of sides)frame(0,s*52.5,s>0?0:PI,()=>{
    part('plane',ivory,0,y+1.65,2.05,7.3,2.45,1,0,net)
    part('plane',ivory,0,y+2.88,1.02,7.3,2.05,1,0,net,PI/2)
    for(const k of sides){
      post(ivory,k*3.66,y+1.66,2.05,.045,2.47)
      box(ivory,k*3.66,y+2.89,1.02,.078,.075,2.09)
      part('plane',ivory,k*3.66,y+1.66,1.02,2.05,2.45,1,PI/2,sideNet)
    }
  })
}
function eastTerraces(y){
  const rail=0x68777b,tread=0xc1ada2,aisle=0xe8dcc9
  for(let j=0;j<13;j++){
    const r=55+j*1.47,h=.52+j*.45
    // Recess under the centre of the stand, with a short balcony above it.
    for(const s of sides){
      box(tread,r,y+h/2,s*23.44,1.54,h,37.56,0,stoneFinish)
      for(let k=0;k<(s<0?14:10);k++){
        const a=(k+.5)*PI/28
        box(k%3?tread:aisle,r*cos(a),y+h/2,s*(42.2+r*.833*sin(a)),1.64,h,r*.116,
          -s*Math.atan2(sin(a),.833*cos(a)),stoneFinish)
      }
    }
    if(h>3.14)box(aisle,r,y+(h+2.92)/2,0,1.54,h-2.92,9.36,0,stoneFinish)
    for(const s of sides)for(const z of [5.44,15,24.5,34,42.2]){
      box(aisle,r,y+h+.017,s*z,1.48,.053,1.36,0,stoneFinish)
      box(aisle,r-.37,y+h-.13,s*z,.74,.23,1.37,0,stoneFinish)
    }
  }
  box(0x343638,67,y+1.51,0,.24,3.03,9.36)
  box(0xc6b8a3,58.74,y+.05,0,11,.31,9.38)
  box(aisle,59,y+3.21,0,9.32,.45,9.65,0,stoneFinish)
  for(const s of sides){
    box(0xf4f0e1,54.6,y+1.59,s*4.61,.47,3.17,.49)
    box(rail,58.68,y+3.97,s*4.62,8.61,.076,.068)
  }
  for(let j=-7;j<=7;j++)box(rail,54.49,y+3.93,j*.64,.064,1,.064)
  for(const h of [3.86,4.38])box(rail,54.49,y+h,0,.077,.078,9.47)
  for(let j=-14;j<=14;j++)post(rail,73.17,y+6.43,j*3,.042,1.18)
  for(const h of [6.49,6.96])box(rail,73.17,y+h,0,.069,.066,84)
  for(const s of sides){
    const point=(j,h)=>[73.17*cos(j*PI/28),y+h,s*(42.2+73.17*.833*sin(j*PI/28))]
    for(let j=0;j<(s<0?14:10);j++){
      beam(rail,point(j+1,5.86),point(j+1,7),.074)
      for(const h of [6.49,6.96])beam(rail,point(j,h),point(j+1,h),.067)
    }
  }
}
function westCourts(base){
  // Rows aligned with the west track. The outer banks have smaller courts.
  for(let i=0;i<5;i++){
    for(const z of [-69,-101.5])court(89+i*18.55,z,18.43,32.37,1,0,base)
    court(194+i*18.6,40,18.4,35.44,0,0,base)
    court(194+i*18.6,-3.4,18.47,34.74,1,0,base)
  }
  for(const z of [39.5,6,-27])court(163,z,18.32,33.28,1,0,base)
  court(145,-27,17.58,33.28,1,0,base)
  for(let j=0;j<3;j++)for(let k=0;k<(j===0?6:j===1?5:2);k++)
    court(193+k*15.1,-35.2-24.21*j,15,23.99,2,0,base)
  for(let k=0;k<12;k++){
    tree(81+k*8.1,-49,7.28,'elm',base)
    tree(81+k*8.1,-121,7.6,'elm',base)
  }
  for(let j=0;j<9;j++)tree(177,-97+j*18,7.12,'elm',base)
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)tree(112+j*7,1+8*k,7.76,'elm',base)
  box(0xc2b7a9,114,base-.14,1,66,.78,76,0,stoneFinish)
}
function districts(){
  northAcademicBlocks()
  mingyuan();clockTower();library();hall()
  for(const t of tracks)stadium(...t)
  observatory.build()
  // Keep the old school's wall tint and 160 window draws out of later sites.
  for(let i=0;i<321;i++)rand()
  campusArchitecture()
  const skyline=new T.MeshLambertMaterial({map:texture(256,512,c=>{
    c.fillStyle='#d6dce0';c.fillRect(0,0,256,512)
    for(let j=0;j<20;j++)for(let k=0;k<8;k++){
      c.fillStyle=j%3===0?'#758794':'#617581';c.fillRect(k*32+7,j*25+4,20,16)
      c.fillStyle='#c2c9c9';c.fillRect(k*32+16,j*25+4,2,16)
      c.fillStyle='#a3abb0';c.fillRect(k*32+3,j*25+20,26,3)
    }
  })})
  for(let i=0;i<140;i++){
    const a=range(0,TAU),r=range(1390,1530),x=r*sin(a),z=r*cos(a)
    if(z<-650||abs(x)>1410)continue
    const h=range(28,95),base=ground(x,z)-3
    const w=range(23,37),d=range(20,35)
    box(0xc9c7be,x,base+h*.5,z,w,h,d,0,skyline)
    box(0xa29d91,x,base+h,z,w+.6,1.1,d+.6)
    box(0xb6b7b2,x,base+h+2,z,w*.42,4,d*.51)
  }
}
