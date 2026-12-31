// Front elevation from the college overview and Lanqiao venue photo.
// Local +z points across the road towards the long walk to 楸苑7幢.
// The original OSM polygon spans the parcel, including the front apron.
const softwareSchool=(()=>{
  const name='软件学院'
  const x=-414.5,z=-450,a=PI+.129,c=cos(a),s=sin(a)
  const front=(u,v)=>[x+u*c+v*s,z+v*c-u*s]
  const local=(xw,zw)=>[(xw-x)*c-(zw-z)*s,(xw-x)*s+(zw-z)*c]
  const level=ground(x,z)+.22,landing=level+.54,wing=16.8,tower=7.5,portal=3.08
  // Match the forecourt paving and the walker to the same terrain samples.
  const grade=[],foot=level-.12,first=-1.15,last=-3.22,rise=(landing-foot)/6
  function base(u,v){
    const k=clamp((u+wing)*2/wing,0,3.99999),i=floor(k)
    const target=abs(u)<=wing/2?foot:mix(foot,level,abs(u)*2/wing-1)
    return v>=first?mix(mix(grade[i],grade[i+1],k-i),target,clamp(v/first)):
      mix(target,level,clamp((first-v)/(7+first)))
  }
  function floorAt(xw,zw,baseY){
    const [u,v]=local(xw,zw)
    if(v< -8.6)return yard.floorAt(u,v,baseY)
    if(abs(u)>wing||v>0)return baseY
    if(abs(u)<7.42&&v<first)return max(baseY,mix(foot,landing,clamp((v-first)/(last-first))))
    return max(baseY,base(u,v))
  }
  function blocked(xw,zw){
    const [side,v]=local(xw,zw),u=abs(side)
    if(v< -8.6)return yard.blocked(side,v)
    if(u>wing+.6||v>0)return false
    if(u<portal)return v< -6.03||u>portal-.3&&v< -4.06||hypot(u-2.54,v+5.37)<.55
    // Approach the stairs from the front instead of walking up the vertical sides.
    return v< -4.03&&u<tower+.3||v< -1.82&&abs(u-7.42)<.22||u>wing-.42||v< -8.06
  }
  const clay=0xb57659,cream=0xeee6d6,ash=0xcfcac0,metal=0x384245
  // All repeated solids go through the campus size bands and spatial cells.
  function block(color,u,h,v,w,height,d,material=matte){
    box(color,u,level+h,v,w,height,d,0,material)
  }
  // Reuse the campus light map on the stone and add the two downlights
  // beneath the portal. Their spill fades before reaching the upper floors.
  const porch={x:1.71,y:5.33,z:-5.12}
  function stoneMaterial(reveal){
    const material=CampusRender.stone(.89)
    const surface=material.onBeforeCompile
    material.customProgramCacheKey=()=>reveal?'software-reveal':'software-limestone'
    material.onBeforeCompile=(shader,renderer)=>{
      surface(shader,renderer)
      pathLighting(shader,'stonePoint')
      schoolFinish.limestone(shader,reveal)
      schoolFinish.porch(shader,porch)
    }
    return material
  }
  const limestone=stoneMaterial(false),windowStone=stoneMaterial(true)
  function stone(u,h,v,w,height,d,color=cream,material=limestone){
    block(color,u,h,v,w,height,d,material)
  }
  function bar(u,h,v,w,height,d=.073,color=metal){
    block(color,u,h,v,w,height,d,casing)
  }
  // These windows already have solid mullions and fanlight spokes.
  const framed=pane.clone(),framedLit=litPane.clone()
  function glassAt(u,h,v,w,height,shape='plane',lit=false){
    if(shape==='plane')registerPane(u,level+h,v,w,height)
    part(shape,0xc6d5dc,u,level+h,v,w,height,1,0,lit?framedLit:framed)
  }
  function courses(u,v,w,top){
    for(let i=0;i<=top+.01;i+=.5)bar(u,i,v+.016,w,.018,.025,0x847f75)
    for(const j of sides)bar(u+j*w*.32,top/2,v+.016,.012,top,.024,0x988f80)
  }
  function cornice(u,v,w,h){
    stone(u,h-.33,v+.08,w,.42,.38)
    stone(u,h-.084,v+.15,w+.15,.098,.51,0x77736d)
    stone(u,h+.066,v+.12,w+.28,.187,.69)
    stone(u,h+.222,v+.12,w+.32,.105,.73,ash)
  }
  function windowBay(u,h,v,w,height,lit=false){
    block(0x423837,u,h,v+.043,w+.2,height+.18,.128)
    glassAt(u,h,v+.12,w,height,'plane',lit)
    for(const d of sides){
      stone(u+d*(w/2+.118),h,v+.149,.195,height+.29,.351,cream,windowStone)
      bar(u+d*w*.23,h,v+.148,.047,height)
    }
    bar(u,h+height*.22,v+.152,w,.057)
    stone(u,h-height*.5-.091,v+.206,w+.54,.157,.51,cream,windowStone)
    stone(u,h+height*.5+.101,v+.155,w+.49,.16,.36,cream,windowStone)
  }
  function arched(u,v,bottom,h,r){
    const y=bottom+h
    block(0x353337,u,bottom+h/2,v+.036,2*r+.095,h+.04,.09)
    glassAt(u,bottom+h/2,v+.102,2*r,h)
    glassAt(u,y,v+.102,2*r,2*r,'schoolFan')
    const ring=r>.9?.245:.104,stones=[0xebe1ce,0xf0e7d6,0xe6dece,0xf0e6d5]
    for(let j=0;j<12;j++){
      const t=(j+.5)*PI/12
      part('box',stones[j%4],u+cos(t)*(r+ring/2),level+y+sin(t)*(r+ring/2),v+.135,
        ring,(r+ring)*.269,.28,0,windowStone,0,t)
    }
    for(const d of sides){
      stone(u+d*(r+.075),bottom+h/2,v+.124,.15,h,.28,cream,windowStone)
      bar(u+d*r*.43,bottom+h/2,v+.127,.05,h)
    }
    bar(u,y,v+.126,r*2,.081)
    for(let j=1;j<6;j++){
      const t=j*PI/6
      beam(metal,[u,level+y,v+.144],[u+r*cos(t),level+y+r*sin(t),v+.144],.04)
    }
    const rows=Math.ceil(h/1.52)
    for(let i=1;i<rows;i++)bar(u,bottom+i*h/rows,v+.134,2*r,.086)
    stone(u,bottom-.071,v+.16,2*r+.37,.156,.41,ash,windowStone)
  }
  function wingBlock(d){
    const u=27.91*d
    block(clay,u,8.86,-5.55,22.22,9.96,11.1)
    stone(u,1,-5.52,22.22,6,11.1,ash)
    courses(u,.03,22.22,4)
    cornice(u,0,22.22,4.16);cornice(u,0,22.22,13.95)
    for(let i=0;i<5;i++){
      const t=d*(20.91+i*3.48)
      arched(t,.073,.49,1.39,.76)
      for(let j=0;j<3;j++){
        const h=5.91+j*3.09
        stone(t,h,.065,2.37,2.99,.18)
        windowBay(t,h,.16,1.59,2.01,(i+2*j+(d>0?1:0))%4===1)
      }
      if(i<4)block(0xb47a61,t+1.74*d,8.92,.171,.59,9.15,.411)
    }
    for(const t of [17.98,37.85]){
      block(0xaa7056,t*d,8.92,.142,2.32,9.38,.4)
      stone(t*d,13.59,.221,2.51,.32,.65)
    }
    for(let i=0;i<39;i++)stone(d*(17.35+i*.556),14.44,.052,.138,.44,.205)
    stone(u,14.72,.052,22.33,.16,.32)
    block(0x827d75,u,13.94,-5.5,21.89,.21,10.8)
    // Recessed five-storey link, behind the projecting lower wings.
    // Return the plinth and parapet along each side of the entrance court.
    frame(d*wing,-4.32,-d*PI/2,()=>{
      courses(0,0,8.56,4)
      for(const h of [4.16,13.95])cornice(0,0,8.6,h)
      bar(3.63*d,6.92,.094,.115,14.02,.137,0x746f67)
      for(let j=0;j<7;j++)bar(3.63*d,.48+2*j,.106,.19,.065,.149)
    })
    frame(d*tower,-6.52,d*PI/2,()=>{
      courses(0,0,4.19,6)
      cornice(0,0,4.25,6.13)
    })
    const t=12.15*d
    block(clay,t,11.45,-10.03,9.3,15.24,2.86)
    stone(t,1,-10.03,9.3,6,2.86,ash)
    courses(t,-8.6,9.3,4)
    for(let i=0;i<3;i++){
      const b=d*(9.05+i*3.1)
      arched(b,-8.56,.54,1.26,.68)
      stone(b,11.56,-8.56,2.29,14.94,.19)
      for(let j=0;j<5;j++)windowBay(b,5.69+j*2.94,-8.46,1.53,j===4?1.55:1.87,(i+j)%3===1)
    }
    for(const h of [4.08,16.05,19.07])cornice(t,-8.6,9.31,h)
    block(clay,18.88*d,16.32,-10,4.22,5.41,3.16)
    cornice(18.88*d,-8.42,4.22,19.07)
    // Portal piers and the pair of taller window bays above them.
    const shaft=d*5.29
    stone(shaft,2.25,-7.89,4.42,7.54,6.98,ash)
    courses(shaft,-4.4,4.42,6)
    arched(d*5.72,-4.36,1.02,1.41,.75)
    block(clay,shaft,12.67,-7.95,4.4,13.64,6.6)
    stone(shaft,12.54,-4.6,2.81,12.32,.27)
    for(let j=0;j<3;j++)windowBay(shaft,8.15+3.24*j,-4.436,1.99,2.22,j===1)
    for(const k of sides)windowBay(shaft+.49*k,17.63,-4.436,.55,1.32)
    for(const h of [6.13,16.2,19.35])cornice(shaft,-4.48,4.43,h)
    for(const k of sides)stone(shaft+1.96*k,11.17,-4.51,.3,9.65,.39)
  }
  function upper(){
    block(clay,0,12.63,-9.15,6.16,12.99,4.1)
    stone(0,10.45,-7.049,4.08,8.51,.26)
    arched(0,-6.9,6.72,6.52,1.47)
    for(const d of sides){
      stone(d*1.805,10.01,-6.785,.33,6.65,.47)
      windowBay(d*2.52,9.0,-7.085,.54,1.66)
      windowBay(d*2.52,12.61,-7.085,.54,1.66)
    }
    arch(0,level+13.24,-6.785,1.655,.36,.48)
    stone(0,15.18,-6.52,.38,.59,.25)
    stone(0,17.64,-5.6,6.23,2.98,3.3)
    for(let j=-2;j<=2;j++)windowBay(j*1.071,17.64,-3.95,.649,1.54)
    cornice(0,-3.95,6.26,19.06)
    // Circular light on the left roof pavilion, repeated on its return.
    frame(-31.2,-5.8,0,()=>{
      block(clay,0,16.92,0,6.73,6.15,7.21)
      for(const angle of [0,PI/2]){
        frame(0,0,angle,()=>{
          const v=angle?3.37:3.61
          stone(0,17.01,v,4.56,5.73,.175)
          for(const h of [17.36,19.95])cornice(0,v,6.81,h)
          for(let k=-2;k<=2;k++)bar(k*.53,19.22,v+.11,.17,.65)
          glassAt(0,17.35,v+.542,2.19,2.19,'schoolRound')
          for(const d of sides)frame(0,v+.566,0,()=>{
            for(let j=0;j<16;j++){
              const t=(j+.5)*PI/16
              part('box',cream,1.19*cos(t),level+17.35+d*1.19*sin(t),0,.23,.264,.35,0,stoneFinish,0,t*d)
            }
          })
          for(let k=0;k<4;k++)part('box',metal,0,level+17.35,v+.576,2.17,.045,.055,0,casing,0,k*PI/4)
        })
      }
    })
  }
  function plaque(d,text){
    const map=texture(256,1024,(g,w,h)=>{
      const foil=g.createLinearGradient(0,0,w,0)
      for(const [p,color] of [[0,'#896027'],[.13,'#ead99b'],[.47,'#fff0b8'],[.77,'#c6984a'],[1,'#816333']])foil.addColorStop(p,color)
      g.fillStyle=foil;g.fillRect(0,0,w,h)
      g.fillStyle='#8a1115';g.textAlign='center';g.textBaseline='middle'
      g.font='bold '+Math.floor(918/text.length)+'px STKaiti,KaiTi,"Noto Serif CJK SC",serif'
      Array.from(text).forEach((ch,i)=>g.fillText(ch,128,50+924*(i+.5)/text.length))
    })
    const mat=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x82745d,emissiveIntensity:.46})
    const u=d*3.65
    bar(u,3.1,-4.326,.85,3.25,.121,0x765638)
    part('plane',0xffffff,u,level+3.1,-4.26,.795,3.19,1,0,mat)
  }
  function lobby(){
    stone(0,5.755,-7.81,6.3,.82,7.04)
    block(0x122028,0,1.7,-8.85,6.18,7.28,4.6)
    glassAt(0,2.935,-6.5,6.16,4.79,'plane',true)
    for(let i=-2;i<=2;i++)bar(i*1.22,2.935,-6.46,.064,4.8)
    for(const h of [.58,2.79,3.47,4.51,5.29])bar(0,h,-6.455,6.16,.073)
    for(const d of sides){
      for(const u of [.13,1.09,1.35,2.33]){
        bar(u*d,1.61,-6.322,.038,.63,.041,0xd1b16c)
        for(const h of [1.34,1.88])bar(u*d,h,-6.38,.036,.037,.126,0xd1b16c)
      }
      bar(1.86*d,1.51,-6.396,2.36,.078,.044,0xc4ab59)
      bar(.6*d,1.51,-6.396,1.15,.078,.044,0xc4ab59)
      for(let i=1;i<11;i++)bar(3.069*d,.5*i,-5.45,.027,.017,2.1,0x807665)
      shade(2.54*d,landing,-5.37,1.24,.86)
      part('cone',0x905038,2.54*d,landing+.225,-5.37,.228,.45,.228)
      post(0xad6642,2.54*d,landing+.431,-5.37,.223,.067)
      post(0x493524,2.54*d,landing+.698,-5.37,.031,.52)
      for(let j=0;j<38;j++){
        const t=j*2.4
        part('crown',j%3?0x698434:0x435823,2.54*d+.215*sin(t),landing+.92+.21*sin(j*4),
          -5.37+.215*cos(t),.073,.047,.191,t,matte,.42+.34*sin(j))
      }
      warmPool(d*porch.x,landing,-4.35,4.73,5.2)
      part('disk',0xffe1b9,d*porch.x,level+porch.y,porch.z,.132,.048,.132,0,lightMat)
    }
    plaque(-1,'云南大学软件学院')
    plaque(1,'云南大学人工智能学院')
    // The screen content in event photographs is temporary.
    bar(0,3.595,-6.364,6.15,.522,.145,0x231e20)
    sign('软件学院　人工智能学院',0,level+3.59,-6.276,4.74,.343,'#ff6657')
    for(let i=-4;i<=4;i++){
      const u=i*1.65
      stone(u,.04,-3.82,1.648,1,1.2,ash)
      const tread=(first-last)/5
      for(let j=0;j<5;j++){
        const v=first-(j+.5)*tread,h=foot+(j+1)*rise-level
        stone(u,h-.45,v,1.647,.9,tread,0xbcb4a6)
        bar(u,h-.019,v+tread*.5,1.644,.023,.018,0x786f60)
      }
    }
    stone(0,.04,-5.47,6.19,1,2.1,ash)
  }
  function court(){
    for(let i=0;i<=4;i++){
      const u=wing*(i/2-1)
      grade.push(roadFloor(...front(u,0),ground(...front(u,0)))+.045)
    }
    for(let i=0;i<4;i++){
      const u=wing*(i/2-1),r=u+wing/2
      for(const [v,w] of [[0,first],[first,-7],[-7,-8.64]]){
        quad(0xc9beb0,[u,base(u,v),v],[r,base(r,v),v],[r,base(r,w),w],[u,base(u,w),w])
      }
    }
    // Park bicycles in the recessed side courts, outside the stair route.
    for(const d of sides){
      for(let i=0;i<6;i++){
        const u=d*(9.33+i*1.08),v=-6.33+.181*sin(i*4.13)
        frame(u,v,PI/2+.14*cos(i*1.34+d),()=>libraryBicycle([0x27536c,0x77512c,0x476557,0x803e37][i%4],base(u,v)+.003))
        mark(u,v,.68,1.59)
      }
      lamp(d*14.82,base(d*14.82,-2.73),-2.73)
      mark(d*14.82,-2.73,.36,.36)
      for(const u of [8.52,15.62]){
        const h=base(u*d,-6.36)
        post(iron,u*d,h+.37,-6.36,.045,.74)
      }
      box(iron,d*12.07,level+.726,-6.36,7.1,.075,.074)
    }
  }
  const yard=softwareYard({front,level,block,bar,stone,cornice,arched,windowBay,glassAt,clay,cream,ash,metal})
  const outline=[[41.7,0],[wing,0],[wing,-8.6],[tower,-8.6],[tower,-4.4],[portal,-4.4],
    [portal,-6.5],[-portal,-6.5],[-portal,-4.4],[-tower,-4.4],[-tower,-8.6],[-wing,-8.6],[-wing,0],[-39,0],...yard.back].map(p=>front(...p))
  function build(){
    forms.schoolRound=new T.CircleGeometry(.5,40)
    frame(x,z,a,()=>{
      court()
      for(const d of sides)wingBlock(d)
      block(clay,40.33,5.67,-5.5,2.68,16.37,11)
      stone(40.33,1,-5.5,2.69,6,11,ash)
      upper();lobby()
      yard.build()
    })
  }
  function students(){
    frame(x,z,a,()=>{
      for(const [u,v,yaw] of [[-10.6,-2.72,2.1],[-9.54,-3.41,-.98],[11.16,-4.96,2.92]]){
        pedestrian(u,base(u,v),v,yaw,'chatting')
      }
    })
  }
  function overview(){
    const [u,v]=front(0,22.6)
    state.target.set(x,level+9.1,z)
    const delta=V(u,level+9.9,v).sub(state.target)
    state.r=delta.length()*max(1,1.5/camera.aspect)
    state.pitch=Math.asin(delta.y/delta.length());state.yaw=a
  }
  return {name,x,z,a,front,local,level,landing,yard,outline,build,students,floorAt,blocked,overview,framed,framedLit}
})()
