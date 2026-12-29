// Local metres in the frame of the software school entrance. Roof extents
// and the open court follow overhead imagery. Window pitches, the covered
// link and the rear threshold are estimates, not an interior floor plan.
function softwareYard({front,level,block,bar,stone,cornice,arched,windowBay,glassAt,clay,cream,ash,metal}){
  const back=[[-39,-13],[-43,-13],[-43,-25],[-39,-25],[-39,-26],[-31,-26],
    [-31,-30],[31,-30],[31,-25],[40,-25],[40,-74],[61,-74],[61,-22],[54,-22],[54,-11],[41.7,-11]]
  const annex=[[4,-54],[4,-72],[34,-72],[34,-54]].map(p=>front(...p))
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
  function pitchedRoof(u,v,a,y,w,d){
    frame(u,v,a,()=>{
      const half=w/2+.53,depth=d/2+.53,k=depth-3.35,rise=2.42
      const top=level+y+rise
      stone(0,y-.1,0,2*half,.42,2*depth)
      block(0x684739,0,y+.18,0,2*half,.24,2*depth)
      tiledRoof(0,level+y,0,half,depth,rise,0xd08153,k)
      block(0x776d63,0,y+rise-.14,0,2*(half-k),.28,2*(depth-k))
      for(const j of sides){
        for(const i of sides)ridgeTiles([i*half,level+y+.31,j*depth],[i*(half-k),top,j*(depth-k)],0xba6442)
        bar(0,y+rise+.06,j*(depth-k),2*(half-k),.2,.21,0x955237)
        bar(j*(half-k),y+rise+.06,0,.21,.2,2*(depth-k),0x955237)
      }
      for(let x=-half+k+2;x<half-k;x+=4.3)bar(x,y+rise+.04,0,.094,.1,6.5,0x554e49)
      for(const x of [-w*.21,w*.19]){
        stone(x,y+rise+.37,-.36,2.28,.73,1.88,0xbbb4a9)
        for(let j=0;j<5;j++)bar(x,y+rise+.15+.108*j,.6,1.88,.062,.09)
        bar(x,y+rise+.8,-.36,2.53,.14,2.05,0x78726b)
      }
    })
  }
  function downpipe(x,bottom,top){
    const y=(bottom+top)/2
    part('post',0x76675a,x,level+y,.47,.085,top-bottom,.085,0,casing)
    part('post',metal,x,level+bottom-.04,.47,.116,.84,.116,0,casing)
    part('post',0x7d7164,x,level+bottom+.38,.47,.14,.098,.14,0,casing)
    for(let h=bottom+.36;h<top;h+=2.3){
      bar(x,h,.28,.23,.063,.49,0x64554a)
      part('post',metal,x,level+h,.47,.104,.074,.104,0,casing)
    }
    bar(x,top,.35,.35,.36,.51,0x6b574c)
  }
  // Face local +z is always outward. The sill line stays horizontal while
  // the stone base extends to the downhill edge of each particular wall.
  function face(x,z,angle,width,bays,base,top,storeys,door=false){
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
        if(width>10)downpipe(u,ground(...world(u,0))-level,top-.26)
      }
    })
  }
  function flatWing(u,v,w,d,h){
    block(clay,u,(h-3)/2,v,w,h+3,d,masonry)
    stone(u,h,v,w+.36,.36,d+.36)
    block(0x827d75,u,h+.19,v,w-.24,.16,d-.24)
    for(const s of sides){
      stone(u,h+.4,v+s*(d/2-.08),w,.65,.23)
      stone(u+s*(w/2-.08),h+.4,v,.23,.65,d)
    }
  }
  function wings(){
    block(clay,0,8.15,-20.5,62,22.3,19,masonry)
    face(0,-30,PI,62,15,1.61,19.3,4,true)
    pitchedRoof(0,-20.5,0,19.3,62,19)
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
    face(-39,-6.5,-PI/2,13,3,.14,13.86,3)
    face(-43,-19,-PI/2,12,3,-.1,13.86,3)
    face(-41,-25,PI,4,1,.25,13.86,3)
    face(-41,-13,0,4,1,-.1,13.86,3)
    face(-35,-26,PI,8,2,.25,13.86,3)
    face(41.7,-5.5,PI/2,11,3,.46,13.86,3)
    face(47.85,-11,0,12.3,3,.67,13.86,3)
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
    face(61,-48,PI/2,52,13,3.37,20.32,4)
    face(40,-49.5,-PI/2,49,12,3.37,20.32,4)
    face(50.5,-74,PI,21,5,3.37,20.32,4)
    face(57.5,-22,0,7,2,1.5,20.32,4)
    frame(47,-22,0,()=>{
      for(let i=-1;i<=1;i++)windowBay(i*4.76,17.28,0,2.01,2.48,i===1)
      cornice(0,0,14,20.03)
    })
    pitchedRoof(50.5,-48,PI/2,20.32,52,21)
    flatWing(19,-63,30,18,13.6)
    for(let i=0;i<4;i++){
      const u=9.2+i*6.5
      bar(u,13.88,-63,.08,.07,17.6,0x665e59)
      stone(u,14.04,-68.6,1.56,.39,1.56,0xada7a0)
      part('post',0x565c60,u,level+14.53,-68.6,.31,.63,.31,0,casing)
      part('post',0x888583,u,level+14.91,-68.6,.49,.14,.49,0,casing)
    }
    face(19,-54,0,30,7,2.64,13.6,2)
    face(19,-72,PI,30,7,3.25,13.6,2)
    for(const d of sides)face(19+d*15,-63,d*PI/2,18,4,3.16,13.6,2)
    // Glazed link over the through walk. The supporting walls are the
    // two occupied footprints, so no extra road-level collider is needed.
    block(0x77716a,37,7.76,-64,6.16,.56,4.36)
    block(0x283a40,37,9.5,-64,6,3.12,3.83)
    stone(37,11.2,-64,6.22,.42,4.39)
    for(const x of [34.7,39.3]){
      beam(metal,[x,level+7.44,-66],[x,level+7.44,-62],.18,.23)
      for(const v of [-65.5,-62.5]){
        const y=level+7.435
        beam(metal,[x,y,v],[x<37?34:40,y-.87,v],.139)
      }
    }
    for(const d of sides)frame(37,-64+d*1.93,d===1?0:PI,()=>{
      glassAt(0,9.52,.06,5.95,2.94)
      for(let j=-2;j<=2;j++)bar(j*1.2,9.52,.1,.073,3.15,.12)
      bar(0,10.24,.1,6,.082,.12)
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
        for(let i=0;i<count;i++)stone(d*3,y-.66-i*rise,1.88+(i+.5)*depth,.33,1.61,depth)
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
  return {back,annex,build,paths,floorAt,blocked,furniture}
}
