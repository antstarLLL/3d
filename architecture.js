const brick=0xc97454, darkBrick=0xac553c, sandstone=0xe3b68d, plaster=0xf7e5cb, ivory=0xfff3da, granite=0xbdb6a6,
      roofRed=0xc35739, coping=0xe4ceb1, paving=0xe1d3be,glassBlue=0x35556a,iron=0x34494b
const sides=[-1,1]
function roof(x,y,z,w,d,rise,color=roofRed){
  const e=.56
  box(plaster,x,y-.13,z,w+e*2,.48,d+e*2)
  box(color===roofRed?0x823e2f:0x333d48,x,y+.15,z,w+e*2,.25,d+e*2)
  tiledRoof(x,y,z,w/2+e,d/2+e,rise,color)
  for(let i=0;i<4;i++)frame(x,z,i*PI/2,()=>{
    const a=(i%2?d:w)/2+e,b=(i%2?w:d)/2+e,k=min(a,b)*.82
    const p=[-a,y+.31,b],u=[a-k,y+rise+.04,b-k],v=[-a+k,y+rise+.04,b-k]
    ridgeTiles(p,v,color)
    ridgeTiles(u,v,color)
  })
  const m=min(w+1.12,d+1.12)*.82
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
function clockTower(){
  frame(147,-95,0,()=>{
    const y=ground(147,-95)
    mark(0,0,12.5,12.5)
    box(paving,0,y-1,0,27,3.8,27,0,stoneFinish)
    box(coping,0,y+4.4,0,13.4,7.8,13.4)
    box(brick,0,y+29.4,0,11.6,43,11.6,0,masonry)
    for(let i=0;i<4;i++)frame(0,0,i*PI/2,()=>{
      for(const x of [-4.91,-3.11,3.11,4.91])box(0xe28a5f,x,y+29.3,5.97,1.1,42.7,.62)
      for(let j=0;j<8;j++)windowPane(0,y+11.2+5.2*j,5.91,2.53,3.5,1)
      windowPane(0,y+3.84,6.75,3.34,5.68,2)
      stairs(0,y+.94,5,13.4,19,1.8,11)
      for(let j=-1;j<=1;j++){
        arch(j*3.84,y+56.32,5.81,1.44,.5,.98)
        post(ivory,(j-.5)*3.84,y+54.64,5.81,.43,4.21)
      }
      box(ivory,-5.72,y+55.31,5.75,1.31,5.59,1.31)
      beam(iron,[6,y+61,6],[0,y+74,0],.39)
      for(let j=0;j<5;j++){
        const a=6-1.2*j
        beam(coping,[-a,y+61+2.6*j,a],[a-1.2,y+63.6+2.6*j,a-1.2],.19)
        beam(iron,[a,y+61+2.6*j,a],[1.2-a,y+63.6+2.6*j,a-1.2],.14)
      }
    })
    post(0x875837,0,y+55.73,0,1.9,4)
    for(const [h,w,d] of [[1,14.4,1],[8,14,1.1],[50,12.8,.76],[51,14,.7],[52,13,1],[58.54,13,1.75],[60,14,1],[61,14.4,.47]])box(plaster,0,y+h,0,w,d,w)
    post(0xc39346,0,y+74,0,.25,3.4)
    part('ball',0xf7ce69,0,y+75.91,0,.69,.69,.69)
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
    school(0,0,140,25,20,0,1,y+.08)
    school(0,3,58,61,24,0,1,y+.08)
    box(paving,0,y-.12,110,151,.68,162,0,stoneFinish)
    box(glassBlue,0,y+11,34,34,18,2)
    portico(0,y+2.9,38.6,34,17.3,6)
    stairs(0,y+2.9,52,39.6,50,2.72,14)
    sign('学生会堂',0,y+20.72,40.18,13,2.43,'#644a30')
    // The four returns face different yards. Local +x is campus -z.
    // Leave the two side streets and the rear of the auditorium clear.
    for(const [u,v,w,d] of [
      [-92,85,20,50],[-119,74,34,22],
      [-83,155,20,66],[-112,176,38,24],[-134,164,16,48],
      [103,68,22,46],[128,55,28,20],[165,66,18,44],
      [93,145,21,66],[124,165,41,22]
    ])school(u,v,w,d,21,0,1,y)
    for(const s of sides){
      for(let i=0;i<7;i++){
        const z=55+i*17
        box(0x799d42,s*56,y+.4,z,13,.66,13)
        tree(s*56,z,10,'elm',y+.6)
        lamp(s*44,y,z)
        pot(s*35,y+.17,z)
      }
      box(0xb79c7e,s*28,y+.23,110,.74,.09,150)
    }
    disc(brick,0,y+2.23,160,26,4.52,15)
    disc(plaster,0,y+4.46,160,26.8,.58,15.54)
    for(let i=-5;i<=5;i++){
      const a=i*PI/12
      frame(26*sin(a),160+15*cos(a),a,()=>{
        windowPane(0,y+2.06,.1,2.14,3.4,1);arch(0,y+2.8,.26,1.24,.23,.36)
      })
    }
    post(iron,0,y+17.6,160,.22,26)
    box(0xe02c23,-4,y+28,160,8,5,.19)
    const star=(x,y,r,a)=>{
      for(let k=0;k<5;k++){
        const p=(j,t)=>[x+t*sin(a+j*PI/5),y+t*cos(a+j*PI/5),160.112]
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
      for(let j=0;j<13;j++){
        const r=55+j*1.47,h=.52+j*.45
        box(0xb9aea3,r,y+h/2,0,1.54,h,85)
        for(const s of sides)for(let k=0;k<14;k++){
          const a=(k+.5)*PI/28
          box(k%3?0xb9aea3:0xd1c6b7,r*cos(a),y+h/2,s*(42.2+r*.833*sin(a)),1.64,h,r*.116,
            -s*Math.atan2(sin(a),.833*cos(a)))
        }
      }
      for(let j=-5;j<=5;j++)beam(0xe0ddcb,[54.4,y+.68,j*8.3],[73.34,y+6.41,j*8.3],.81,.15)
    }else{
      for(let j=0;j<8;j++)box(j%2?0xbaaca1:0xe0d7c6,54+j*.85,y+.38+j*.21,0,.92,.68+j*.42,107)
      box(0xe7ded4,59,y+6.13,0,7.76,.43,110)
      for(let j=-5;j<=5;j++)post(iron,61,y+3,j*10,.13,6)
      westCourts(y-.16)
    }
  })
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
