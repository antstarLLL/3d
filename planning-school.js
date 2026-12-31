// The two ridges and the chamfer are traced in the same grid as the
// information school. The roof above the reported atrium is not surveyed.
function planningSchool({axes,wing,entry,view,wall,stairs,terrace}){
  const a=.366,at=axes(-111,-432,a)
  const main=wing(...at(-9.7,-23.1),a,42.6,17.8,5)
  const side=wing(...at(21,19),a,18.8,45.2,5)
  const corner=[[11.6,-32],[20.4,-32],[28,-24.4],[28,-3.6],[11.6,-3.6]]
  const sites=new Map([['建筑与规划学院',[main,side,{ring:corner.map(p=>at(...p))}]]])
  const hall=entry(main,0,-1.3,11.2,1.04),studio=entry(side,3,7.4,8.9,.94)
  const views={
    'college-architecture':view(hall,'建筑与规划学院 · 折角平台',75,69,-41,7,17,9),
    'architecture-court':view(hall,'建规学院 · 坡地前院',-9.8,3.35,30.5,6.86,5.2),
    'architecture-rain':{...view(hall,'建规学院 · 雨后窗前',-10.35,.9,3.46,1.69,-15,.17),clearance:1.68},
    'architecture-window':view(hall,'建规学院 · 红砖窗台',-19.8,4.27,4.65,6.36,-12.4,.17),
    'architecture-garden':view(hall,'建规学院 · 曲线绿篱',81,64,77,6,48,10)
  }
  const passages=[['建规学院主楼门阶',hall,8.45],['建规学院侧翼门阶',studio,7.5]]
  const fork=at(-12.2,15.5)
  const crossings=[
    ['建规学院坡地前院',[hall.front(0,8.45),at(-11,9.25),fork]],
    ['建规学院院内两翼',[at(-24,2),at(-11,2),at(-11,9.25)]]
  ]
  function approaches(add){
    add([at(-11,9.25),fork,[-115,-390],[-108,-358]],4.2)
    add([studio.front(0,7.5),at(.2,26.4),at(-6.6,25.2),fork],3.5)
  }

  function entrance(door){
    const y=door.landing,large=door===hall,w=large?6.16:4.84,d=large?2.87:2.04
    box(0x2e3a3c,0,y+1.6,.15,w+.33,3.21,.24)
    for(let i=0;i<4;i++){
      const u=(i-1.5)*w/4
      for(const [h,height] of [[1.23,2.42],[2.87,.71]]){
        registerPane(u,y+h,.31,w/4-.068,height)
        part('plane',0xa7bdc4,u,y+h,.31,w/4-.068,height,1,0,softwareSchool.framed)
      }
      box(iron,u,y+2.487,.36,w/4,.087,.115,0,casing)
    }
    const bronze=0x645343
    for(const s of sides){
      box(0xc7ab70,s*.186,y+1.27,.434,.055,.86,.083,0,casing)
      const x=s*(w/2+.58)
      box(0x857965,x,y+1.52,.48,.97,3.4,.96)
      for(let i=0;i<6;i++)
        box(0xe2d5c1,x,y+.27+i*.54,.56,1,.522,1.1,0,stoneFinish)
      if(large){
        box(bronze,x,y+1.58,d-.35,.42,3.24,.42,0,casing)
        box(granite,x,y+.22,d-.35,.61,.44,.61,0,stoneFinish)
        mark(x,d-.35,.61,.61)
      }
      mark(x,.56,1,1.1)
      box(ivory,s*1.47,y+3.16,d*.64,.97,.06,.19,0,lightMat)
      warmPool(s*1.47,y+.015,d*.69,2.4,1.7)
    }
    const length=w+3.26
    box(bronze,0,y+3.26,d/2,length,.15,d+.22,0,casing)
    box(0xe5dbc9,0,y+3.71,d/2,length-.28,.81,d,0,stoneFinish)
    box(bronze,0,y+4.14,d/2,length+.07,.11,d+.25,0,casing)
    if(large){
      sign('建筑与规划学院',0,y+3.72,d+.02,5.62,.715,'#463629','serif',1024)
      stairs(door,{depth:3.27,count:3,run:.58,rise:.15,toeZ:8.45,exit:5.6,apron:0xc1b6a4})
    }else stairs(door,{depth:2.65,count:3,run:.55,rise:.15,toeZ:7.5,exit:1.75})
  }

  function teachingWing(b,door){
    const {w,d,x,z}=b,y=door.landing,top=y+4.26*b.levels
    const foot=min(...b.ring.map(p=>ground(...p)))-.7
    frame(x,z,a,()=>{
      box(b===main?0xbb6f50:0xb96749,0,(top+foot)/2,0,w,top-foot,d,0,collegeFinish.brickwork)
      // Only the upper floors project above the lower connecting roof.
      for(let j=0;j<4;j++)wall(b,j,y,top,door,0xe5d9c6)
      roof(0,top+.35,0,w,d,3.12,roofRed,min(w,d)/2+.28)
      if(b===main){
        // The strip of repeated pale bays behind the ridge is visible
        // from above. Its exact construction is unknown.
        const span=w-.86
        frame(0,-d/2-3,0,()=>{
          box(0x9e9382,0,top-.39,0,span,.34,6.06,0,stoneFinish)
          for(let i=-5;i<=5;i++){
            const u=i*(span-.18)/10
            box(0xbfb8a9,u,top+.07,0,.15,.61,5.97,0,casing)
            beam(0x8b7c6a,[u,top-2.82,3.03],[u,top-.54,-1.87],.16)
          }
          for(let j=-5;j<=5;j++)box(0xcebeab,0,top+.4,j*.53,span,.115,.19,0,casing)
        })
      }else{
        // Recessed horizontal shades over the windows facing the trees.
        for(let j=1;j<b.levels;j++){
          const h=y+4.26*j+3.8
          box(0x987d64,-w/2-.23,h,0,.71,.14,d-.43,0,casing)
          box(0xd9cbb9,-w/2-.66,h+.05,0,.19,.19,d-.34,0,stoneFinish)
        }
      }
    })
  }

  function connector(){
    const base=ground(...at(20,-18))+.45,top=base+4*4.26,low=base-2.5
    const point=([u,v],h)=>[u,h,v]
    frame(...at(0,0),a,()=>{
      for(let i=0;i<corner.length;i++){
        const p=corner[i],end=corner[(i+1)%corner.length]
        triangle(0xd7cbb6,[19.8,top,-18],point(end,top),point(p,top))
        // Stop at the two bearing walls but close the exposed court return.
        if(i===3)continue
        const q=i===4?[11.6,-14.2]:end
        const dx=q[0]-p[0],dz=q[1]-p[1],span=hypot(dx,dz)
        // Local +Z faces the road, including the angled corner window.
        frame((p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(dz,-dx),()=>{
          box(0xc8b49b,0,(top+low)/2,-.14,span,top-low,.28,0,stoneFinish)
          box(0x877967,0,base-.32,.036,span,.65,.22,0,stoneFinish)
          const bays=Math.round(span/2.34),pitch=(span-.88)/bays
          for(let j=0;j<4;j++){
            const h=base+j*4.26
            for(let k=0;k<bays;k++){
              const u=(k+.5-bays/2)*pitch
              registerPane(u,h+2.19,.095,pitch-.17,3.21)
              part('plane',j===3?0xacc0bc:0x8ca2a3,u,h+2.19,.095,pitch-.17,3.21,1,0,
                (j+k)%5?softwareSchool.framed:softwareSchool.framedLit)
              box(iron,u,h+2.97,.148,pitch-.12,.069,.089,0,casing)
            }
            box(0xdecfb7,0,h+.29,.15,span,.48,.42,0,stoneFinish)
            box(0x806d58,0,h+.53,.26,span,.076,.36,0,casing)
          }
          for(let k=0;k<=bays;k++)
            box(0x74665b,(k-bays/2)*pitch,(top+base)/2,.118,.17,top-base,.31,0,casing)
          for(const s of sides)
            box(0xebe1ce,s*(span-.46)/2,(top+low)/2,.056,.5,top-low,.45,0,stoneFinish)
          box(coping,0,top+.02,.085,span+.34,.68,.55,0,stoneFinish)
        })
      }
      // Show the dark patch as a surfaced roof panel. An atrium on the
      // fourth floor alone does not establish an opening to the sky.
      box(0x958774,17.72,top+.08,-9.11,11.3,.16,9.38,0,stoneFinish)
      box(0x514d4a,17.72,top+.185,-9.11,10.87,.065,8.95)
      for(let i=-2;i<=2;i++)box(0x786c60,17.72+i*2.06,top+.24,-9.11,.091,.086,8.95)
    })
  }

  function build(){
    hall.draw=()=>entrance(hall)
    studio.draw=()=>entrance(studio)
    teachingWing(main,hall)
    teachingWing(side,studio)
    connector()
    terrace(at,-28.1,-16.6,-13.94,9.25,0x9e9282,0x847566)
    terrace(at,-16.6,-5.4,-5.75,9.25,0xc1b6a4,0x978979)
    terrace(at,4.1,27.6,41.83,47.8)
  }
  function furniture(bench){
    for(const [u,v,turn] of [[-26.5,-8,PI/2],[-26.5,3.4,PI/2],[8.6,43.5,0],[21,43.5,0]]){
      const [x,z]=at(u,v)
      bench(x,z,ground(x,z)+.125,a+turn)
    }
  }

  // Two campus roads enclose a narrow planted strip opposite the side wing.
  // Sample the curves in metres so the hedge follows the sloping soil.
  function ribbon(points,tint,r){
    const curve=new T.CatmullRomCurve3(points.map(([u,v])=>V(u,0,v)))
    const samples=curve.getSpacedPoints(Math.ceil(curve.getLength()/(r*1.13)))
    const color=rgb(tint)
    for(const p of samples){
      const [x,z]=at(p.x,p.z)
      if(roadFloor(x,z)===-Infinity)
        campusPlants.shrub(x,soilHeight(x,z)+r*.53,z,r*(1+.07*sin(p.z*4)),color)
    }
  }
  function plant(){
    ribbon([[45,-39],[48,-44],[61,-44],[64,-39],[64,29],[60,33],[48,33],[45,29],[45,-39]],0x446537,.96)
    ribbon([[49,-33],[59,-32],[60,-26],[54,-24],[49,-18],[51,-10],[57,-6],[61,2],[57,11],[52,15],[53,24],[59,27]],0x97b63b,1.24)
    ribbon([[61,-16],[55,-17],[54,-13],[60,-10],[62,-6]],0x83a734,1.04)
    ribbon([[48,7],[53,5],[54,1],[49,-2]],0xa8bb48,1.18)
    ribbon([[60,15],[57,19],[61,22]],0x91af38,1.12)
    for(const [u,v,h=10] of [[-35,-29],[-35,-18],[-24,-43],[-15,-45],[-1,-43],[13,-42],[22,-43],
      [-34,-5],[-33,6],[-33,14],[0,-8,8],[3,1],[1,10],[3,18,8],
      [-25,24],[-34,30],[-41,42],[-30,50],[-8,43],[0,52],[11,56],[25,54],[55,46]]){
      const [x,z]=at(u,v)
      if(!inBlock(x,z,1)&&roadFloor(x,z)===-Infinity)tree(x,z,h,u===3?'cherry':'elm',soilHeight(x,z))
    }
    for(const [u,v] of [[-26.5,6.85],[-3.68,5.9],[1.7,30.1],[-11,34]]){
      const [x,z]=at(u,v)
      lamp(x,roadFloor(x,z,soilHeight(x,z)),z)
    }
  }
  return {sites,views,passages,crossings,approaches,build,furniture,plant}
}
