// Roof positions follow the aligned aerial views in 方案/学院外观.js.
// Storeys, doorway positions and the heights of the lower roofs are estimates.
const collegeExteriors=(()=>{
  function axes(x,z,a){
    const c=cos(a),s=sin(a)
    return (u,v)=>[x+c*u+s*v,z+c*v-s*u]
  }
  function wing(x,z,a,w,d,levels){
    const at=axes(x,z,a),u=w/2,v=d/2
    return {x,z,a,w,d,levels,at,ring:[at(-u,-v),at(u,-v),at(u,v),at(-u,v)]}
  }
  const geo=wing(-550,-403,.123,61.8,18.2,5)
  const languages=wing(385,20,.049,21.1,64.4,5)
  const news=wing(582,-157,.061,51.6,17,4)
  const elbow=wing(...news.at(-16.35,27.35),news.a,18.9,37.7,4)
  const schools=new Map([
    ['地球科学学院',[geo,wing(...geo.at(39,15),geo.a,16.2,48.2,3),
      wing(...geo.at(-22,19.8),geo.a,21.3,21.4,2)]],
    ['外国语学院',[languages]],
    ['新闻学院',[news,elbow,wing(...news.at(-4.6,15.3),news.a,4.6,13.6,1)]]
  ])
  const groups=[collegeWings,facultyCourts,scienceCourts,campusWings,planningSchool]
    .map(make=>make({axes,wing,entry,view,wall,stairs,terrace,paving,flatRoof}))
  const sites=new Map([...schools,...groups.flatMap(group=>[...group.sites])])
  // Keep the random avenue planting outside each site. Only the actual
  // wings are solid for walking, the minimap and the campus map.
  const parcels=campusBlocks.filter(([name])=>sites.has(name)).map(([,,p])=>bounds(p))
  const reserved=(x,z,r)=>parcels.some(b=>inOutline(x,z,b,r))

  // Edge numbers run from local +Z towards +X. The entrance frame uses
  // the same axes as the corresponding wall, with +Z towards the street.
  function entry(main,edge,offset,width,h){
    const a=main.a+edge*PI/2,normal=[sin(a),cos(a)]
    const half=(edge%2?main.w:main.d)/2
    const start=axes(main.x,main.z,a)(offset,half),front=axes(...start,a)
    const landing=ground(...start)+h
    return {main,edge,a,offset,width,normal,start,front,landing}
  }
  const earth=entry(geo,2,0,14.4,.59)
  const languageDoor=entry(languages,1,6,10.6,.58)
  const newsDoor=entry(news,0,7,10.4,1.04)
  const entries=[earth,languageDoor,newsDoor]
  const walks=[]
  function approaches(){
    // The road snapshot is complete. Index the same clipped triangles as
    // the renderer, including the sloping margins beside each walkway.
    const add=(points,w)=>{
      const first=pavementPos.length
      path(points,w)
      const walk=paths.at(-1)
      walks.push(walk)
      for(let i=first;i<pavementPos.length;i+=9)
        junctions.floorFace(pavementPos.slice(i,i+3),pavementPos.slice(i+3,i+6),pavementPos.slice(i+6,i+9),walk)
    }
    // Leave the entire crosswalk on the asphalt. junctions.build clips the
    // last span of each approach to the existing road edge.
    add([earth.front(0,9),earth.front(0,13),campusRoads[106][1][0]],6)
    add([geo.at(-3,10),[-550,-369],[-534,-347],[-541,-325],[-543.5,-298.5]],3.2)
    add([languageDoor.front(0,9),languageDoor.front(0,15),[437.1,19.9]],4.5)
    add([newsDoor.front(0,37),[592.4,-103]],4.5)
    for(const group of groups)group.approaches(add)
  }
  function view(door,label,u,h,v,target,aimU=0,aimV=0){
    const [x,z]=door.front(u,v),[tx,tz]=door.front(aimU,aimV),y=door.landing
    return {label,at:[tx,y+target,tz],eye:[x,y+h,z],facing:Math.atan2(x-tx,z-tz),heights:[y+1.3,y+16]}
  }
  function geoPoint(u,h,v){
    const [x,z]=geo.at(u,v)
    return [x,ground(x,z)+h,z]
  }
  const views={
    ...Object.assign({},...groups.map(group=>group.views)),
    'college-earth':view(earth,'地球科学学院 · 石阶门厅',-.42,2.35,14,2.92),
    'earth-slope':{
      label:'地科院 · 坡地窗台',at:geoPoint(17,1.62,9.2),eye:geoPoint(6,3.5,15),
      facing:geo.a+Math.atan2(-11,5.8),heights:[earth.landing-.5,earth.landing+12]
    },
    'college-languages':view(languageDoor,'外国语学院 · 林间长楼',-26,21,47,8),
    'college-news':view(newsDoor,'新闻学院 · 转角庭院',1,23,48,6)
  }

  const joint=0x777267,limestone=0xdedbd0,bronze=0x423630
  function wall(wing,edge,base,top,door,render){
    const span=edge%2?wing.d:wing.w,half=(edge%2?wing.w:wing.d)/2
    frame(0,0,edge*PI/2,()=>frame(0,half,0,()=>{
      const bays=Math.round((span-1.2)/4.18),pitch=(span-1.2)/bays
      const entrance=door?.edge===edge
      box(coping,0,top-.33,0,span+.48,.23,.54)
      box(0x9c7358,0,top-.57,0,span+.28,.11,.33)
      const sills=[],drains=[]
      box(plaster,0,base+4.36,0,span+.53,.31,.58,0,stoneFinish)
      // Fit the ground-floor openings after the forecourt is paved.
      for(let i=0;i<bays;i++){
        const u=(i+.5-bays/2)*pitch,w=min(pitch-.98,2.82)
        if(!entrance||abs(u-door.offset)>=(door===earth?11:5.5))sills[i]=w
        for(let j=1;j<wing.levels;j++)collegeFinish.opening(u,base+2.25+j*4.26,w,2.36)
        if(i%3===2&&i<bays-1&&wing.levels>2)
          box(plaster,u+pitch/2,(base+4.5+top)/2,0,.34,top-base-4.5,.42,0,stoneFinish)
      }
      if(wing.levels>2&&span>=max(25,2*half)){
        for(const s of sides){
          const u=s*(span/2-.54)
          if(!entrance||abs(u-door.offset)>door.width/2+.65)drains.push(u)
        }
      }
      collegeFinish.wall(span,base,top,render,bays,pitch,sills,drains)
      if(entrance)frame(door.offset,0,0,door.draw??(()=>entranceFacade(door)))
    }))
  }
  function flatRoof(w,d,y){
    box(0xa49a89,0,y,0,w+.39,.31,d+.39,0,stoneFinish)
    for(const s of sides){
      box(coping,s*w/2,y+.26,0,.24,.51,d+.25)
      box(coping,0,y+.26,s*d/2,w-.24,.51,.25)
    }
  }
  function building(wing,door){
    const {x,z,w,d,a,levels}=wing
    const base=wing===elbow?newsDoor.landing:door?.landing??ground(x,z)+.35
    const top=base+4.26*levels
    const low=min(...wing.ring.map(p=>ground(...p)))-1
    const render=wing===geo?limestone:wing===languages?0xe8d5b7:0xe8decc
    const tint=wing===languages?0xc97c56:wing===news||wing===elbow?0xc86d50:0xb97055
    frame(x,z,a,()=>{
      box(tint,0,(low+top)/2,0,w,top-low,d,0,collegeFinish.brickwork)
      for(let i=0;i<4;i++)wall(wing,i,base,top,door,render)
      if(wing===geo){
        roof(0,top+.35,0,w,d,2.56,roofRed,5.14)
        box(0x5e5751,0,top+2.95,0,w-9.5,.11,d-9.5)
        for(let i=-2;i<=2;i++){
          box(0x8c8881,i*9.25,top+3.24,.1,6.8,.53,3.2)
          box(0x505557,i*9.25,top+3.55,.1,6.35,.15,2.84,0,casing)
        }
      }else if(wing===languages||wing===news||wing===elbow){
        // Extend the shorter roof into the bend so the two ridges meet.
        const extend=wing===elbow?16.94:0
        roof(0,top+(extend?.32:.35),-extend/2,w,d+extend,3.13,roofRed,wing===languages?9.7:8.55)
      }else{
        box(0x494747,0,top+.07,0,w+.43,.22,d+.43)
        for(const s of sides){
          box(0x82786e,s*w/2,top+.35,0,.29,.63,d+.34)
          box(0x82786e,0,top+.35,s*d/2,w-.28,.63,.29)
        }
      }
    })
  }
  function entranceFacade(door){
    const y=door.landing
    box(0x20282a,0,y+1.56,.125,4.84,3.12,.21)
    for(const s of sides){
      box(0x415058,s*1.69,y+1.23,.254,1.08,2.43,.055,0,casing)
      if(door!==earth)box(0x334a51,s*.56,y+1.23,.271,1.08,2.43,.075,0,pane)
      box(iron,s*1.12,y+1.23,.29,.065,2.45,.08,0,casing)
      box(iron,s*2.23,y+1.23,.32,.095,2.46,.13,0,casing)
      box(0x455459,s*1.1,y+2.73,.26,2.13,.5,.055,0,pane)
    }
    box(iron,0,y+2.47,.32,4.54,.082,.15,0,casing)
    box(ivory,0,y+3.015,.96,.79,.048,.43,0,lightMat)
    if(door===earth)earthStonework(y)
    else{
      const lang=door===languageDoor
      for(const s of sides){
        box(sandstone,s*3.1,y+1.63,1.05,.75,3.34,2.1,0,stoneFinish)
        box(coping,s*3.1,y+.25,1.08,1,.54,2.23)
        mark(s*3.1,1.05,.75,2.1)
      }
      box(plaster,0,y+3.52,1.28,8.72,.96,2.7,0,stoneFinish)
      box(lang?0x575046:0x763f32,0,y+4.04,1.31,9.04,.14,2.94,0,casing)
      sign(lang?'外国语学院':'新闻学院',0,y+3.55,2.65,lang?4.6:3.94,.79,'#47352f','serif',1024)
    }
    stairs(door)
  }
  // The department group photo shows a recessed glazed doorway, stone
  // courses, barred windows and two rows of plaques. Omit the event banner.
  function earthStonework(y){
    const courses=(x,z,width,first,count)=>{
      box(joint,x,y+first+count*.55/2,z/2,width,count*.55,z)
      for(let j=0;j<count;j++)
        box(limestone,x,y+first+.275+j*.55,z/2+.014,width,.526,z,0,stoneFinish)
    }
    courses(0,1.74,4.68,3.04,2)
    for(const s of sides){
      courses(s*3.17,1.77,1.66,-.26,8)
      courses(s*7.34,2.05,6.68,-.26,8)
      mark(s*3.17,.89,1.66,1.78)
      mark(s*7.34,1.03,6.68,2.06)
      box(0xc0baaa,s*6.5,y+4.23,1.025,8.39,.19,2.27,0,stoneFinish)
      for(let j=0;j<3;j++){
        const x=s*(6.2+1.58*j)
        box(joint,x,y+1.96,2.075,1.13,2.43,.069)
        box(0x293134,x,y+1.96,2.12,.98,2.31,.05,0,casing)
        for(let k=-2;k<=2;k++)box(iron,x+k*.18,y+1.96,2.19,.024,2.32,.047,0,casing)
        for(const h of [1.42,2.56])box(0x76736b,x,y+h,2.192,1,.036,.056,0,casing)
        box(coping,x,y+.75,2.19,1.22,.112,.38,0,stoneFinish)
      }
      for(let j=0;j<4;j++){
        const x=s*(2.78+(j%2)*.77),h=y+1.48+floor(j/2)*.47
        box(j%3?0xc3a265:0x948b71,x,h,1.836,.65,.39,.095,0,casing)
        for(const [f,l] of [[-.069,.46],[-.026,.39],[.066,.23]])
          box(bronze,x,h+f,1.889,l,.013,.01,0,casing)
      }
    }
    sign('地球科学学院',0,y+3.87,1.79,4.38,.697,'#352327','serif',1024)
    sign('School of Earth Sciences',0,y+3.33,1.79,4.26,.41,'#312328','sans-serif',1024)
  }
  // Index the visible landings, treads and fan of paving directly. Both
  // first-person walking and the two moving student lanes use roadFloor().
  function paving(a,b,c,d,color=0xbcb5a8){
    stoneBand(color,a,b,c,d,0,hypot(b[0]-a[0],b[2]-a[2]),0,hypot(d[0]-a[0],d[2]-a[2]))
    indexFloorTriangle(a,d,b)
    indexFloorTriangle(b,d,c)
  }
  function stairs(door,{depth=3.36,run=.62,rise=.168,count=4,toeZ=9,exit,apron}={}){
    const width=door.width,y=door.landing
    const point=(u,h,v)=>{
      const [x,z]=world(u,v)
      return [x,h,z]
    }
    const half=width/2
    for(let i=0;i<=count;i++){
      const back=i?depth+(i-1)*run:0,edge=depth+i*run,h=y-i*rise
      const foot=min(h-1.24,ground(...world(-half,edge))-.45,ground(...world(half,edge))-.45)
      box(0xa69b8e,0,(h+foot)/2-.01,(back+edge)/2,width,h-foot-.02,edge-back,0,stoneFinish)
      box(0xd7cebc,0,h-.04,edge,width+.045,.072,.084,0,stoneFinish)
      paving(point(-half,h,back),point(half,h,back),point(half,h,edge),point(-half,h,edge))
    }
    const end=exit??(door===earth?3:door===newsDoor?5.2:2.25)
    const bottom=y-count*rise,lipZ=depth+count*run
    const lip=u=>point(u*half,bottom,lipZ)
    const toe=u=>point(u*end,ground(...world(u*end,toeZ))+.12,toeZ)
    for(let i=-4;i<4;i++){
      const a=i/4,b=(i+1)/4
      paving(lip(a),lip(b),toe(b),toe(a),apron)
    }
    // Close the exposed sides of the landing above the sloping lawn.
    for(const s of sides){
      const x=s*half,u=s*end,h=toe(s)[1]
      quad(0x948473,[x,bottom,lipZ],[u,h,toeZ],[u,h-.8,toeZ],[x,bottom-.8,lipZ])
    }
  }
  // The pale rectangle beside the language wing is ambiguous in the
  // imagery. Use an open paved terrace until a ground view settles it.
  function terrace(at,left,right,back,front,color=0xdacfb9,trim=0x948473){
    const edge=(u,v)=>{
      const [x,z]=at(u,v)
      return [x,ground(x,z)+.12,z]
    }
    function cuts(a,b){
      const n=floor((b-a)/3)
      return [a,a+.42,...Array.from({length:n-1},(_,i)=>mix(a,b,(i+1)/n)),b-.42,b]
    }
    const xx=cuts(left,right),zz=cuts(back,front)
    for(let i=1;i<xx.length;i++)for(let j=1;j<zz.length;j++){
      const border=i===1||i===xx.length-1||j===1||j===zz.length-1
      paving(edge(xx[i-1],zz[j-1]),edge(xx[i],zz[j-1]),edge(xx[i],zz[j]),edge(xx[i-1],zz[j]),
        border?trim:color)
    }
    for(let i=0;i<4;i++){
      const row=i%2?zz:xx
      const p=f=>i%2?edge(i===1?left:right,f):edge(f,i===0?back:front)
      const foot=([x,y,z])=>[x,y-.8,z]
      for(let j=1;j<row.length;j++){
        const a=p(row[j-1]),b=p(row[j])
        quad(0x948473,a,b,foot(b),foot(a))
      }
    }
  }
  function furniture(bench){
    for(const group of groups)group.furniture(bench)
    for(const [door,u,v] of [[languageDoor,-17.5,10],[languageDoor,-17.5,17],
        [newsDoor,4.1,16],[newsDoor,4.1,26],[newsDoor,-8.5,15.5]]){
      const [x,z]=door.front(u,v)
      bench(x,z,ground(x,z)+.13,door.a+(u<0?PI/2:-PI/2))
    }
  }
  function build(){
    const saved=seed
    for(const group of schools.values())for(const wing of group)
      building(wing,entries.find(door=>door.main===wing))
    for(const group of groups)group.build()
    terrace(languageDoor.front,-35,-16,.18,27)
    terrace(newsDoor.front,-9.16,5.2,9,37)
    collegeFinish.commit()
    seed=saved
  }
  function plant(){
    function grove(x,z,n,m,step){
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){
        const a=x+step*(i+.32*sin(7*i+5*j)),b=z+step*(j+.34*cos(5*i-7*j))
        if(inBlock(a,b,.9)||walks.some(({pts,w})=>pts.some(p=>hypot(p.x-a,p.z-b)<w/2+3.6)))continue
        const k=(i*7+j*5)%13
        tree(a,b,10.4+2.7*cos(i*2+j*3),k===3?'cherry':k%4?'elm':'pine',soilHeight(a,b))
        if(k%3===0)hedge(a+1,soilHeight(a+1,b+1),b+1,1.5)
      }
    }
    grove(-577,-367,12,7,6.2)
    grove(-573,-322,6,2,6.5)
    grove(-578,-425,7,1,8.8)
    grove(403,-15,4,7,6.4)
    grove(404,54,4,2,6.7)
    grove(599,-141,2,5,6.68)
    for(const group of groups)group.plant()
    // Low planting and shaded seating in the open angle of the news wing.
    for(const v of [21,29]){
      const [x,z]=newsDoor.front(-6.7,v),y=ground(x,z)+.12
      frame(x,z,news.a,()=>{
        box(0xa28a72,0,y+.04,0,4.1,.57,5.5,0,stoneFinish)
        box(coping,0,y+.34,0,4.24,.17,5.64,0,stoneFinish)
        box(0x684f38,0,y+.42,0,3.71,.037,5.1)
        mark(0,0,4.24,5.64)
      })
      for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
        const [u,w]=newsDoor.front(-6.7+1.16*i,v+1.03*j)
        campusPlants.shrub(u,y+.74,w,.73,rgb(i===0?0x994f55:0x617e40))
      }
    }
    for(const door of entries)for(const s of sides){
      const [x,z]=door.front(s*(door.width/2+.55),5.56)
      lamp(x,ground(x,z),z)
      for(let i=0;i<(door===newsDoor?4:8);i++){
        const [a,b]=door.front(s*(door.width/2+1.46),3.8+i*1.12)
        hedge(a,soilHeight(a,b),b,1.03)
      }
    }
  }
  const passages=[
    ['地科院门前石阶',earth,9],['外国语学院门前石阶',languageDoor,9],['新闻学院庭院',newsDoor,37],
    ...groups.flatMap(group=>group.passages)
  ].map(([name,door,end])=>[name,[door.front(0,.45),door.front(0,end)]])
  for(const group of groups)if(group.crossings)passages.push(...group.crossings)
  return {sites,reserved,earth,passages,views,approaches,build,plant,furniture}
})()
