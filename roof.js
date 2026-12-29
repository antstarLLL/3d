// UVs count tiles across and up each pitch. Both LODs have identical
// courses, so the first tile always starts at the eave, even on rotated roofs.
const tiledRoofs=[]
const tileSurface=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,envMapIntensity:.2})
tileSurface.onBeforeCompile=shader=>{
  cloudLighting(shader)
  shader.uniforms.clayNoise={value:wallNoise}
  shader.uniforms.roofRain=rainFilm
  const varying='varying vec2 course; varying vec3 across;\n'
  shader.vertexShader=varying+shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    course=uv;
    across=normalize(normalMatrix*vec3(normal.z,0.,-normal.x));
  `)
  shader.fragmentShader=varying+'uniform sampler2D clayNoise; uniform float roofRain;\n'+
    shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 px=max(fwidth(course),vec2(.001));
      vec2 resolved=1.-smoothstep(vec2(.2),vec2(.85),px);
      vec2 f=fract(course);
      vec4 grain=texture2D(clayNoise,course*.079);
      vec4 glaze=texture2D(clayNoise,course*.0041);
      vec3 seed=fract(floor(course).xyx*vec3(.104,.103,.0973));
      seed+=dot(seed,seed.yzx+33.33);
      float fired=fract((seed.x+seed.y)*seed.z)-.5;
      float angle=course.x*6.2831853;
      float roll=.5+.5*cos(angle);
      float crest=roll*roll;
      // The leading edge of each course casts a short shadow on the course below.
      float gap=min(f.y,1.-f.y);
      float lip=(1.-smoothstep(.005,.061+px.y*.5,gap))*resolved.y;
      float edge=(1.-smoothstep(.0,.034+px.y*.5,abs(f.y-.058)))*resolved.y;
      float recess=(1.-smoothstep(.0,.17+.25*px.y,1.-f.y))*resolved.y;
      float soot=(1.-crest)*(.24+.76*glaze.b);
      float wet=roofRain*(.28+.67*soot);
      float salt=smoothstep(.65,.87,grain.r*.55+grain.g*.45)*(.22+.78*glaze.b);
      float shade=1.+.34*fired*resolved.x*resolved.y+.16*(grain.g-.5)+.29*(glaze.a-.5);
      shade*=1.-.39*lip-.23*recess+.14*edge-.21*soot-.29*wet;
      diffuseColor.rgb*=vec3(.88,.93,.98)*shade;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.32,.21),salt*.17*resolved.x*resolved.y);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 uphill=normalize(cross(normal,across));
      float dx=.98*sin(angle)*roll*resolved.x;
      normal=normalize(normal+across*(dx+.087*(grain.r-.5))+uphill*(.04-.45*edge+.31*lip));
      roughnessFactor=clamp(.79+.14*(grain.b-.5)-.59*wet,.19,1.);
    `)
}

// Only nearby pitches need a scalloped silhouette. One continuous strip per
// slope clips every roll against its hips without creating a mesh per tile.
function roofGeometry({w,d,rise,tint,inset},near){
  const p=[],normals=[],uv=[],colors=[],indices=[]
  const k=inset??min(w,d)*.82,pitch=rise-.3,length=hypot(k,pitch)
  const rows=Math.round(length/.364)
  for(let side=0;side<4;side++){
    const c=cos(side*PI/2),s=sin(side*PI/2)
    const a=side%2?d:w,b=side%2?w:d,cols=Math.round(2*a/.292)
    function vertex(x,y,z,u,v,lip=false){
      p.push(c*x+s*z,y,c*z-s*x)
      if(lip)normals.push(s,0,c)
      else normals.push(s*pitch/length,k/length,c*pitch/length)
      colors.push(tint.r,tint.g,tint.b)
      uv.push(u,v)
    }
    const cuts=[-a,-a+k,a-k,a]
    if(near){
      for(let j=1;j<cols*6;j++)cuts.push(a*(2*j/(cols*6)-1))
      cuts.sort((u,v)=>u-v)
    }
    let last=-1
    for(const x of cuts){
      const u=(x+a)*cols/(2*a),run=min(k,a-abs(x)),t=run/k
      const lift=near?.054*pow(.5+.5*cos(TAU*u),2):.019
      const j=p.length/3
      vertex(x,.30+lift,b,u,0)
      vertex(x,.30+t*pitch+lift,b-run,u,t*rows)
      if(near){
        vertex(x,.30+lift,b,u,0,true)
        vertex(x,.236,b,u,-.09,true)
      }
      if(last>=0){
        indices.push(last,j,j+1,last,j+1,last+1)
        if(near)indices.push(last+3,j+3,j+2,last+3,j+2,last+2)
      }
      last=j
    }
  }
  const geo=new T.BufferGeometry()
  for(const [name,data] of Object.entries({position:p,normal:normals,uv,color:colors}))
    geo.setAttribute(name,new T.Float32BufferAttribute(data,name==='uv'?2:3))
  geo.setIndex(indices)
  return geo
}
function tiledRoof(x,y,z,w,d,rise,color,inset){
  const [u,v]=world(x,z)
  const item={w,d,rise,tint:rgb(color),inset}
  item.far=roofGeometry(item,false)
  const mesh=item.mesh=new T.Mesh(item.far,tileSurface)
  mesh.position.set(u,y,v);mesh.rotation.y=angle
  mesh.castShadow=mesh.receiveShadow=true
  item.bounds=new T.Box3().setFromObject(mesh)
  tiledRoofs.push(item)
  scene.add(mesh)
}
function updateTiledRoofs(eye,mode){
  for(const roof of tiledRoofs){
    const near=mode!=='eco'&&!resources.constrained&&
      roof.bounds.distanceToPoint(eye)<(mode==='fine'?110:62)+(roof.near?20:0)
    if(near===!!roof.near)continue
    if(near)roof.mesh.geometry=roof.near=roofGeometry(roof,true)
    else{
      roof.mesh.geometry=roof.far
      roof.near.dispose()
      roof.near=null
    }
    renderer.shadowMap.needsUpdate=true
  }
}

// Tapered, overlapping half-round caps along each hip and ridge.
forms.ridge=new T.CylinderGeometry(.85,1,1,10,1,false,PI/2,PI).rotateX(PI/2)
const ridgeMaterial=new T.MeshStandardMaterial({roughness:.76,envMapIntensity:.21,side:T.DoubleSide})
CampusRender.finishSurface(ridgeMaterial,'masonry',1.25,.29)
ridgeMaterial.userData.castShadow=true
function ridgeTiles(a,b,color){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  const length=hypot(dx,dy,dz),count=Math.ceil(length/.48)
  const yaw=Math.atan2(dx,dz),tilt=-Math.atan2(dy,hypot(dx,dz))
  beam(color,a,b,.19,.105)
  const base=rgb(color)
  for(let j=0;j<count;j++){
    const u=(j+.5)/count
    const clay=base.clone().multiplyScalar(1.08+.079*cos(13.7*j+length)).getHex()
    part('ridge',clay,a[0]+u*dx,a[1]+u*dy,a[2]+u*dz,.173,.161,length/count+.036,yaw,ridgeMaterial,tilt)
  }
}
