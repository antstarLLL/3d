// The two fields and their paths are already in the local map. Keep the
// original slope, leave the path shoulders clear and align each set of rows
// independently. Spacing, cultivars and flowering times are visual estimates.
const roseGarden=(()=>{
  const site=bounds(campusSites['玫瑰园'])
  const contains=(x,z)=>inOutline(x,z,site)
  const point=(x,h,z)=>[x,ground(x,z)+h,z]
  const spot={name:'玫瑰园',area:'泽湖畔',type:'rose',
    text:'田埂沿着山坡铺开。四月，滇红玫瑰和大马士革玫瑰在这里盛放。',
    pin:point(670,6,345),at:point(659,1.2,345),eye:point(707,12,376),
    portrait:[point(664,1,344),point(717,30,400)],
    foot:[692.8,365.68,.737],look:.087}
  const close={at:point(644,1.15,340),eye:point(657,1.19,350)}
  const bloomTime=854
  const varieties=[],material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  const last=V(Infinity,0,0)
  let tier=''
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{campusSeason,breezeTime})
    const varyings='varying vec3 roseP,leafUV; varying float canopyHeight;\n'
    shader.vertexShader=varyings+campusWind+'attribute vec4 bud; uniform float campusSeason;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 base=instanceMatrix[3].xyz;
        canopyHeight=bud.w< -1.5?position.y:-1.;
        leafUV=bud.w<0.?bud.xyz:vec3(0.);
        float shift=fract(dot(base.xz,vec2(.431,.927)));
        if(bud.w>=0.){
          float bloom=campusSeason<.5?1.:campusSeason<1.5?.63:campusSeason<2.5?.095:0.;
          float size=step(fract(bud.w+shift),bloom);
          if(campusSeason>2.5)size=0.;
          // Maintain the coverage of overlapping petals in subpixel flowers.
          float farBloom=smoothstep(17.,79.,distance(cameraPosition,base));
          transformed=bud.xyz+(transformed-bud.xyz)*size*(1.+.78*farBloom);
          transformed.y+=.10*farBloom;
          vColor.rgb*=vec3(1.-.10*shift,.72+.65*shift,.93+.52*shift);
        }else if(campusSeason>1.5){
          vColor.rgb*=campusSeason>2.5?vec3(1.19,.71,.63):vec3(1.12,.94,.83);
        }
        float flex=max(0.,transformed.y);
        transformed+=windLocal(windAt(base.xz)*.038*flex*flex);
        roseP=(instanceMatrix*vec4(transformed,1.)).xyz;
      `)
    shader.uniforms.roseSun=skyUniform.sunColor
    shader.uniforms.roseNoise={value:fineNoise}
    shader.fragmentShader=varyings+'uniform vec3 roseSun; uniform sampler2D roseNoise;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        if(leafUV.z>.5){
          float u=leafUV.x,v=abs(leafUV.y);
          float pixel=max(.002,fwidth(v));
          float tooth=.086*fract(u*14.)*(1.-smoothstep(.11,.35,pixel));
          if(v>1.-tooth)discard;
          float rib=abs(fract((u-.15*v-.044*v*v)*7.+.5)-.5);
          float mid=1.-smoothstep(.018,.043+pixel*.44,v);
          float veins=(1.-smoothstep(.018,.096,rib))*(1.-smoothstep(.024,.19,pixel));
          diffuseColor.rgb*=.86+.24*u+.46*mid+.29*veins;
        }
        if(canopyHeight>-.5){
          // Break up the silhouette of the far canopy. A view from the
          // next row should still reveal ground behind the lower shoots.
          vec2 uvRose=roseP.xz+roseP.y*vec2(.52,.91);
          vec3 leaf=texture2D(roseNoise,uvRose*.135).rgb;
          float density=dot(leaf,vec3(.48,.39,.13));
          if(density<.48-.16*smoothstep(.1,.95,canopyHeight))discard;
          diffuseColor.rgb*=vec3(.9,.86,.79)*(.27+1.24*smoothstep(.26,.77,density));
        }
      `).replace('#include <opaque_fragment>',`
      float petals=step(diffuseColor.g*2.,diffuseColor.r);
      vec3 ray=normalize(roseP-cameraPosition);
      float glow=pow(max(0.,dot(ray,cloudSun)),3.);
      float back=clamp(-dot(normal,mat3(viewMatrix)*cloudSun),0.,1.);
      float tip=smoothstep(.14,.81,diffuseColor.r);
      vec3 light=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.,1.5,1.12),petals);
      outgoingLight+=light*roseSun*sunPass*(.035+.085*petals+(.11+.19*tip)*back+.31*glow);
      outgoingLight+=vec3(.087,.032,.026)*petals*tip*(back+glow)*sunPass*roseSun;
      #include <opaque_fragment>`)
    pathLighting(shader,'roseP')
  }
  function stream(seed){
    return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  }
  function roseBush(heads,detail){
    const p=[],c=[],b=[],indices=[],rnd=stream(147342)
    let center=null
    function vertex(v,color,shade,u=-1,side=0){
      p.push(v.x,v.y,v.z)
      c.push(color.r*shade,color.g*shade,color.b*shade)
      if(center)b.push(center.x,center.y,center.z,center.id)
      else b.push(u,side,u>=0?1:0,detail?-1:-2)
      return p.length/3-1
    }
    function quad(a,b,c,d){indices.push(a,b,d,b,c,d)}
    const dark=rgb(0x405e27),green=rgb(0x3e612e),bright=rgb(0x92aa40)
    // Only distant rows use a cutout canopy. At eye level the gaps between
    // stems reveal the soil, and the outer shoots arch down over the row.
    if(!detail){
      const n=7
      for(let row=0;row<3;row++)for(let j=0;j<n;j++){
        const a=j*TAU/n+.14*row,r=[.38,.68,.51][row]*(.81+.3*rnd())
        const y=[-.04,.64,.98][row]+.14*rnd()
        const k=vertex(V(cos(a)*r,y,sin(a)*r),dark,.35+.54*row+.6*rnd())
        if(row){
          const l=row*n+(j+1)%n
          quad(k-n,k,l,l-n)
        }
      }
      const top=vertex(V(0,1.2,0),dark,1.28)
      for(let j=0;j<n;j++)indices.push(top,n*2+(j+1)%n,n*2+j)
    }
    function spray(head){
      const {x,y,z}=head
      const base=V(x*.26,0,z*.26),end=V(x,y,z)
      const elbow=V(x*.83,y*.57,z*.83)
      const stem=rgb(0x645833)
      if(detail===2){
        const k=p.length/3
        for(const v of [base,elbow,end])for(let i=0;i<3;i++){
          const a=i*TAU/3,r=v===base?.013:v===end?.004:.008
          vertex(v.clone().add(V(r*cos(a),0,r*sin(a))),stem,.67+.19*i)
        }
        for(let j=k;j<=k+3;j+=3)for(let i=0;i<3;i++){
          const next=j+(i+1)%3
          quad(j+i,next,next+3,j+i+3)
        }
      }else{
        // Keep a slim continuous stem between the mid-distance leaves.
        const start=p.length/3
        for(const v of [base,elbow,end])for(const side of [-1,1])
          vertex(V(v.x+side*.012*cos(head.angle),v.y,v.z+side*.012*sin(head.angle)),stem,.81)
        quad(start,start+1,start+3,start+2)
        quad(start+2,start+3,start+5,start+4)
      }
      // Folded leaves alternate along the flower stem.
      const count=detail===2?18:8
      for(let i=0;i<count;i++){
        const a=i*2.4+head.angle,h=.18+.79*i/count,dx=cos(a),dz=sin(a)
        const root=h<.57?base.clone().lerp(elbow,h/.57):elbow.clone().lerp(end,(h-.57)/.43)
        const len=(.10+.115*rnd())*(1.37-.56*h)*(detail===2?1:1.58),width=len*(.18+.122*rnd())
        const lift=len*(rnd()-.45),tone=green.clone().lerp(bright,rnd()*.74)
        tone.multiplyScalar(.29+.76*root.y)
        const start=vertex(root,tone,.34+h*.24,detail===2?0:-1)
        if(detail===2){
          // Rounded leaflets fold at the lighter midrib. A different roll
          // on each leaf keeps a whole row from catching identical light.
          const roll=rnd()-.5
          for(let j=1;j<=3;j++){
            const t=.235*j,w=width*sin(PI*t)**.7
            for(const s of [-1,0,1]){
              const dy=lift*t+len*.095*sin(PI*t)+w*(s*roll-.39*abs(s))
              vertex(root.clone().add(V(dx*len*t-s*dz*w,dy,dz*len*t+s*dx*w)),tone,s?.62+.31*rnd():1.16,t,s)
            }
            const k=start+j*3-2
            if(j===1)indices.push(start,k,k+1,start,k+1,k+2)
            else for(let a=k;a<k+2;a++)quad(a-3,a,a+1,a-2)
          }
          const tip=vertex(root.clone().add(V(dx*len,lift-.012,dz*len)),tone,1.06,1)
          indices.push(tip-3,tip,tip-2,tip-2,tip,tip-1)
        }else{
          for(const s of [-1,1])vertex(root.clone().add(V(dx*len*.5-s*dz*width,lift*.54-.018,dz*len*.5+s*dx*width)),tone,.37+rnd()*.5+h*.3)
          vertex(root.clone().add(V(dx*len,lift-.016,dz*len)),tone,.67+h*.53)
          quad(start,start+1,start+3,start+2)
        }
      }
    }
    if(detail)for(let j=0;j<11;j++){
      const angle=j*2.4,r=.59+.15*rnd()
      spray({x:r*cos(angle),y:.52+.45*rnd(),z:r*sin(angle),angle})
    }
    for(const head of heads){
      if(detail)spray(head)
      center=head
      const {x,y,z,r,tone,angle}=head
      // A slightly tilted flower axis, a cupped outer skirt and a tight
      // spiral of petals. All three distances use identical flower centres.
      function petal(a,d,h,shade){
        const u=r*d*cos(a),v=r*d*sin(a),w=r*h
        return vertex(V(x+u,y+w+u*head.bend+v*head.lean,z+v),tone,shade)
      }
      const steps=[4,7,10][detail],base=detail?petal(0,0,-.65,.35):0,cap=petal(0,0,.37,.73)
      for(let i=0;i<steps;i++){
        const a=angle+TAU*i/steps
        const k=petal(a,detail===2?.76:1.,.03+.11*sin(3*a),1.21+.24*cos(4*a))
        const next=cap+1+(i+1)%steps
        if(detail)indices.push(base,k,next)
        indices.push(cap,next,k)
      }
      // The outer petals roll back at the lip while the centre stays cupped.
      // Fewer segments are needed in the tightly furled inner spiral.
      if(detail===2)for(let i=0;i<22;i++){
        const t=i/22,a=angle+i*2.4,reach=1.04-.82*t,arc=.72+.23*t
        const k=p.length/3
        const rows=i<10?3:2
        const fold=.64+.36*cos(i*2.9+head.id*TAU)
        for(let row=0;row<=rows;row++)for(let col=-2;col<=2;col++){
          const f=col*.5,curve=1.-f*f
          const v=row/rows,lip=v**5,flare=(1-t)*fold
          const d=reach*(.39+.52*sin(v*1.92)+(.09+.13*v)*curve+.13*lip*flare)+.061*v*sin(a*7.+f*4.)
          const h=-.41+.44*t+v*(.74+.14*t)+.175*curve-.24*lip*flare+.054*v*sin(i+f*5)
          petal(a+f*arc+v*.32,d,h,(.23+1.33*v+.19*curve+.22*lip)*(1.-.46*t))
          if(row&&col>-2){
            const h=k+row*5+col+2
            quad(h-6,h-5,h,h-1)
          }
        }
      }
      center=null
    }
    const g=new T.BufferGeometry()
    for(const [name,data,n] of [['position',p,3],['color',c,3],['bud',b,4]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,n))
    g.setIndex(indices);g.computeVertexNormals()
    return g
  }
  function build(){
    const rand=stream(904711)
    for(let i=0;i<3;i++){
      const heads=Array.from({length:16},(_,j)=>{
        const angle=j*2.4+rand()*.65,d=.64*sqrt((.5+j)/16)
        const palette=i===2?[0xff72a2,0xfd4486,0xf14186]:[0xdc103f,0xc51142,0xf52e54,0xa90e32]
        return {x:d*cos(angle),z:d*sin(angle),y:1.23-d*.33+rand()*.33,
          angle,r:.052+.042*rand(),tone:rgb(palette[floor(rand()*palette.length)]),
          bend:rand()-.5,lean:rand()-.5,id:rand()}
      })
      varieties.push({heads,plants:[],meshes:[]})
    }
    const plant=new T.Object3D()
    soil.save()
    soil.fillStyle='rgba(60,31,13,.74)'
    // The larger parcel follows the diagonal path. North of the road the
    // rows run across the narrow field, on both sides of its long footpath.
    for(const [x,z,a] of [[670,352,.812],[712,475,-.066]]){
      const north=z>420,dx=cos(a),dz=sin(a)
      for(let i=-41;i<=41;i++)for(let j=-82;j<=82;j++){
        const along=j*1.13+rand()*.24,cross=i*1.87+rand()*.13
        const u=x+dx*along-dz*cross,v=z+dz*along+dx*cross
        if(!contains(u,v)||(v>420+.42*(u-697))!==north)continue
        if(vergeGrass.distance(u,v)<.71||roadFloor(u,v)>-Infinity||inBlock(u,v,.72))continue
        const variant=rand()<.18?2:rand()<.5?1:0
        const h=.81+.20*rand()+.073*cos(v*.27+u*.13)
        plant.position.set(u,soilHeight(u,v)-.04,v)
        plant.rotation.y=TAU*rand();plant.scale.set(.88+.19*rand(),h,.93+.17*rand())
        plant.updateMatrix()
        varieties[variant].plants.push(plant.matrix.clone())
        flowerCover.plant(u,v,.63*h,true)
        soil.fillRect(u-.8,v-.8,1.6,1.6)
      }
    }
    soil.restore()
    // Simple timber stakes and slender guide wires trace the main walk.
    const saved=seed
    const a=.737
    for(const side of [-1,1]){
      let previous
      for(let i=0;i<14;i++){
        const d=6.65*i+3,x=699.3-sin(a)*d+side*3.24*cos(a),z=372.9-cos(a)*d-side*3.24*sin(a)
        const y=soilHeight(x,z)
        if(!contains(x,z)||vergeGrass.distance(x,z)<.15){previous=null;continue}
        post(0xb29569,x,y+.47,z,.043,1.02)
        if(previous)for(const dy of [.53,.89])beam(0x978370,[previous.x,previous.y+dy,previous.z],[x,y+dy,z],.014)
        previous={x,y,z}
      }
    }
    for(const [x,z,a] of [[678.45,347.32,2.4],[675.8,345.76,2.24],[655,325,.44],[648,369.4,1],[714,483,.51]])
      pedestrian(x,ground(x,z)+.12,z,a)
    seed=saved
  }
  function update(eye){
    const limited=quality==='eco'||resources.constrained
    const range=limited?3.5:quality==='fine'?9:6
    const nearField=abs(eye.x-684)<185&&abs(eye.z-411)<245&&eye.y<95
    const next=nearField?quality:'far'
    if(next===tier&&(!nearField||last.distanceToSquared(eye)<(limited?.65:2.25)))return
    tier=next;last.copy(eye)
    for(const {heads,plants,meshes} of varieties){
      for(const m of meshes)if(m)m.count=0
      for(const matrix of plants){
        const e=matrix.elements
        const d=nearField?(e[12]-eye.x)**2+(e[13]+1-eye.y)**2+(e[14]-eye.z)**2:Infinity
        const level=d<range*range?2:d<(limited?15:38)**2?1:0
        let mesh=meshes[level]
        if(!mesh){
          mesh=meshes[level]=new T.InstancedMesh(roseBush(heads,level),material,plants.length)
          mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
          mesh.receiveShadow=true;mesh.count=0
          scene.add(mesh)
        }
        mesh.setMatrixAt(mesh.count++,matrix)
      }
      for(const mesh of meshes)if(mesh){
        mesh.visible=mesh.count>0
        mesh.instanceMatrix.needsUpdate=true
        mesh.computeBoundingSphere()
      }
    }
  }
  return {contains,spot,close,bloomTime,build,update}
})()
