// Local metres, aligned to the clock tower and the existing paved walk.
// The open lawns follow aerial imagery. Flower coverage and worn tracks
// through the lawns are artistic approximations, not surveyed boundaries.
const yunshan=(()=>{
  const lawns=[
    [[-15,-57],[15,-51],[71,-46],[102,-43],[115,-53],[128,-78],[126,-108],[113,-123],[89,-129],[64,-139],[47,-128],[36,-110],[9,-95],[-12,-77]],
    [[119,-42],[154,-31],[184,-21],[205,-21],[207,-53],[204,-79],[191,-98],[177,-108],[152,-118],[138,-109],[137,-74]]
  ].map(bounds)
  const open=(x,z)=>lawns.some(b=>inOutline(x,z,b))
  const trail=x=>-87-6.2*sin((x-10)*.054)-.069*(x-70)
  const spur=z=>178+5*sin((z+48)*.095)
  const walk=[34,trail(34),Math.atan2(-1,trail(34)-trail(35))]
  const point=(x,h,z)=>[x,ground(x,z)+h,z]
  const panorama={eye:point(3,3.65,-81),at:[147,39,-104],portrait:[147,44,-99]}
  const close={eye:point(60,.76,-91),at:[68,10.62,-85.05],portrait:[68,10.82,-86.4]}
  const time=815
  const shapes=[],cells=new Map(),reach={value:0}
  const last=V(Infinity,0,0)
  let state=79283
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const noise=(x,z)=>sin(x*.59+z*.19)*.26+sin(z*.83-x*.27)*.18+sin(.13*x-.31*z)*.41
  const palette=[0x6037a5,0x8155ca,0x8d64d0,0x7041bd,0x9974d2]
  const cellKey=(i,j)=>i*1024+j

  // Two angled sprays per distant plant. Draw long stalks through the foliage
  // and build the spikes from separate whorls so the sky shows through.
  function sprayAtlas(){
    return texture(1024,512,c=>{
      c.lineCap='round'
      for(let col=0;col<4;col++){
        c.save();c.translate(col*256+128,502)
        for(let j=0;j<135;j++){
          const x=(random()-.5)*192,y=-65-random()*156+.005*x*x
          const shade=23+random()*32
          c.strokeStyle='hsl('+(88+random()*54)+' 17% '+shade+'%)'
          c.lineWidth=2+random()*5;c.beginPath();c.moveTo(x*.24,5)
          c.quadraticCurveTo(x*.88,y*.79,x,y);c.stroke()
        }
        for(let j=0;j<22;j++){
          const x=(random()-.5)*213,y=-318-random()*159+abs(x)*.6
          c.strokeStyle=j%2?'#90a071':'#677962'
          c.lineWidth=2.2;c.beginPath();c.moveTo(x*.32,-46)
          c.quadraticCurveTo(x,-210,x,y);c.stroke()
          for(let k=0;k<7;k++){
            const h=y+10*k+random()*6,r=2.9+sin(k*.53)*2.5
            c.fillStyle='#'+palette[(col+j)%palette.length].toString(16)
            c.beginPath();c.ellipse(x,h,r,9,-.17,0,TAU);c.fill()
            for(let i=0;i<4;i++){
              c.fillStyle=i===0?'#cbb5fc':i===1?'#936cd4':'#7550ae'
              c.beginPath();c.ellipse(x+(random()-.5)*r*2,h-3+random()*7,2+random()*2,4,.49,0,TAU);c.fill()
            }
          }
        }
        c.restore()
      }
    })
  }
  function sprayCard(col){
    const p=[],uv=[],normals=[],idx=[]
    for(let side=0;side<2;side++){
      const a=side*PI*.5,dx=cos(a),dz=sin(a)
      for(let j=0;j<3;j++)for(const s of [-1,1]){
        const y=j*.55,x=.505*s,lean=y*.21-.086
        p.push(dx*x+dz*lean,y-.04,dz*x-dx*lean)
        uv.push((col+(s<0?.003:.997))/4,j*.5)
        normals.push(0,1,0)
      }
      for(let k=side*6;k<side*6+4;k+=2)idx.push(k,k+1,k+2,k+2,k+1,k+3)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx)
    return g
  }

  // A full plant is shared by many instances. Opposite folded leaves and
  // angled upper florets grow from the same curved stem, in local metres.
  function lavender(col){
    const p=[],colors=[],idx=[]
    function add(x,y,z,tint,shade){
      p.push(x,y,z);colors.push(tint.r*shade,tint.g*shade,tint.b*shade)
      return p.length/3-1
    }
    const leaf=rgb(0x789669),stem=rgb(0x89a16c)
    for(let j=0;j<21;j++){
      const az=j*2.4+random()*.44,dx=cos(az),dz=sin(az),r=.36*sqrt((j+.4)/21)
      const h=.80+.245*random()-.39*r,tone=rgb(palette[(col+j)%5])
      const axis=t=>V(dx*r*t*(1.6-.6*t),h*t,dz*r*t*(1.6-.6*t))
      function ring(q,radius,n,color,light,join){
        const start=p.length/3
        for(let k=0;k<n;k++){
          const a=az+TAU*k/n
          add(q.x+radius*cos(a),q.y,q.z+radius*sin(a),color,light)
          if(join){
            const u=start+k,v=start+(k+1)%n
            idx.push(u-n,u,v,v,v-n,u-n)
          }
        }
      }
      for(const t of [0,.41,.78,1])ring(axis(t),.006-.0035*t,3,stem,.33+.72*t,t>0)
      for(let i=0;i<6;i++){
        const t=.11+i*.102,root=axis(t)
        for(const side of [-1,1]){
          const a=az+i*1.61,x=cos(a)*side,z=sin(a)*side
          const len=(.095+random()*.095)*(1.39-1.24*t),width=len*.12,lift=len*(.24+random()*.83)
          const m=add(root.x,root.y,root.z,leaf,.30+t*.51)
          for(const s of [-1,0,1])
            add(root.x+x*len*.53+z*width*s,root.y+lift*.68+(s?0:.006),root.z+z*len*.53-x*width*s,leaf,s?.61+t*.74:1.36)
          add(root.x+x*len,root.y+lift,root.z+z*len,leaf,1.36)
          idx.push(m,m+1,m+2,m,m+2,m+3,m+1,m+4,m+2,m+2,m+4,m+3)
        }
      }
      // Stagger the bells around a tapering violet centre. Pale lips catch
      // the light, while the calyces stay darker towards the stem.
      const length=.126+random()*.068
      for(let k=0;k<8;k++){
        const t=k/7,q=axis(1-(1-t)*length/h),radius=.009+.007*sin(PI*t)-.005*t
        ring(q,radius,5,tone,.32+.53*t,k>0)
        for(let n=0;n<3;n++){
          const a=az+k*1.86+n*TAU/3,x=cos(a),z=sin(a),s=radius*(1.06+random()*.44)
          const tip=.012+random()*.012
          const b=add(q.x,q.y-.011,q.z,tone,.25)
          const color=rgb(k===7?0xbfa1fa:0xbb90ff).lerp(tone,random()*.73)
          for(const f of [-1,-.5,0,.5,1]){
            const w=s*(1.21-.33*f*f)
            add(q.x+x*w+z*f*.0085,q.y+tip-.011*f*f,q.z+z*w-x*f*.0085,color,1.63-.75*f*f)
          }
          for(let i=1;i<5;i++)idx.push(b,b+i,b+i+1)
        }
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(idx);g.computeVertexNormals()
    return g
  }

  function finish(map){
    const card=!!map
    const material=new T.MeshLambertMaterial({map,alphaTest:card?.27:0,vertexColors:!card,side:T.DoubleSide})
    material.customProgramCacheKey=()=>card?'yunshan-spray':'yunshan-spike'
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{campusSeason,breezeTime,reach,fieldSun:skyUniform.sunColor})
      const vary='varying vec3 fieldP; varying float bloom;\n'
      shader.vertexShader=vary+campusWind+'uniform float campusSeason,reach;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 root=instanceMatrix[3].xyz;
        float phase=fract(dot(root.xz,vec2(.317,.647)));
        float nearWeight=1.-smoothstep(reach*.58,max(reach,.01),distance(cameraPosition,root+vec3(0.,.58,0.)));
        float patchiness=.095*sin(dot(root.xz,vec2(.72,.15)))+.085*sin(dot(root.xz,vec2(-.23,.54)));
        float season=campusSeason<.5?.58+patchiness:campusSeason<1.5?.91+patchiness:campusSeason<2.5?.027:0.;
        bloom=1.-step(season,phase);
        ${card?`
          transformed.y*=1.-.31*nearWeight*bloom;
          if(nearWeight>.54)bloom=0.;
        `:`
          transformed.y*=nearWeight*bloom;
          transformed.xz*=min(1.,nearWeight*4.)*bloom;
        `}
        if(campusSeason>1.5)vColor.rgb*=vec3(1.23,.87,.72);
        fieldP=(instanceMatrix*vec4(transformed,1.)).xyz;
        vec2 flow=windAt(root.xz);
        float flutter=sin(phase*6.283+breezeTime*3.7+position.x*3.);
        vec2 breeze=.091*flow+vec2(.014,-.013)*flutter;
        vec2 sway=breeze*transformed.y*transformed.y;
        fieldP.xz+=sway;
        transformed+=windLocal(sway);
      `)
      shader.fragmentShader=vary+'uniform vec3 fieldSun;\n'+shader.fragmentShader
      if(card)shader.fragmentShader=shader.fragmentShader
        .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
        .replace('#include <map_fragment>',`
          #include <map_fragment>
          if(bloom<.5&&(vMapUv.y>.48||diffuseColor.b>diffuseColor.g*1.08))discard;
          diffuseColor.rgb*=.45+.66*vMapUv.y;
        `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float purple=smoothstep(.03,.19,diffuseColor.b-diffuseColor.g);
        float back=clamp(-dot(normal,mat3(viewMatrix)*cloudSun),0.,1.);
        float glint=pow(max(0.,dot(normalize(fieldP-cameraPosition),cloudSun)),3.);
        vec3 rim=vec3(.105,.066,.179)*purple*glint;
        outgoingLight+=fieldSun*sunPass*(diffuseColor.rgb*
          (mix(.055,.24,purple)+.21*back+.19*glint)+rim);
        #include <opaque_fragment>`)
      pathLighting(shader,'fieldP')
    }
    return material
  }
  const butterflies=[]
  function butterfly(x,z){
    // Wing joints stay on the thorax. A curved flight path runs just above
    // the flowers and pauses at the same patch at the end of each cycle.
    const group=new T.Group()
    group.position.set(x,soilHeight(x,z)+1,z)
    const body=new T.Mesh(new T.SphereGeometry(1,7,5),new T.MeshLambertMaterial({color:0x36231e}))
    body.scale.set(.0035,.004,.021);group.add(body)
    for(const s of [-1,1]){
      const wing=new T.Mesh(wingShape,wingPaint)
      wing.scale.x=s;group.add(wing)
    }
    scene.add(group)
    butterflies.push({group,x,z,phase:butterflies.length*2.24})
  }
  let wingPaint,wingShape
  function pollinators(){
    const map=texture(128,128,c=>{
      c.fillStyle='#372727'
      c.beginPath();c.moveTo(0,64);c.bezierCurveTo(57,-6,127,-7,121,21)
      c.quadraticCurveTo(117,58,70,72);c.bezierCurveTo(120,120,13,134,0,79);c.fill()
      for(let i=0;i<7;i++){
        c.fillStyle=i===3?'#f6b636':'#e77418'
        c.beginPath();c.moveTo(7,67)
        const a=-.72+i*.292,r=i<4?89-i*5:72-(i-4)*11
        for(const t of [-.137,0,.137])c.lineTo(7+cos(a+t)*r,67+sin(a+t)*r)
        c.fill()
      }
      for(const [u,v] of [[83,15],[104,13],[109,29],[99,41],[89,54],[84,85],[78,97],[63,105],[48,110],[30,109]]){
        c.fillStyle='#fff6d5';c.beginPath();c.arc(u,v,v<40?5:3,0,TAU);c.fill()
      }
    })
    wingPaint=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.42,emissive:0x160900})
    wingShape=new T.PlaneGeometry(.051,.055).rotateX(-PI/2).translate(.0255,0,0)
    for(const [x,z] of [[61.35,-90.3],[66,-87],[38,-89],[89,-85],[112,-91],[149,-58],[157,-66],[182,-72]])butterfly(x,z)
  }
  function fly(eye){
    const time=breezeTime.value
    for(const {group,x,z,phase} of butterflies){
      group.visible=campusSeason.value<2&&light.night<.35&&hypot(eye.x-x,eye.z-z)<24
      if(!group.visible)continue
      const t=time*.55+phase,a=(phase?.87:.29)*(1-cos(t)),dx=a*sin(t),dz=a*cos(t*1.54)
      group.position.set(x+dx,soilHeight(x+dx,z+dz)+.96+.28*a+.054*sin(7*t),z+dz)
      group.rotation.set(-.58,.43+sin(2*t)*1.2,.34)
      const flap=.64+(.23+.38*smooth(.02,.56,a))*sin(time*27+phase)
      group.children[1].rotation.z=-flap
      group.children[2].rotation.z=flap
    }
  }

  function build(){
    const cards=finish(sprayAtlas()),flowers=finish(null),plant=new T.Object3D()
    for(let k=0;k<4;k++)shapes.push({poses:[],col:k,flowers})
    soil.save()
    soil.lineWidth=1.6;soil.strokeStyle='rgba(72,59,28,.39)'
    soil.beginPath()
    for(let x=1;x<129;x++)soil.lineTo(x,trail(x))
    soil.stroke()
    soil.fillStyle='rgba(30,37,25,.4)'
    for(let row=0;row<268;row++)for(let i=0;i<456;i++){
      const x=-16+i*.5+.41*random(),z=-146+row*.49+.41*random()
      if(!open(x,z))continue
      const margin=noise(x,z)
      if(x<132&&abs(z-trail(x))<.99+margin*.24||x>137&&abs(x-spur(z))<.89+margin*.2)continue
      if(vergeGrass.distance(x,z)<.64||max(abs(x-147),abs(z+95))<14.32||inBlock(x,z,.7))continue
      if(random()<.083-.20*margin+.27*smooth(.47,.83,-margin))continue
      const y=soilHeight(x,z)
      plant.position.set(x,y-.028,z)
      plant.rotation.y=random()*TAU
      const size=.82+.24*random()+.16*margin
      plant.scale.set(size,.79+.26*random()+.17*margin,size)
      plant.updateMatrix()
      const shape=shapes[floor(4*random())]
      const pose={matrix:plant.matrix.clone(),shape}
      shape.poses.push(pose.matrix)
      const key=cellKey(floor(x/8),floor(z/8))
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(pose)
      flowerCover.plant(x,z,.32*size,false)
      soil.fillRect(x-.3,z-.3,.6,.6)
    }
    soil.restore()
    for(const shape of shapes){
      const {col,poses}=shape
      const mesh=new T.InstancedMesh(sprayCard(col),cards,poses.length)
      const tint=new T.Color()
      poses.forEach((matrix,i)=>{
        mesh.setMatrixAt(i,matrix)
        const x=matrix.elements[12],z=matrix.elements[14]
        const variation=noise(z*.62,x*.82),f=.74+.34*random()+.22*variation
        mesh.setColorAt(i,tint.setRGB(f*(.87+.26*random()+.19*variation),f,f*(.96+.17*random()-.16*variation)))
      })
      mesh.receiveShadow=true;mesh.name='云山 · 薰衣草花丛'
      scene.add(mesh)
      delete shape.poses
    }
    pollinators()
  }

  function update(eye){
    fly(eye)
    const radius=resources.constrained||quality==='eco'?3:quality==='fine'?7.6:5.4
    const next=campusSeason.value!==3&&eye.x> -28&&eye.x<217&&eye.z> -151&&eye.z< -10&&eye.y<34?radius:0
    if(next===reach.value&&(!next||last.distanceToSquared(eye)<.49))return
    reach.value=next;last.copy(eye)
    for(const shape of shapes)if(shape.near)shape.near.count=0
    // Refresh only the local cells, including a margin for camera movement.
    const r=next+1
    if(next)for(let i=floor((eye.x-r)/8);i<=(eye.x+r)/8;i++)for(let j=floor((eye.z-r)/8);j<=(eye.z+r)/8;j++){
      const list=cells.get(cellKey(i,j))
      if(!list)continue
      for(const {matrix,shape} of list){
        const e=matrix.elements
        if((e[12]-eye.x)**2+(e[13]+.58-eye.y)**2+(e[14]-eye.z)**2>r*r)continue
        if(!shape.near){
          const mesh=shape.near=new T.InstancedMesh(lavender(shape.col),shape.flowers,512)
          mesh.name='云山 · 薰衣草花穗';mesh.count=0;mesh.receiveShadow=true
          mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
          scene.add(mesh)
        }
        const mesh=shape.near
        mesh.setMatrixAt(mesh.count++,matrix)
      }
    }
    for(const {near} of shapes)if(near){
      near.visible=near.count>0
      near.instanceMatrix.needsUpdate=true
      near.computeBoundingSphere()
    }
  }
  return {lawns,open,build,update,panorama,close,walk,time,trail,spur}
})()
