// The near and far models share the same construction dimensions. Only the
// structural parts of the gym are recorded, before landscaping begins.
const hallModel={
  recording:false,groups:[],signs:[],active:false,ready:false,
  begin(){
    this.recording=true
    this.start=polyPos.length
  },
  end(){
    this.recording=false
    this.arches=polygons(polyPos.splice(this.start),polyColors.splice(this.start),true)
  },
  build(){
    if(this.ready)return
    this.ready=true
    this.solids=this.groups.filter(g=>g.kind==='box'&&g.material!==lightMat)
    const pieces=this.solids.map(g=>hallGeometry(g))
    pieces.push(this.arches.geometry)
    // Match each baked buffer to the order and layout of the source vertices.
    let stamp=0
    for(const geometry of pieces){
      for(const x of geometry.attributes.position.array)stamp=(Math.imul(stamp,31)+Math.round(x*1000))|0
    }
    this.stamp=stamp
    this.baked=hallBake?.stamp===stamp&&hallBake.layers.length===pieces.length
    if(hallBake&&!this.baked)console.warn('体育馆几何已更新，需重新烘焙环境遮蔽。')
    pieces.forEach((geometry,i)=>{
      const group=this.solids[i]
      const source=group?group.material:this.arches.material
      const material=source.clone()
      material.vertexColors=true
      const visibility=new Uint8Array(geometry.attributes.position.count)
      if(this.baked){
        const data=atob(hallBake.layers[i])
        for(let j=0;j<visibility.length;j++)visibility[j]=data.charCodeAt(j)
      }else visibility.fill(255)
      geometry.setAttribute('visibility',new T.BufferAttribute(visibility,1,true))
      material.customProgramCacheKey=()=>source.customProgramCacheKey()+'-hall'
      material.onBeforeCompile=(shader,renderer)=>{
        source.onBeforeCompile(shader,renderer)
        shader.vertexShader='attribute float visibility; varying float skyAccess;\n'+shader.vertexShader
          .replace('#include <begin_vertex>','#include <begin_vertex>\n skyAccess=visibility;')
        // Only diffuse bounce light is occluded. Keep direct sun, glass and
        // illuminated fixtures independent of the time of the bake.
        shader.fragmentShader='varying float skyAccess;\n'+shader.fragmentShader
          .replace('#include <aomap_fragment>',`#include <aomap_fragment>
            reflectedLight.indirectDiffuse*=mix(.22,1.,skyAccess);`)
      }
      if(!group){
        this.arches.material=material
        return
      }
      const mesh=group.fine=new T.Mesh(geometry,material)
      mesh.castShadow=group.mesh.castShadow
      mesh.receiveShadow=true
      mesh.visible=false
      scene.add(mesh)
    })
  },
  update(eye,mode){
    const near=mode!=='eco'&&(mode==='fine'||!resources.constrained)&&
      hypot(eye.x+973,eye.y-11,eye.z+357)<(this.active?255:220)
    if(near)this.build()
    if(near!==this.active){
      this.active=near
      renderer.shadowMap.needsUpdate=true
      for(const g of this.solids)g.fine.visible=near
    }
    // DetailManager has just restored the instance counts for the far model.
    if(near)for(const g of this.solids)g.mesh.visible=false
  }
}

// In metre space, project each corner of a small edge strip onto a rounded
// rectangular solid. The six faces share matching positions along the seams.
// Larger surfaces also get interior samples for the baked light gradient.
function hallGeometry({transforms,colors,material}){
  const boxes=[]
  let vertices=0,indices=0
  const radius=material===gymBrick?.039:material===gymTrim?.009:.022
  for(let k=0;k<transforms.length;k+=16){
    const axes=[0,1,2].map(i=>V().fromArray(transforms,k+i*4))
    const half=axes.map(v=>Math.round(v.length()*50000)/100000)
    for(const v of axes)v.normalize()
    const [small,middle]=[...half].sort((a,b)=>a-b)
    const r=middle>=.067&&small>=.021?min(small*.32,radius):0
    const cuts=half.map((h,axis)=>{
      const count=middle<.13?1:min(36,Math.ceil(2*h/1.25))
      const row=[-h]
      if(r)row.push(r-h)
      if(count>2)row.push(.22-h)
      for(let j=1;j<count;j++)row.push((j*2/count-1)*h)
      if(count>2)row.push(h-.22)
      if(r)row.push(h-r)
      row.push(h)
      // Sample just outside raised roof seams. Otherwise a vertex hidden
      // under a 6 cm rib can darken two metres of the open panel.
      if(material===gymRoof&&axis===0){
        const origin=(transforms[k+12]+973)*cos(eastAngle)-(transforms[k+14]+357)*sin(eastAngle)
        for(let x=Math.ceil((origin-h)/3.5)*3.5-origin;x<h;x+=3.5){
          for(const dx of [-.14,-.035,.035,.14])if(abs(x+dx)<h-r)row.push(x+dx)
        }
        row.sort((a,b)=>a-b)
      }
      return row
    })
    for(let i=0;i<3;i++){
      const a=cuts[i].length,b=cuts[(i+1)%3].length
      vertices+=a*b*2;indices+=(a-1)*(b-1)*12
    }
    boxes.push({axes,half,r,cuts})
  }
  const position=new Float32Array(vertices*3),normal=new Float32Array(vertices*3)
  const color=new Float32Array(vertices*3)
  const index=vertices>65535?new Uint32Array(indices):new Uint16Array(indices)
  const point=V(),out=V(),coord=[0,0,0]
  let n=0,t=0
  boxes.forEach(({axes,half,r,cuts},k)=>{
    for(let axis=0;axis<3;axis++)for(const side of [-1,1]){
      const u=(axis+1)%3,v=(axis+2)%3,width=cuts[u].length
      coord[axis]=half[axis]*side
      for(let y=0;y<cuts[v].length;y++)for(let x=0;x<width;x++){
        coord[u]=cuts[u][x];coord[v]=cuts[v][y]
        point.fromArray(transforms,16*k+12)
        out.set(0,0,0)
        for(let j=0;j<3;j++){
          const inner=clamp(coord[j],r-half[j],half[j]-r)
          point.addScaledVector(axes[j],inner)
          out.addScaledVector(axes[j],coord[j]-inner)
          color[3*n+j]=colors[3*k+j]
        }
        if(r)out.normalize()
        else out.copy(axes[axis]).multiplyScalar(side)
        point.addScaledVector(out,r).toArray(position,3*n)
        out.toArray(normal,3*n)
        if(x&&y){
          const a=n-width-1,b=side>0?n-width:n-1,c=side>0?n-1:n-width
          index[t++]=a;index[t++]=b;index[t++]=n
          index[t++]=a;index[t++]=n;index[t++]=c
        }
        n++
      }
    }
  })
  const geo=new T.BufferGeometry()
  for(const [name,data] of Object.entries({position,normal,color}))geo.setAttribute(name,new T.BufferAttribute(data,3))
  geo.setIndex(new T.BufferAttribute(index,1))
  return geo
}
