// Run in the loaded campus page, outside indoor mode. This checks the
// model's route centrelines, not the accessibility of real-world entrances.
(()=>{
  if(!window.ready||indoor||building||sportsHall.name)throw Error('请先打开室外校园场景')
  const starts=spots.slice(0,count).filter(({foot:[x,z]})=>!free(x,z)).map(s=>s.name)
  const blocked=[],jumps=[]
  // Trunks are decorative and free() alone cannot detect a walker clipping
  // one. Keep the camera and the two lanes clear on the outdoor stretches.
  for(const t of afterClass.trips){
    const {min:lo,max:hi}=t.bounds
    for(const lane of t.lanes){
      const [a,b,c]=lane
      if(max(abs(b.y-a.y),abs(c.y-b.y))>.18)
        jumps.push({route:t.label,name:'教学楼门槛',x:b.x,z:b.z})
    }
    campusPlants.forEachGroundTree(({x,z})=>{
      if(x<lo.x||x>hi.x||z<lo.z||z>hi.z)return
      if(t.lanes.some(path=>path.some((p,i)=>i<t.threshold&&(x-p.x)**2+(z-p.z)**2<.9**2)))
        blocked.push({route:t.label,x,z,name:'行道树'})
    })
  }
  let samples=0
  // The two branches share both lower sections. Count every riser once
  // along either ascent, including the transitions to the level courts.
  for(const s of [-1,1]){
    let last=0
    for(let i=0;i<=1000;i++){
      const z=234-i/5,x=z<99?s*44:0,n=mingyuanSteps.level(x,z)
      if(!Number.isInteger(n)||n<last||n>last+1||z===165&&n!==95||z===99&&n!==190||z===34&&n!==285)
        throw Error('明远楼长阶级数异常 '+[x,z,last,n])
      last=n
    }
  }
  // The road network ends at each apron. Continue through the doorways.
  const passages=[
    ...collegeExteriors.passages,
    ['软院后阶至玻璃门',[-36.1,-34.4,-31.88,-30.8].map(v=>softwareSchool.front(0,v))],
    ['软院连廊两侧通行线',[[36,-69],[36,-59],[38,-59],[38,-69]].map(p=>softwareSchool.front(...p))],
    ['软院正门至楸苑七幢',[-3.8,0,8.9,18.8,31,56.6,68,108.9,117.7,131,138].map(v=>softwareSchool.front(0,v))],
    ['东陆碑廊碑前步道',[zehuTrail.stops.steles,...zehuTrail.readingPath.slice().reverse()]],
    ...[-1,1].map(s=>['晚翠园绕照壁 '+s,[[0,25.4],[0,15],[s*3.84,13.8],[s*3.84,8],[0,6],[0,-11]].map(([u,v])=>wancui.at(u,v))]),
    ['文典广场至会堂门厅',[[424,-186],[346,-186]]],
    ...[-1,1].map(s=>['旗台侧阶 '+s,[[493,-186+s*32],[441,-186+s*32]]]),
    ['旗台弧形花坛外侧',[[434,-198],[470,-198]]],
    ['呈东体育场看台入口',[31,64].map(u=>{
      const [x,,z]=eastTrackPoint(u,0,0)
      return [x,z]
    })],
    ['知味堂门前台阶',[10,1.5].map(d=>{
      const a=Math.atan2(9,26)
      const [x,,z]=sitePoint(diningSites[1],11+d*sin(a),0,40.5+d*cos(a))
      return [x,z]
    })],
    ...diningDoors.map(door=>[door.label+'入口',[spots[door.index].foot,door.at(0,door.reach-.12)]]),
    ...afterClass.trips.flatMap(t=>t.lanes.map((lane,i)=>{
      const end=lane.findIndex(p=>diningInterior.atDoor(p.x,p.z)===t.door.name)
      if(end<2)throw Error(t.label+'跟拍未经过食堂入口')
      return [t.label+'同行 '+(i+1),lane.slice(2,end+1).map(p=>[p.x,p.z])]
    })),
    ...[3,4].map(i=>[diningSites[i].name+'车架旁步道',[-31,-20].map(v=>{
      const [x,,z]=sitePoint(diningSites[i],i===3?40:20,0,v)
      return [x,z]
    })]),
    ...[-1,1].map(s=>['体育馆门厅'+(s<0?'左':'右')+'侧',
      [[-55,s*8.8],[-21,s*8.8],[-21,0]].map(p=>gymPoint(...p))]),
    ['体育馆中庭至馆后',[-21,7.66,24.8,48,55].map(u=>gymPoint(u,0))],
    ...campusGates.filter(g=>g.key!=='east').map(g=>[g.name+'进校',
      [g.walk[1],0,g.key==='north'?-22:-18].map(v=>gateXZ(g,g.walk[0],v))]),
    ['南一门左侧通道',[15,0,-15].map(v=>gateXZ(campusGates[3],-2.9,v))],
    ['东门广场至人行棚',[31,7,-6,-20].map(v=>gateXZ(campusGates[1],campusGates[1].walk[0],v))],
    ...[-1,1].map(s=>['东门内侧分车岛 '+(s<0?'左':'右'),
      [[0,-54],[s*4.3,-45],[s*5,-40],[s*5,-20],[s*4,-6]].map(p=>gateXZ(campusGates[1],...p))]),
    ...[-1,1].map(s=>['明远楼长阶 '+(s<0?'左':'右'),[[0,234],[0,99],[s*44,99],[s*44,34],[0,34]]]),
    ['校史馆至三角内院',[museum.at(3,32),museum.at(0,19),museum.at(0,-42),museum.at(-14,-42),[92.41,224.56],[78.88,225.83]]],
    ['大气观测场小径',[weatherStation.at(0,17),weatherStation.at(0,.6),weatherStation.at(14,.6)]],
    ...qinghe.houses.map(h=>['育苗棚 '+(h.i+1),[h.at(0,2),h.at(0,-h.length-2)]]),
    ...qinghe.wings.flatMap((w,i)=>[-13,0,13].map((u,j)=>[
      '温室 '+(3*i+j+1),[w.at(u,qinghe.depth+5.6),w.at(u,-2)]
    ]))
  ]
  const checks=passages.map(([name,points])=>[name,{pts:points.map(([x,z])=>({x,z}))}])
  for(const [route,{pts}] of [...paths.entries(),...checks]){
    let obstruction=null,worst=null
    for(let j=1;j<pts.length;j++){
      const a=pts[j-1],b=pts[j],n=Math.ceil(5*hypot(b.x-a.x,b.z-a.z))
      let previous=null
      for(let k=0;k<=n;k++){
        const x=mix(a.x,b.x,k/n),z=mix(a.z,b.z,k/n)
        // Perimeter roads extend outside the bounds of first-person travel.
        if(x< -1365||x>974||z< -1092||z>611)continue
        samples++
        if(!obstruction&&!free(x,z)){
          const name=mapSolids.find(b=>inOutline(x,z,b))?.name
          obstruction={route,x,z,name:name??(inBlock(x,z,.65)?'建筑或设施':'地形或设施')}
        }
        // A short step at the foot of the southern ramp can be missed
        // by the normal metre spacing and 40 cm terrain tolerance.
        const ramp=route==='南二门进校'
        if(!ramp&&k%5&&k<n)continue
        const y=floorAt(x,z)
        if(!Number.isFinite(y))throw Error('行走高度无效 '+[route,x,z])
        const rise=previous===null?0:abs(y-previous)
        if(rise>(worst?.rise??(ramp ? .18 : .4)))worst={route,x,z,rise}
        previous=y
      }
    }
    if(obstruction)blocked.push(obstruction)
    if(worst)jumps.push(worst)
  }
  return {landmarks:count,routes:paths.length,passages:passages.length,samples,starts,blocked,jumps}
})()
