// Site axes follow the three aligned aerial frames in 方案/学院外观.js.
// The outlines locate roof masses. The doors and heights are estimates.
function collegeWings({axes,wing,entry,view,wall,stairs,terrace}){
  const ma=-.8,aa=-.586,ea=.35
  const malaya=axes(-412,112,ma),astro=axes(-517,-226,aa),econ=axes(40,-585,ea)
  const upper=wing(...malaya(9.8,-27.9),ma,61,17.6,4)
  const lower=wing(...malaya(11,46),ma,64.3,18.5,4)
  const gate=entry(upper,0,0,16,.54)
  const west=wing(...astro(-19.1,-18.5),aa,19.6,16.7,3)
  const east=wing(...astro(17,-16.9),aa,43.6,16.3,4)
  const hall=wing(...astro(5.6,2.5),aa,20.8,22.5,3)
  const long=wing(...astro(-8.6,21),aa,46.2,14.5,4)
  const court=entry(hall,3,0,11.5,.58)
  const octagon={ring:Array.from({length:8},(_,i)=>{
    const a=(i+.5)*PI/4
    return astro(32+12.55*cos(a),22+12.55*sin(a))
  })}
  const red=wing(...econ(.95,-12.1),ea,19,40,5)
  const porch=entry(red,3,-5,9.8,.77)
  const annex={ring:[[-18,1.5],[-8.55,1.5],[-8.55,7.9],[9.7,7.9],[9.7,17.1],[-1.6,21.6],[-11,21.6],[-18,13.8]].map(p=>econ(...p))}
  const sites=new Map([
    ['马来亚学院',[upper,lower]],
    ['天文学系',[west,east,hall,long,octagon]],
    ['经济学院',[red,annex]]
  ])
  const passages=[['马来亚学院门廊',gate,18],['天文楼入口及前坪',court,30],['经济学院门阶',porch,5.25]]
  const views={
    'college-malaya':view(gate,'云南马来亚学院 · 牌墙与门廊',-12,4.2,33,6.75),
    'college-astronomy':view(court,'天文楼 · 楼翼与八角屋面',95,61,-48,4.25),
    'college-economics':view(porch,'经济学院 · 侧院与坡顶',35,34,33,8.5,6,-4)
  }

  function approaches(add){
    // The two structures are on different grades. Let the path track the
    // hillside between them, with a bend around the end of the upper wing.
    add([gate.front(8,14.8),gate.front(13,14.8),malaya(38,-4),
      malaya(50,-9),malaya(51,-27),malaya(49,-43),malaya(49,-60)],5)
    add([malaya(38,-4),malaya(38,12),malaya(30,23),malaya(15,27),malaya(11,35.7)],3.6)
    add([court.front(0,30),astro(-44,2.5),astro(-47,-8),astro(-45,-27),[-528.8,-283.5]],4.5)
    add([astro(32,9.4),astro(32,3.5),astro(44,1),astro(67,1)],3.8)
    add([astro(32,34.7),astro(32,42),astro(30,53),astro(30,67)],3.6)
    add([porch.front(0,5.25),porch.front(0,10.9)],6)
  }

  // Change the pitch and ridge width independently of the window bays.
  // The dark strips on the astronomy roofs follow the visible roof wells.
  function block(b,rise,inset,door,deck){
    const {x,z,w,d,a,levels}=b
    const base=door?.landing??ground(x,z)+.46,top=base+4.26*levels
    const bottom=min(...b.ring.map(p=>ground(...p)))-1
    frame(x,z,a,()=>{
      const tint=b===lower?0xc87051:b===red?0xc7835c:0xb3654b
      box(tint,0,(top+bottom)/2,0,w,top-bottom,d,0,collegeFinish.brickwork)
      for(let i=0;i<4;i++)wall(b,i,base,top,door,b===red?0xdfcaac:0xe6ded1)
      roof(0,top+.35,0,w,d,rise,roofRed,inset)
      if(deck){
        const length=w+1-2*inset,width=d+1-2*inset,h=top+.35+rise
        box(deck,0,h+.04,0,length,.1,width,0,stoneFinish)
        for(let i=-1;i<=1;i++)
          box(0x908479,length*.26*i,h+.12,0,.14,.083,width-.19,0,casing)
      }
      if(b===red||b===lower){
        box(plaster,0,top-4.25,0,w+.68,.26,d+.68,0,stoneFinish)
        for(const s of sides)for(const t of sides)
          box(0xe8d4b7,s*(w/2-.34),(base+top)/2,t*(d/2-.34),.93,top-base,.93,0,stoneFinish)
      }
    })
  }
  function doorway(door){
    const y=door.landing,isHall=door===court
    const depth=isHall?2.89:2.06,stone=isHall?0xe3dac8:0xe9d0aa
    box(0x29373c,0,y+1.53,.13,5.9,3.06,.24)
    for(let i=-2;i<=2;i++){
      box(0x59717b,i*1.15,y+1.54,.251,1.09,2.98,.064,0,pane)
      box(iron,i*1.15,y+2.45,.305,1.17,.085,.085,0,casing)
    }
    for(const s of sides){
      box(0xcda96b,s*.48,y+1.19,.33,.044,.69,.061,0,casing)
      const u=s*3.48
      box(stone,u,y+1.57,depth/2,.86,3.18,depth,0,stoneFinish)
      box(granite,u,y+.21,depth/2,1,.46,depth+.12,0,stoneFinish)
      mark(u,depth/2,.92,depth)
      box(ivory,s*1.57,y+3.012,depth*.6,.9,.035,.22,0,lightMat)
    }
    box(stone,0,y+3.55,depth/2,8.8,1,depth+.25,0,stoneFinish)
    box(0x795443,0,y+4.09,depth/2,9.06,.15,depth+.55,0,casing)
    sign(isHall?'天文楼':'经济学院',0,y+3.56,depth+.15,isHall?3.05:3.68,.83,'#523a2c','serif',1024)
    stairs(door,isHall?{exit:5.4}:{depth:2.46,run:.49,count:3,rise:.154,toeZ:5.25,exit:3})
  }
  // Use the same polygon for the masonry, glazing, roof and map. The
  // octagonal volume is separate from the observatory at the summit.
  function lowWing({ring},level,round){
    const base=level-2*4.26
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
      const length=hypot(u-x,v-z)
      frame((x+u)/2,(z+v)/2,Math.atan2(v-z,x-u),()=>{
        box(round?0xded5c0:0xad6950,0,base+2.98,-.16,length+.065,11.32,.32,0,stoneFinish)
        box(0x9b9187,0,base-.85,-.06,length+.19,2.71,.38,0,stoneFinish)
        for(const h of [base+4.25,level-.24])box(plaster,0,h,0,length+.24,.29,.53,0,stoneFinish)
        const n=round?3:Math.round(length/3.92)
        for(let j=0;j<n;j++){
          const p=length*((j+.5)/n-.5)
          for(const y of [base+2.23,base+6.5])windowPane(p,y,.012,length/n-.85,2.32,1)
        }
        box(round?0xe9ddc2:0xc3ab91,length/2,base+4.12,0,.54,8.4,.58,0,stoneFinish)
        box(round?coping:0x5c524c,0,level+.13,0,length+.49,.27,.72)
      })
    }
    if(!round){
      const cap=meshRing(ring,level+.095)
      for(let k=0;k<cap.length;k+=9)triangle(0x544e49,cap.slice(k,k+3),cap.slice(k+3,k+6),cap.slice(k+6,k+9))
      return
    }
    const [cx,cz]=astro(32,22)
    const point=([x,z],t,h)=>[mix(cx,x,t),level+h,mix(cz,z,t)]
    for(let j=0;j<8;j++){
      const p=ring[j],q=ring[(j+1)%8]
      const a=point(p,1.02,.23),b=point(q,1.02,.23),c=point(q,.59,1.67),d=point(p,.59,1.67)
      quad(0xd7ccaf,a,b,c,d)
      beam(0xf2e2c4,a,d,.155)
      beam(0xafa384,d,c,.24)
      quad(0xab9e8b,d,c,point(q,.59,2),point(p,.59,2))
      beam(0xf6e8ce,point(p,.606,2),point(q,.606,2),.17)
      beam(0xc1b496,point(p,.61,2.03),point(p,.12,2.28),.066)
      triangle(0xe6dbc5,point(p,.59,2),point(q,.59,2),[cx,level+2.3,cz])
    }
  }
  function build(){
    frame(...gate.start,gate.a,()=>{
      malayaFacade(upper.w,upper.d,gate.landing)
      stairs(gate,{depth:4.5,run:.5,rise:.164,count:7,toeZ:11.6,exit:8,apron:0xc09e7d})
      roof(0,gate.landing+17.39,-upper.d/2,upper.w,upper.d,2.86,roofRed,8.73)
    })
    terrace(gate.front,-8,8,11.6,18,0xc09e7d,0x9c5d42)
    block(lower,3,9)
    court.draw=()=>doorway(court)
    porch.draw=()=>doorway(porch)
    block(west,2.16,4.9,null,0x8c8272)
    block(east,2.35,5.25,null,0xb9ad9a)
    block(long,2.42,4.65,null,0x894536)
    block(hall,2.75,9.73,court)
    lowWing(octagon,ground(...astro(32,22))+9.04,true)
    terrace(court.front,-5.4,5.4,9,30)
    block(red,3.4,9.44,porch)
    lowWing(annex,ground(...econ(-4,13))+8.94,false)
  }
  function plant(){
    function group(at,points){
      points.forEach(([u,v,h=9],i)=>{
        const [x,z]=at(u,v)
        if(inBlock(x,z,.85)||roadFloor(x,z)>-Infinity)return
        tree(x,z,h,i%7===1?'cherry':i%5===2?'pine':'elm',soilHeight(x,z))
        if(i%3===0)hedge(x+1.2,soilHeight(x+1.2,z),z,1.46)
      })
    }
    group(malaya,[[-28,-20],[-16,-9,11],[-9,-6,10],[-27,2],[-17,5],[-8,10,11],
      [-2,19],[-12,13,7],[10,16],[17,9,12],[23,14],[29,6,8],[-18,25],[-27,32],
      [28,-12,8],[38,-12],[46,-32],[23,-48,11],[3,-46],[-17,-47]])
    group(astro,[[-38,-19],[-33,-16],[-36,13],[-42,28],[-26,37],[-14,41],[-3,36],
      [8,39],[20,42],[39,44],[50,31],[49,19],[55,-14],[44,-26],[26,-32],[9,-32],
      [-6,-33],[-21,-32],[-14,49],[-7,52],[3,49],[12,47],[18,52],[44,53],[52,44],
      [57,23],[52,10],[-34,39],[-43,44],[-52,36]])
    group(econ,[[16,-28],[23,-24,12],[17,-13,10],[28,-12],[21,-4],[22,6],
      [16,13],[-24,10],[-21,18,11],[-14,29],[1,29,10],[9,26],[-13,-32,8],
      [-28,22],[-5,28],[14,19],[19,-5],[17,-21]])
    for(let i=0;i<26;i++){
      const [x,z]=malaya(-20+1.2*i,16+4.5*sin(i*.235))
      hedge(x,soilHeight(x,z),z,1.15)
    }
    for(const door of [gate,court,porch])for(const s of sides){
      const n=door===porch?6:11
      for(let j=0;j<n;j++){
        const u=s*(door.width/2+1.15+j*1.15),v=door===gate?5:2.56
        const [x,z]=door.front(u,v)
        if(!inBlock(x,z,.65)&&roadFloor(x,z)===-Infinity)hedge(x,soilHeight(x,z),z,.97)
      }
    }
    for(const [door,u,v] of [[gate,11,8.7],[gate,-16.5,8.5],[court,6.3,12],[court,-6.3,21]]){
      const [x,z]=door.front(u,v)
      lamp(x,ground(x,z),z)
    }
  }
  function furniture(bench){
    for(const s of sides){
      const [x,z]=court.front(s*4.47,17+3*s)
      bench(x,z,ground(x,z)+.13,court.a-s*PI/2)
    }
  }
  return {sites,views,passages,approaches,build,plant,furniture}
}
