// Trim roadside stone against the actual asphalt triangles in plan view.
// A crossing can hide only the far corner of a slab, or intersect both
// ends without touching its centre. Keep the original height and UV planes.
const junctions=(()=>{
  const cells=new Map(),aprons=[]
  const eps=1e-7
  function apron(a,b,w,start,end){
    // Wide pedestrian squares take precedence over through streets.
    aprons.push({a,b,w,start,end})
  }
  const side=(a,b,p)=>(b[0]-a[0])*(p[2]-a[2])-(b[2]-a[2])*(p[0]-a[0])
  function subtract(poly,tri,out){
    const area=side(tri[0],tri[1],tri[2])
    if(abs(area)<eps){out.push(poly);return}
    const sign=area<0?-1:1
    // An edge shared with the road that owns this kerb is not an overlap.
    for(let i=0;i<3;i++){
      const a=tri[i],b=tri[(i+1)%3]
      if(!poly.some(p=>sign*side(a,b,p)>eps)){out.push(poly);return}
    }
    // Only the piece inside all three half planes is discarded. The
    // other convex pieces can be triangulated directly, including risers.
    const mark=out.length
    let inside=poly
    for(let i=0;i<3;i++){
      const a=tri[i],b=tri[(i+1)%3],next=[],outside=[]
      let p=inside.at(-1),d=sign*side(a,b,p)
      for(const q of inside){
        const e=sign*side(a,b,q)
        if(d>eps&&e< -eps||d< -eps&&e>eps){
          const cut=p.map((v,j)=>mix(v,q[j],d/(d-e)))
          next.push(cut);outside.push(cut)
        }
        if(e>=-eps)next.push(q)
        if(e<=eps)outside.push(q)
        p=q;d=e
      }
      if(next.length<3){out.length=mark;out.push(poly);return}
      if(outside.length>=3)out.push(outside)
      inside=next
    }
  }
  function clip(a,b,c,emit){
    const x0=min(a[0],b[0],c[0]),x1=max(a[0],b[0],c[0])
    const z0=min(a[2],b[2],c[2]),z1=max(a[2],b[2],c[2])
    let pieces=[[a,b,c]]
    for(let i=floor(x0/24);i<=floor(x1/24);i++)for(let j=floor(z0/24);j<=floor(z1/24);j++){
      const cell=cells.get(i*1024+j)
      if(!cell)continue
      for(const tri of cell){
        const [p,q,r]=tri
        if(max(p[0],q[0],r[0])<=x0||min(p[0],q[0],r[0])>=x1||
           max(p[2],q[2],r[2])<=z0||min(p[2],q[2],r[2])>=z1)continue
        const kept=[]
        for(const poly of pieces)subtract(poly,tri,kept)
        if(!kept.length)return
        pieces=kept
      }
    }
    for(const poly of pieces)for(let i=2;i<poly.length;i++)emit(poly[0],poly[i-1],poly[i])
  }
  function floorFace(a,b,c,route){
    clip(a,b,c,(p,q,r)=>indexFloorTriangle(p,q,r,route))
  }
  function trim(pos,colors,uv,start){
    // Write the first surviving triangle back into its old slot, and
    // append any fragments. Compact removed faces without cloning the
    // entire campus pavement buffer during loading.
    let write=start
    const end=pos.length
    function point(i){
      const p=[pos[i],pos[i+1],pos[i+2]]
      if(uv)p.push(uv[i/3*2],uv[i/3*2+1])
      return p
    }
    for(let i=start;i<end;i+=9){
      const a=point(i),b=point(i+3),c=point(i+6)
      let first=true
      clip(a,b,c,(p,q,r)=>{
        let k=first?write:pos.length
        if(first)write+=9
        first=false
        if(k===i&&p===a&&q===b&&r===c)return
        for(const v of [p,q,r]){
          pos[k]=v[0];pos[k+1]=v[1];pos[k+2]=v[2]
          colors[k]=colors[i];colors[k+1]=colors[i+1];colors[k+2]=colors[i+2]
          if(uv){uv[k/3*2]=v[3];uv[k/3*2+1]=v[4]}
          k+=3
        }
      })
    }
    if(write<end){
      pos.splice(write,end-write)
      colors.splice(write,end-write)
      if(uv)uv.splice(write/3*2,(end-write)/3*2)
    }
  }
  function build(){
    const pavingStart=pavementPos.length,sideStart=polyPos.length
    routes()
    // Snapshot asphalt before any raised walking surfaces are indexed.
    for(const [key,cell] of roadCells)cells.set(key,cell.slice())
    for(const {a,b} of aprons){
      indexFloorTriangle(a[0],a[3],b[0],null,cells)
      indexFloorTriangle(a[3],b[3],b[0],null,cells)
    }
    finishJunctions()
    classStreets.build()
    collegeExteriors.approaches()
    trim(pavementPos,pavementColors,pavementUV,pavingStart)
    trim(polyPos,polyColors,null,sideStart)
    cells.clear()
    for(const {a,b,w,start,end} of aprons)footwaySpan(a,b,w,start,end)
    aprons.length=0
    classStreets.paint()
  }
  return {apron,floorFace,build}
})()
