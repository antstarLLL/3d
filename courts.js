// Roof edges traced in campus metres. Keep the source parcels intact so the
// building mesh, map and walking checks can all use the same smaller rings.
const campusCourts=(()=>{
  const outlines=new Map([
    // The hospital parcel includes the grove across the gym's rear drive.
    // Only the two visible roof footprints should block the view and walking.
    ['云大校医院',[
      [[-856.4,-460.5],[-847.2,-423.7],[-861.7,-419.8],[-865.6,-433.7],[-887.2,-428],[-883,-413.4],[-896.3,-410.3],[-906,-447],[-887.7,-451.4],[-889.3,-457.7],[-875.8,-461.8],[-874,-455.6]],
      [[-860.9,-416.2],[-858,-406.1],[-886.6,-397.8],[-889.4,-408.6]]
    ]]
  ])
  const interpolate=([x,z],[u,v],t)=>[mix(x,u,t),mix(z,v,t)]
  const walks=[]
  // Each row starts with the two tips of the wings, then the two back
  // corners in perimeter order and the approach on the nearest lane.
  const dorms=[
    ['楸苑1幢',[-230,-699],[-290,-697],[-296,-744],[-225,-742],[-263,-683]],
    ['楸苑2幢',[-327,-652],[-255,-652],[-262,-600],[-323,-600],[-291,-677]],
    ['楸苑3幢',[-313,-684],[-372,-677],[-379,-721],[-319,-727],[-341,-663]],
    ['楸苑4幢',[-408,-630],[-349,-637],[-344,-585],[-404,-581],[-378,-656]],
    ['梓苑1幢',[766,-7],[710,-15],[716,-71],[775,-62],[737,5]],
    ['梓苑2栋',[706,27],[765,35],[757,90],[699,82],[737,8]],
    ['梓苑3幢',[659,-20],[596,-17],[596,-75],[655,-77],[627,-11]],
    ['梓苑4幢',[599,8],[657,17],[651,71],[592,63],[627,-7]],
    ['桦苑2幢',[492,-560],[509,-505],[439,-491],[431,-543],[518,-537]],
    ['桦苑3幢',[657,-568],[674,-508],[614,-493],[599,-552],[687,-545]],
    ['桦苑4幢',[635,-651],[652,-589],[593,-572],[575,-637],[664,-626]],
    ['楠苑3幢',[-19,-786],[-63,-767],[-90,-836],[-48,-850],[-31,-757]],
    ['楠苑4幢',[-49,-733],[2,-752],[23,-697],[-24,-676],[-31,-754]],
    ['楠苑5幢',[-121,-701],[-76,-720],[-55,-657],[-96,-638],[-105,-721]]
  ]
  const entries=[]
  for(const [name,a,b,c,d,lane] of dorms){
    const at=(u,v)=>interpolate(interpolate(a,d,v),interpolate(b,c,v),u)
    outlines.set(name,[[a,at(.3,0),at(.3,.8),at(.7,.8),at(.7,0),b,c,d]])
    walks.push([lane,at(.5,0),at(.5,.42),at(.5,.799)])
    entries.push([name,at(.5,.8),at(.3,.8)])
  }
  function entry(name,[x,z],[u,v]){
    // The point on the left edge defines the tangent of the rear wall.
    const y=ground(x,z)
    frame(x,z,Math.atan2(z-v,u-x),()=>{
      box(iron,0,y+1.33,0,5.1,3.24,.43)
      for(const s of sides){
        box(glassBlue,s*1.14,y+1.38,.21,2.16,2.86,.16)
        box(ivory,s*.24,y+1.25,.34,.058,.76,.09)
        box(coping,s*2.76,y+1.45,.12,.5,4.3,.76)
      }
      box(iron,0,y+3.02,1.27,6.28,.19,2.86)
      box(ivory,0,y+2.91,1.77,3.8,.05,.16,0,lightMat)
      box(plaster,0,y+3.67,.09,6.08,.98,.41)
      sign(name,0,y+3.66,.32,4.55,.72,'#65462f','serif',512)
    })
  }
  const teachingFronts=[
    null, // The stone entrance is part of the Earth Sciences facade.
    {canopy:0x505557,width:6.10,depth:2.32,height:3.08,pier:0xbbafa0,jamb:.55,
      plaque:0x3c4548,lamps:[-1.41,1.41],stone:0xb4aa98,landing:1.65},
    {canopy:0x385054,width:6.27,depth:2.14,height:3.17,pier:0xa9aaa0,jamb:.48,
      plaque:0x284649,lamps:[-.82,.82],stone:0xa8ab9e,landing:1.46}
  ]
  function teachingThreshold(y,stone,landing){
    const edge=(x,z)=>{
      const [u,v]=world(x,z)
      const surface=roadFloor(u,v,soilHeight(u,v))
      const blend=smooth(.41,landing,z)
      return [u,mix(y+.022,surface+.034,blend),v]
    }
    box(0x59605c,0,y+.012,.352,4.45,.022,.063,0,casing)
    for(const [start,end] of [[.386,.72],[.733,landing]]){
      for(let i=0;i<6;i++){
        const a=(i-3)*.85+.006,b=a+.838
        stoneBand(stone,edge(a,start),edge(b,start),edge(b,end),edge(a,end),a+2.55,b+2.55,start,end)
      }
    }
  }
  function teachingEntry({school,start:[x,z],facing,door}){
    const {canopy,width,depth,height,pier,jamb,plaque,lamps,stone,landing}=teachingFronts[door.style]
    const y=ground(x,z)
    frame(x,z,facing,()=>{
      // The leaves run in front of the recessed panels, unobstructed to x ±2.18.
      box(0x222c32,0,y+1.37,.055,4.71,2.86,.33)
      for(const s of sides){
        box(0x303d42,s*1.65,y+1.23,.258,1.08,2.43,.064,0,casing)
        box(0x506065,s*2.26,y+1.22,.365,.104,2.47,.141,0,casing)
        box(pier,s*(2.32+jamb/2),y+(height-.24)/2,.245,jamb,height+.14,.65,0,stoneFinish)
        box(stone,s*(2.32+jamb/2),y+.109,.247,jamb+.034,.24,.69,0,stoneFinish)
      }
      box(0x455257,0,y+2.48,.347,4.48,.083,.15,0,casing)
      box(plaque,0,y+2.71,.415,4.52,.394,.146,0,casing)
      sign(school,0,y+2.707,.496,min(3.99,.5*school.length),.36,'#e8d6a9','serif',1024)
      box(pier,0,y+height+.155,.03,width-.89,.24,.38,0,stoneFinish)
      box(canopy,0,y+height,depth/2-.1,width,.168,depth+.2)
      box(canopy,0,y+height-.013,depth-.075,width+.045,.142,.19,0,casing)
      box(0x3a4547,0,y+height-.096,depth/2-.08,width-.22,.037,depth-.15,0,casing)
      const length=lamps.length===1?2.78:1.12
      for(const u of lamps){
        box(0x697575,u,y+height-.126,depth*.62,length+.1,.054,.136,0,casing)
        box(ivory,u,y+height-.157,depth*.62,length,.018,.082,0,lightMat)
      }
      teachingThreshold(y,stone,landing)
    })
  }
  function build(){
    for(const args of entries)entry(...args)
    for(const trip of afterClass.trips)if(teachingFronts[trip.door.style])teachingEntry(trip)
  }
  function landscape(bench){
    // The open side of each residence faces its pedestrian approach.
    for(const [,a,b,c,d] of dorms){
      for(const s of sides){
        const t=.5+s*.113
        const [x,z]=interpolate(interpolate(a,b,t),interpolate(d,c,t),.34)
        tree(x,z,7.4,s>0?'elm':'cherry')
        hedge(x,soilHeight(x,z),z,1.45)
      }
    }
    for(const [x,z,h] of [[8,-439,8],[19,-441,10],[31,-443,8],[41,-435,10],
      [4,-467,10],[18,-479,9],[32,-469,11],[42,-480,9],[-9,-472,7],
      [-220,-382,7],[-234,-384,8],[-223,-406,7],[-239,-404,6],[-110,-414,9],[-132,-402,8]]){
      tree(x,z,h,h===8?'cherry':'elm')
      for(let i=-2;i<=2;i++){
        const u=x+i*1.31,v=z+sin(i)*1.14
        hedge(u,soilHeight(u,v),v,1.1+.21*cos(i))
      }
    }
    for(const [x,z,a] of [[9,-447,PI+.17],[24,-458,0],[32,-449,PI],[-227,-389,PI],[-237,-397,0]]){
      const y=ground(x,z)
      box(granite,x,y-.39,z,3.5,.84,1.73,a,stoneFinish)
      bench(x,z,y+.03,a)
      const u=x+2.34*cos(a),v=z-2.34*sin(a)
      lamp(u,ground(u,v),v)
    }
  }
  // Align the two roof types to the long parcel's end wall. Leave the
  // planted court and the gap to the flat annex open down to street level.
  function hospitalRoof([main],[top,low]){
    const [x,z]=main[7],[u,v]=main[6]
    frame(x,z,Math.atan2(z-v,u-x),()=>{
      const clay=0xcf7e4f
      roof(11.48,top+.68,-25.68,23.6,51.5,3.42,clay)
      roof(24.8,top+.63,-43.55,26.45,15.28,2.5,clay)
      roof(25.2,top+.63,-6.77,26.45,13.69,2.47,clay)
      roof(-.9,top+.6,-25.96,11.3,14.5,1.92,clay)
      // The strip is light at one end and ribbed at the other in the
      // overhead view. The glazing and framing here are an approximation.
      const y=top+4.12
      box(0x4a4b47,11.48,y,-25.68,5.94,.49,33.6,0,casing)
      for(let j=0;j<14;j++){
        const offset=-41.28+j*2.4
        for(const s of sides)
          box(j<8?0x9caeb0:0x324552,11.48+s*1.42,y+.26,offset,2.73,.11,2.28,0,casing)
        box(0xc2bfb3,11.48,y+.35,offset+1.2,5.89,.1,.095,0,casing)
      }
      for(const dx of [-2.88,0,2.88])box(0xa49f92,11.48+dx,y+.38,-25.68,.11,.11,33.63,0,casing)
      box(0xd1cbbb,46.75,low+.29,-21.1,10.72,.41,29.56,0,stoneFinish)
      for(let j=0;j<5;j++)box(0xa59e90,46.75,low+.5,-31+j*5,10.65,.019,.065)
    })
  }
  return {outlines,walks,build,landscape,hospitalRoof}
})()
