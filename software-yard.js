// Local metres in the frame of the software school entrance. Roof extents
// and the open court follow overhead imagery. Window pitches, equipment,
// the covered link and the rear threshold are approximate exterior details.
function softwareYard({front,level,block,bar,stone,cornice,arched,windowBay,glassAt,clay,cream,ash,metal}){
  const back=[[-39,-13],[-43,-13],[-43,-25],[-39,-25],[-39,-26],[-31,-26],
    [-31,-30],[31,-30],[31,-25],[40,-25],[40,-74],[61,-74],[61,-22],[54,-22],[54,-11],[41.7,-11]]
  const annex=[[4,-54],[4,-72],[34,-72],[34,-54]].map(p=>front(...p))
  const bridge={x:37,z:-64,width:6.16,depth:4.36,bottom:7.48}
  const terrain=(u,v)=>ground(...front(u,v))
  const stepTop=level+1.76,stepBottom=terrain(0,-34.4)+.12
  const ascent=v=>clamp((v+34.4)/2.52)
  function floorAt(u,v,y){
    if(abs(u)>3.1||v< -34.4||v> -30)return y
    return max(y,mix(stepBottom,stepTop,ascent(v)))
  }
  function blocked(u,v){
    if(v< -34.4||v> -30)return false
    return abs(abs(u)-3)<.3||abs(u)<3&&v> -30.56
  }
  function paths(){
    const walk=(pts,w)=>path(pts.map(p=>front(...p)),w)
    // Follow the uphill side of the old spur, keeping the walk clear of
    // the front wings. The narrow lane continues beneath the upper link.
    walk([[-53,9.2],[-53,-17],[-50,-29],[-42,-34.8],[-21,-35.5],[0,-36.1],[28,-36.1],[37,-38.6]],3.9)
    walk([[1.6,-49.3],[6,-49.3],[21,-49.3],[37,-49.3]],4.5)
    walk([[2.8,-49.3],[1.1,-42],[0,-36.1]],3.1)
    walk([[37,-38.6],[37,-49.3],[37,-62],[37,-75],[32,-80],[16,-81],[1,-81]],3.1)
    walk([[32,-80],[49,-81],[58,-81],[67,-76],[68,-52],[68,-20],[68,7.5]],3.4)
  }
  // Hip tiles around a flat maintenance strip, with a deeper eave than the
  // flat-roofed links. Reuse the campus shader and near/far roof geometry.
  function pitchedRoof(u,v,a,y,w,d,service,inset=d/2+.53-3.35){
    frame(u,v,a,()=>{
      const half=w/2+.53,depth=d/2+.53,k=inset,rise=2.42
      const top=level+y+rise
      stone(0,y-.1,0,2*half,.42,2*depth)
      block(0x684739,0,y+.18,0,2*half,.24,2*depth)
      tiledRoof(0,level+y,0,half,depth,rise,0xd08153,k)
      block(0x534b46,0,y+rise-.14,0,2*(half-k),.28,2*(depth-k),stoneFinish)
      for(const j of sides){
        for(const i of sides)ridgeTiles([i*half,level+y+.31,j*depth],[i*(half-k),top,j*(depth-k)],0xba6442)
        bar(0,y+rise+.06,j*(depth-k),2*(half-k),.2,.21,0x955237)
        bar(j*(half-k),y+rise+.06,0,.21,.2,2*(depth-k),0x955237)
      }
      service(y+rise)
    })
  }
  function roofLouver(u,v,y,w,d){
    stone(u,y+.1,v,w+.24,.2,d+.23,0xaaa092)
    bar(u,y+.41,v,w,.46,d,0x555752)
    for(let i=0;i<4;i++)bar(u,y+.26+i*.107,v+d/2,w-.12,.046,.062,0x828279)
    stone(u,y+.69,v,w+.12,.1,d+.13,0xb5ada0)
  }
  function mainRoofService(y){
    // The main bar has a row of transverse joints and a wider central crossing.
    for(const [u,w,tint] of [[-22.2,4.6,0x504a45],[-16.9,5.8,0x625954],[-10.1,7.2,0x544d48],
      [-4.2,4.1,0x4b4542],[3.5,8.7,0x605650],[11.8,6.9,0x55504a],[20.11,9.37,0x514945]]){
      block(tint,u,y+.02,-.52,w,.04,4.83,stoneFinish)
      bar(u-w/2,y+.054,-.52,.09,.074,4.83,0x827367)
    }
    stone(-.51,y+.076,.09,1.27,.15,6.28,0x897a6d)
    bar(0,y+.046,2.29,48.8,.088,.17,0x776859)
    roofLouver(-16.1,1.02,y,1.92,1.48)
    roofLouver(14.52,-.47,y,1.3,1.12)
  }
  function returnRoofService(y){
    // One end of the long wing carries the bulk of the plant. The dark
    // bands step in behind it as the maintenance strip approaches the hip.
    block(0x47433f,-4.39,y+.026,0,30.07,.052,7.56,stoneFinish)
    block(0x48413a,15.08,y+.026,-.45,8.84,.052,5.98,stoneFinish)
    stone(15.08,y+.095,3.02,8.82,.19,.83,0x9d775e)
    for(const u of [-18.45,-16.4,-11.7,-4.8,3.38,10.61,16.95]){
      bar(u,y+.055,-.17,.096,.075,5.3,0x74675b)
    }
    bar(-4.39,y+.08,-3.01,29.72,.1,.16,0x8b7b6b)
    stone(-9.82,y+.48,1.35,4.95,.96,2.8,0xc7c0ad)
    stone(-9.82,y+1.02,1.35,5.19,.19,3.03,0xd6d0bf)
    roofLouver(-15.25,-.38,y,2.22,2.22)
    roofLouver(-2.41,-1.39,y,1.49,1.39)
    bar(1.2,y+.1,1.56,7.27,.11,.11,0x9d8972)
  }
  function serviceScreen(u,v,y,w,d,bays){
    const pitch=w/bays
    block(0x70675e,u,y+.04,v,w,.08,d,stoneFinish)
    for(const s of sides)bar(u,y+.29,v+s*(d/2-.055),w,.14,.11,0xa79b89)
    for(let i=0;i<=bays;i++)bar(u-w/2+i*pitch,y+.29,v,.13,.17,d,0xb9ad9c)
    for(const s of sides)bar(u,y+.22,v+s*d/4,w,.09,.075,0x9b8e7f)
  }
  // Face local +z is always outward. The sill line stays horizontal while
  // the stone base extends to the downhill edge of each particular wall.
  function face(x,z,angle,width,bays,base,top,storeys,{door=false,drains=[]}={}){
    frame(x,z,angle,()=>{
      const pitch=width/bays,cap=base+3.78,dy=(top-cap)/storeys
      const low=min(...sides.map(d=>ground(...world(d*width*.5,0))))-level-.83
      stone(0,(low+cap)/2,.014,width,cap-low,.156,ash)
      for(let h=cap-.48;h>low;h-=.48)bar(0,h,.097,width,.018,.021,0x928d84)
      cornice(0,0,width,cap)
      cornice(0,0,width,top-.27)
      for(let i=0;i<bays;i++){
        const t=(i+.5)*pitch-width/2
        if(!door||abs(t)>3.46)arched(t,.106,base+.58,1.55,.79)
        const w=min(2.04,pitch*.51)
        stone(t,(cap+top)/2,.046,w+.75,top-cap-.6,.19)
        for(let j=0;j<storeys;j++){
          const y=cap+dy*(j+.49)
          windowBay(t,y,.144,w,min(dy*.62,2.24),(i*3+j*7+width)%8<2)
        }
        if(i%3===2&&i<bays-1){
          const u=t+pitch/2
          block(0xac674d,u,(cap+top)/2,.13,.55,top-cap-.7,.39,masonry)
          stone(u,top-.79,.17,.73,.26,.54)
        }
      }
      for(const s of sides){
        const u=s*(width/2-.47)
        stone(u,(cap+top)/2,.095,.57,top-cap-.67,.28)
        if(drains.includes(s))collegeFinish.downpipe(u,level+cap,level+top,.228)
      }
    })
  }
  function flatWing(u,v,w,d,h,roof=0x827d75){
    block(clay,u,(h-3)/2,v,w,h+3,d,masonry)
    stone(u,h,v,w+.36,.36,d+.36)
    block(roof,u,h+.19,v,w-.24,.16,d-.24,stoneFinish)
    for(const s of sides){
      stone(u,h+.4,v+s*(d/2-.08),w,.65,.23)
      stone(u+s*(w/2-.08),h+.4,v,.23,.65,d)
    }
  }
  function wings(){
    block(clay,0,8.15,-20.5,62,22.3,19,masonry)
    face(0,-30,PI,62,15,1.61,19.3,4,{door:true,drains:sides})
    pitchedRoof(0,-20.5,0,19.3,62,19,mainRoofService)
    for(const d of sides){
      // The high central volume is visible above both low shoulders.
      frame(d*31,-20.5,d*PI/2,()=>{
        for(let i=-2;i<=2;i++)windowBay(i*3.61,17.18,0,1.78,1.97,i===1)
        cornice(0,0,19,19.01)
      })
      for(let i=0;i<3;i++)windowBay(d*(22.67+i*3.17),17.31,-10.98,1.54,1.88,i===2)
      cornice(d*25.95,-11,10.1,19.06)
    }
    flatWing(-35,-18.5,8,15,13.85)
    flatWing(-41,-19,4,12,13.84)
    flatWing(42.5,-18,23,14,13.85)
    serviceScreen(-23.84,-4.41,14.06,6.89,5.23,4)
    serviceScreen(-36.65,-5.36,14.06,3.81,6.3,3)
    serviceScreen(28.52,-3.13,14.06,17.84,3.26,8)
    serviceScreen(45,-14.68,14.12,14.82,4.65,7)
    roofLouver(48.85,-19.58,14.12,2.49,2.08)
    stone(-36.03,14.134,-19.35,5.34,.084,6.92,0xaca498)
    serviceScreen(-37.61,-14.33,14.125,7.34,2.82,4)
    face(-39,-6.5,-PI/2,13,3,.14,13.86,3,{drains:[-1]})
    face(-43,-19,-PI/2,12,3,-.1,13.86,3,{drains:[-1]})
    face(-41,-25,PI,4,1,.25,13.86,3)
    face(-41,-13,0,4,1,-.1,13.86,3)
    face(-35,-26,PI,8,2,.25,13.86,3)
    face(41.7,-5.5,PI/2,11,3,.46,13.86,3)
    face(47.85,-11,0,12.3,3,.67,13.86,3,{drains:[1]})
    face(54,-16.5,PI/2,11,3,1.08,13.86,3)
    face(35.5,-25,PI,9,2,1.26,13.86,3)
    // White setback with paired openings above the lower right wing.
    stone(31,15.62,-8.12,17.6,3.5,5.32)
    for(const u of [23.65,32.71]){
      for(const d of sides)windowBay(u+d*.58,15.83,-5.44,.74,1.37)
    }
    cornice(31,-5.46,17.6,17.32)
    stone(31,17.39,-8.12,18.08,.32,5.77)
    // The long return climbs almost four metres from the entrance road.
    block(clay,50.5,8.66,-48,21,23.32,52,masonry)
    face(61,-48,PI/2,52,13,3.37,20.32,4,{drains:sides})
    face(40,-49.5,-PI/2,49,12,3.37,20.32,4,{drains:sides})
    face(50.5,-74,PI,21,5,3.37,20.32,4)
    face(57.5,-22,0,7,2,1.5,20.32,4)
    frame(47,-22,0,()=>{
      for(let i=-1;i<=1;i++)windowBay(i*4.76,17.28,0,2.01,2.48,i===1)
      cornice(0,0,14,20.03)
    })
    pitchedRoof(50.5,-48,PI/2,20.32,52,21,returnRoofService,6.8)
    flatWing(19,-63,30,18,13.6,0x45413e)
    stone(19,13.913,-55.68,29.28,.098,2.59,0xad9f8d)
    stone(32.24,13.913,-62.84,2.8,.098,11.74,0xb0a494)
    serviceScreen(16.19,-55.56,13.96,20.12,1.96,8)
    for(const [u,v,d] of [[8.93,-64.16,13.81],[15.51,-64.16,13.81],[23.07,-64.16,13.81],
      [28.93,-63.67,12.9]]){
      bar(u,13.88,v,.071,.055,d,0x6b6159)
    }
    bar(18.3,13.88,-65.71,24.98,.052,.078,0x5c524b)
    for(const [u,v,h] of [[8.67,-68.6,.49],[19.39,-68.12,.39],[26.06,-68.64,.59]]){
      stone(u,13.97,v,.81,.19,.81,0x989186)
      part('post',0x575b5c,u,level+14.05+h/2,v,.17,h,.17,0,casing)
      part('post',0x817b75,u,level+14.08+h,v,.27,.09,.27,0,casing)
    }
    roofLouver(32.1,-64.41,13.96,1.63,2.15)
    face(19,-54,0,30,7,2.64,13.6,2,{drains:[-1]})
    for(const d of sides){
      const drains=d===1?sides:[-1]
      face(19+d*15,-63,d*PI/2,18,4,3.16,13.6,2,{drains})
    }
    face(19,-72,PI,30,7,3.25,13.6,2)
    skybridge()
  }
  function skybridge(){
    // The glazing sits between the floor and roof beams. Paired brackets
    // carry the underside into the two walls while the lane passes below.
    const {x,z,width,depth,bottom}=bridge
    const deck=bottom+.28,head=bottom+3.57,mid=(deck+head)/2
    stone(x,deck,z,width,.56,depth,0x97918a)
    block(0x283a40,x,mid,z,width-.16,head-deck-.3,depth-.62)
    stone(x,head+.15,z,width+.06,.42,depth+.03,0xa29b90)
    for(const d of sides){
      const v=z+d*1.53
      bar(x,bottom-.094,v,width,.214,.183,0x46443f)
      for(const s of sides){
        const u=x+s*2.98
        bar(u,bottom-.43,v,.22,.88,.36,0x61574d)
        beam(0x4d4a43,[u,level+bottom-.79,v],[u-s*1.12,level+bottom-.13,v],.17,.22)
      }
    }
    for(const u of [-2.31,-.77,.77,2.31])bar(x+u,bottom-.069,z,.1,.16,depth-.32,0x655e54)
    for(const d of sides)frame(x,z+d*1.93,d===1?0:PI,()=>{
      glassAt(0,mid+.035,.055,width-.39,head-deck-.35)
      for(let j=-2;j<=2;j++)bar(j*1.14,mid+.021,.11,.076,head-deck-.18,.106)
      for(const u of sides){
        bar(u*2.89,mid,.096,.18,head-deck,.22,0x64594e)
        bar(u*2.76,mid,.13,.053,head-deck-.37,.14)
      }
      for(const h of [deck+.23,mid-.71,head-.12])bar(0,h,.108,width-.31,.093,.129)
      bar(0,head+.03,.15,width,.17,.28,0x73695e)
      bar(0,deck-.11,.182,width,.115,.22,0x65594e)
    })
  }
  function stair(){
    const y=stepTop-level,count=4,depth=2.52/count,rise=(stepTop-stepBottom)/count
    frame(0,-30,PI,()=>{
      stone(0,y-.83,.94,5.86,1.66,1.88,ash)
      for(let i=0;i<count;i++){
        const h=y-(i+1)*rise,v=1.88+(i+.5)*depth
        stone(0,h-.57,v,5.88,1.14,depth,0xc9beb0)
        bar(0,h-.024,v+depth/2,5.86,.028,.035,0x7a7263)
      }
      for(const d of sides){
        stone(d*3,y-.75,1,.33,1.89,2)
        stone(d*3,y+.217,1,.42,.196,2.04,0xbfb2a0)
        for(let i=0;i<count;i++){
          const h=y-.66-i*rise,v=1.88+(i+.5)*depth
          stone(d*3,h,v,.33,1.61,depth)
          stone(d*3,h+.84,v,.42,.118,depth-.014,0xbfb2a0)
        }
        for(const z of [.42,1.88,3.14,4.4]){
          const h=stepBottom+ascent(-30-z)*(stepTop-stepBottom)
          post(0x564f46,d*3,h+.51,z,.055,1.07)
        }
        beam(metal,[d*3,stepTop+1.04,.42],[d*3,stepTop+1.04,1.88],.085)
        beam(metal,[d*3,stepTop+1.04,1.88],[d*3,stepBottom+1.04,4.4],.085)
      }
      bar(0,y+1.67,.12,5.7,3.34,.33)
      glassAt(0,y+1.64,.3,5.44,3.23,'plane',true)
      for(let j=-2;j<=2;j++)bar(j*1.35,y+1.63,.35,.075,3.26,.11)
      for(const h of [.1,2.44,3.23])bar(0,y+h,.35,5.52,.08,.12)
      for(const d of sides){
        bar(d*.16,y+1.26,.49,.048,.82,.049,0xcfb688)
        stone(d*3.06,y+1.83,.24,.47,3.84,.62)
      }
      stone(0,y+3.5,1.16,7.13,.34,2.49)
      bar(0,y+3.73,1.16,7.23,.096,2.62)
      for(const d of sides){
        part('disk',0xffe8b8,1.68*d,stepTop+3.32,1.43,.16,.04,.16,0,lightMat)
        warmPool(d*1.61,stepTop,.95,2.55,1.71)
      }
    })
  }
  function garden(){
    // A central grove between the parallel walks. Use the actual terrain
    // below each plant rather than a single level platform over the slope.
    for(const [x,z,h] of [[5,-42,7],[11,-44,9],[17,-41,7.6],[24,-44,8.2],[29,-41,6.4],
      [-27,-32,7],[-16,-32,7.2],[-9,-32,6.5],[-46,-12,8.1],[-47,-21,7],
      [76,-33,10],[76,-47,9.6],[74,-59,9.5],[22,-76,6.5],[11,-76,7.6]]){
      const p=front(x,z)
      tree(x,z,h,h===7?'cherry':'elm',ground(...p))
      for(let j=-1;j<=1;j++){
        const u=x+1.15*j,v=z+sin(x+j)*.73
        hedge(u,soilHeight(...front(u,v)),v,1.06+.2*cos(j+x))
      }
    }
    for(const [x,z] of [[-48,-27],[-22,-32.5],[5,-39.2],[26,-39.2],[32,-46],[33,-77],[64,-37],[64,-60]]){
      lamp(x,soilHeight(...front(x,z)),z)
      mark(x,z,.26,.26)
    }
  }
  function furniture(bench){
    for(const [u,v,angle] of [[9,-39.3,0],[20.5,-39.3,0],[14,-46,PI],[70.9,-47,-PI/2]]){
      const y=terrain(u,v)
      frame(u,v,angle,()=>{
        block(granite,0,y-level-.36,0,3.24,.86,1.53,stoneFinish)
        bench(0,0,y+.07,0)
        mark(0,0,2.28,.63)
      })
    }
  }
  function build(){wings();stair();garden()}
  return {back,annex,bridge,build,paths,floorAt,blocked,furniture}
}
