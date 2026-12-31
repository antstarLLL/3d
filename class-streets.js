// Estimated pavement widths alongside the mapped streets. Stations are in
// metres from the referenced road vertex, normal to the asphalt centreline.
const classStreets=(()=>{
  function strip(id,index,reverse,first,last,side=1){
    const [width,line]=campusRoads[id],[x,z]=line[index],[u,v]=line[index+(reverse?-1:1)]
    const length=hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
    const edge=width/2
    const at=(s,d)=>[x+s*dx-d*dz*side,z+s*dz+d*dx*side]
    const angle=Math.atan2(dx,dz)
    return {first,last,edge,angle,at,side}
  }
  const earth=strip(106,0,false,5.6,94.35,-1)
  const gewu=strip(42,0,false,8.6,91.41)
  const west=strip(47,1,true,-6.8,6.41)
  const east=strip(44,9,true,4.1,17.85)
  const walks=[earth,gewu,west,east]
  const crossings=[
    [west.at(-3.62,0),.079,3.81],
    [[474.26,81.68],PI/2+.042,5.59],
    [gewu.at(95.64,6.08),gewu.angle,3.78],
    [gewu.at(4.55,0),gewu.angle+PI/2,3.78],
    [earth.at(3.22,0),earth.angle+PI/2,3.77]
  ]
  // The transverse kerb used to project across the approach at the
  // Wenhui junction. Cut it at the actual road edge and lower the lip
  // across each pedestrian crossing, blending back to 11 cm at the sides.
  function crossingKerb(left,right,pts,start,end){
    const [x,,z]=left[2]
    if(!crossings.some(([[a,b]])=>abs(x-a)<13&&abs(z-b)<13))return false
    const n=Math.ceil((end-start)*4)
    function sample(f){
      const row=left.map((p,i)=>p.map((v,j)=>mix(v,right[i][j],f)))
      for(const [[a,b],yaw,h] of crossings){
        const u=row[2][0]-a,v=row[2][2]-b
        if(abs(u*sin(yaw)+v*cos(yaw))>h+1.8)continue
        const scale=smooth(1.86,2.86,abs(u*cos(yaw)-v*sin(yaw)))
        row[2][1]=mix(row[1][1]+.006,row[2][1],scale)
        row[3][1]=mix(row[1][1]+.052,row[3][1],scale)
      }
      return row
    }
    let a=sample(0)
    for(let j=1;j<=n;j++){
      const b=sample(j/n)
      const f=mix(start,end,(j-1)/n),t=mix(start,end,j/n)
      kerbSpan(a,b,f,t)
      junctions.floorFace(a[2],a[3],b[2],pts)
      junctions.floorFace(b[2],a[3],b[3],pts)
      a=b
    }
    return true
  }
  // Follow the actual edge of the intersecting street. Its angle can be
  // oblique, especially at Wenhui, so fit each paving strip separately.
  function corners(w,s,dir){
    if(w===west&&dir<0||w===east&&dir>0)return []
    return offsets.map(d=>{
      const height=t=>roadFloor(...w.at(t,w.edge+.98+d))
      let inner=s-dir*1.65,outer=s+dir*1.65
      if(height(inner)>-Infinity||height(outer)===-Infinity)return null
      for(let j=0;j<9;j++){
        const t=(inner+outer)/2
        if(height(t)>-Infinity)outer=t
        else inner=t
      }
      return [outer+dir*.06,height(outer)+.005]
    })
  }
  const offsets=[0,.32,.61,1.02,1.34,2.58,2.78]
  function row(w,s,ends){
    const {at,edge,first,last}=w
    const [u,v]=at(s,edge-.036),kerb=roadFloor(u,v,ground(u,v)+.085)+.11
    const t=smooth(0,2.5,min(s-first,last-s))
    const start=s<(first+last)*.5
    return offsets.map((d,j)=>{
      const corner=ends[start?0:1][j]
      const shift=corner?(corner[0]-(start?first:last))*(1-t):0
      const [x,z]=at(s+shift,edge+.88+d)
      const base=max(ground(x,z)+.028,kerb-.015*d)
      const h=mix(corner?corner[1]:ground(x,z)+.16,mix(kerb,base,min(1,d*2)),t)
      return [x,h+(j===3||j===4?.009:0),z]
    })
  }
  function pave(w){
    const {first,last}=w,n=Math.ceil(last-first),colors=[0x8c8b81,0xc1b5a3,0xbaad99,0xd4af64,0xc7bcaa,0x9e9688]
    const ends=[corners(w,first,-1),corners(w,last,1)]
    let a=row(w,first,ends)
    for(let i=1;i<=n;i++){
      const s=mix(first,last,i/n),b=row(w,s,ends)
      for(let j=0;j<colors.length;j++){
        const u=j===3?(i===1||i===n?-6:-4):j*.45
        stoneBand(colors[j],a[j],a[j+1],b[j+1],b[j],u,u+(j===3?.32:.45),s-(last-first)/n,s)
      }
      // Both the camera and the walkers sample these sloping triangles.
      junctions.floorFace(a[0],b[0],b[6],w);junctions.floorFace(a[0],b[6],a[6],w)
      const foot=([x,y,z])=>[x,y-.8,z]
      quad(0x8d8173,a[6],b[6],foot(b[6]),foot(a[6]))
      a=b
    }
  }
  function crossing([x,z],yaw,half){
    // Small patches follow both halves of the road crown and the slope.
    function point(u,v){
      const a=x+u*cos(yaw)+v*sin(yaw),b=z-u*sin(yaw)+v*cos(yaw)
      return [a,roadFloor(a,b,ground(a,b))+.019,b]
    }
    const n=Math.ceil(half*4)
    for(let j=-3;j<=3;j++)for(let k=0;k<n;k++){
      const u=j*.68,v=mix(-half,half,k/n),w=mix(-half,half,(k+1)/n)
      quad(j%3?0xe5dfcc:0xdcd9c9,point(u-.203,v),point(u-.203,w),point(u+.203,w),point(u+.203,v))
    }
  }
  // Bridge the lawn between a crossing and the raised forecourt. Each
  // edge uses its own building or street axes so the ends meet flush.
  const borders=[]
  function approach(door,from,to,height){
    const landing=diningSites[door.style].y+.24
    const bands=[-1.65,-1.44,-.16,.16,1.44,1.65]
    const colors=[0x999486,0xc9b9a2,0xd4af64,0xc9b9a2,0x999486]
    function section(t){
      return bands.map(u=>{
        const [x,z]=from(u),[a,b]=to(u)
        return [mix(x,a,t),mix(height,landing+.008,t),mix(z,b,t)]
      })
    }
    const a=section(0),b=section(1)
    const length=hypot(a[2][0]-b[2][0],a[2][2]-b[2][2])
    for(let i=0;i<5;i++){
      const u=i===2?-4:bands[i]+1.65
      stoneBand(colors[i],a[i],a[i+1],b[i+1],b[i],u,u+bands[i+1]-bands[i],0,length)
    }
    for(const i of [0,5]){
      const foot=([x,y,z])=>[x,y-.53,z]
      quad(0x928575,a[i],b[i],foot(b[i]),foot(a[i]))
      const side=i===0?-1:1
      borders.push([from(2.26*side),to(2.26*side)])
    }
    junctions.floorFace(a[0],b[0],a[5],door)
    junctions.floorFace(a[5],b[0],b[5],door)
  }
  function build(){
    walks.forEach(pave)
    const [,zhiwei,yuwei]=diningDoors
    approach(zhiwei,u=>gewu.at(100.26,6.36+u),u=>zhiwei.at(10.4+u,15.24),
      roadFloor(...gewu.at(100.12,6.36),diningSites[1].y+.09)+.012)
    approach(yuwei,u=>east.at(15.84+1.22*u,7.59),u=>yuwei.at(-u,20.03),
      roadFloor(...east.at(15.84,7.59),diningSites[2].y+.16)+.012)
  }
  function wenhui(){
    return [west.at(-3.62,0),west.at(-3.62,6.06),west.at(4,6.06),
      east.at(5,6.06),east.at(15.2,6.06),diningDoors[2].at(0,26)]
  }
  function verge(style,i){
    const w=style===0&&i===1?earth:style===1&&i===4?gewu:null
    if(!w)return
    const {at,first,last}=w
    return [at(first-2.35,4.32),at(first+1,6.08),at(last-1,6.08),at(last+2.35,w===gewu?6.08:4.32)]
  }
  function plant(){
    for(const [[x,z],[u,v]] of borders){
      const count=Math.round(hypot(x-u,z-v)/.5)
      for(let i=2;i<count-1;i++){
        const a=mix(x,u,i/count),b=mix(z,v,i/count)
        if(roadFloor(a,b)>-Infinity)continue
        const r=.48+.07*cos(i*1.6)
        campusPlants.shrub(a,soilHeight(a,b)+r,b,r,rgb(i%4===1?0x86994c:0x526f39))
      }
    }
    const existing=[]
    campusPlants.forEachGroundTree(p=>existing.push(p))
    for(const w of walks){
      const {first,last,at,angle,side}=w
      const count=Math.max(2,Math.round((last-first)/9.3))
      for(let i=0;i<count;i++){
        const s=mix(first+2.2,last-2.2,i/(count-1))
        const [x,z]=at(s,8.68)
        if(inBlock(x,z,.96)||roadFloor(x,z)>-Infinity||nearWater(x,z))continue
        const y=soilHeight(x,z)
        if(!existing.some(p=>(p.x-x)**2+(p.z-z)**2<4.2**2)){
          tree(x,z,8.6+1.22*cos(i*1.9),i%4===1?'cherry':'elm',y)
        }
        const [a,b]=at(s,7.84)
        if(roadFloor(a,b)>-Infinity||inBlock(a,b,.88))continue
        for(let j=0;j<9;j++){
          const [u,v]=at(s+(j-4)*.43,7.99+.13*sin(2.4*j))
          const r=.40+.13*cos(i*2+j*.58)
          if(!inBlock(u,v,.56)&&roadFloor(u,v)===-Infinity)
            campusPlants.shrub(u,soilHeight(u,v)+.33,v,r,rgb(j%3?0x537243:0x789148))
        }
        if(i%3===1){
          const [px,pz]=at(s+1.35,8.03)
          if(roadFloor(px,pz)>-Infinity||inBlock(px,pz,.75))continue
          frame(px,pz,angle,()=>{
            const y=soilHeight(px,pz)
            post(0x394746,0,y+2.69,0,.085,5.52)
            post(0x354144,0,y+.33,0,.146,.87)
            for(const h of [.72,4.78,5.25])post(0xc0a169,0,y+h,0,.101,.062)
            beam(iron,[0,y+4.91,0],[side*.89,y+5.42,0],.088)
            box(0x33403e,side*.75,y+5.48,0,1.73,.13,.32)
            box(ivory,side*1.21,y+5.40,0,.78,.044,.239,0,lightMat)
            const [u,v]=world(side*1.21,0)
            bulbs.push(u,y+5.38,v)
          })
        }
      }
    }
  }
  function paint(){
    for(const args of crossings)crossing(...args)
  }
  return {build,plant,wenhui,verge,gewu,crossingKerb,paint}
})()
