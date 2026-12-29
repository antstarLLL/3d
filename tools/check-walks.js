// Run in the loaded campus page, outside indoor mode. This checks the
// model's route centrelines, not the accessibility of real-world entrances.
(()=>{
  if(!window.ready||indoor||building||sportsHall.name)throw Error('请先打开室外校园场景')
  const starts=spots.slice(0,count).filter(({foot:[x,z]})=>!free(x,z)).map(s=>s.name)
  const blocked=[],jumps=[]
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
        if(k%5&&k<n)continue
        const y=floorAt(x,z)
        if(!Number.isFinite(y))throw Error('行走高度无效 '+[route,x,z])
        const rise=previous===null?0:abs(y-previous)
        if(rise>(worst?.rise??.4))worst={route,x,z,rise}
        previous=y
      }
    }
    if(obstruction)blocked.push(obstruction)
    if(worst)jumps.push(worst)
  }
  return {landmarks:count,routes:paths.length,passages:passages.length,samples,starts,blocked,jumps}
})()
