// Distance to the wall and elevation of the receiving surface, in the
// entrance frame. This also works when the wall itself is outside the view.
const schoolFinish=(()=>{
  const size=512,scale=4,left=-55,near=-96,reach=3
  const field={value:null},enabled={value:false}
  function bake(){
    const {local,front,outline,yard,level,floorAt}=softwareSchool
    const data=new Uint8Array(size*size*2).fill(255)
    for(const ring of [outline,yard.annex]){
      const points=ring.map(p=>local(...p))
      for(let k=0;k<points.length;k++){
        const [x,z]=points[k],[u,v]=points[(k+1)%points.length]
        const dx=u-x,dz=v-z,len=dx*dx+dz*dz
        if(len<.0001)continue
        const lo=floor((min(x,u)-left-reach)*scale),hi=(max(x,u)-left+reach)*scale
        const start=floor((min(z,v)-near-reach)*scale),end=(max(z,v)-near+reach)*scale
        for(let j=max(0,start);j<min(size,end);j++)for(let i=max(0,lo);i<min(size,hi);i++){
          const a=left+(i+.5)/scale-x,b=near+(j+.5)/scale-z
          const t=clamp((a*dx+b*dz)/len),index=2*(j*size+i)
          const dist=Math.round(255*hypot(a-t*dx,b-t*dz)/reach)
          data[index]=min(data[index],dist)
        }
      }
    }
    for(let i=0;i<size*size;i++){
      if(data[i*2]===255)continue
      const [x,z]=front(left+(i%size+.5)/scale,near+(floor(i/size)+.5)/scale)
      const y=floorAt(x,z,roadFloor(x,z,soilHeight(x,z)))
      data[i*2+1]=Math.round(255*clamp((y-level+4)/12))
    }
    const map=new T.DataTexture(data,size,size,T.RGFormat)
    map.magFilter=map.minFilter=T.LinearFilter
    map.needsUpdate=true
    return map
  }
  function setDetail(fine){
    enabled.value=fine&&renderer.capabilities.isWebGL2
    if(enabled.value)field.value??=bake()
    else if(field.value){field.value.dispose();field.value=null}
  }
  function contact(shader,position,stone=false){
    const {x,z,level,a}=softwareSchool,c=cos(a),s=sin(a)
    Object.assign(shader.uniforms,{schoolField:field,schoolDetail:enabled})
    shader.fragmentShader=`
      uniform sampler2D schoolField;
      uniform bool schoolDetail;
      vec2 foundation(vec3 point){
        vec2 noWall=vec2(0.,10.);
        if(!schoolDetail||abs(point.y-(${level}))>10.||distance(point,cameraPosition)>100.)return noWall;
        vec2 p=mat2(${c},${s},${-s},${c})*(point.xz-vec2(${x},${z}));
        vec2 uv=(p-vec2(${left}.,${near}.))/${size/scale}.;
        if(any(greaterThan(abs(uv-.5),vec2(.5))))return noWall;
        vec2 field=texture2D(schoolField,uv).rg;
        float d=max(0.,field.x*${reach}.-.11);
        float h=max(0.,point.y-(${level})+4.-field.y*12.);
        float contact=(.53*exp(-d*5.)+.27*exp(-d*1.28))*(.59*exp(-h*5.)+.41*exp(-h*1.13));
        float fade=1.-smoothstep(52.,100.,distance(point,cameraPosition));
        return vec2(contact*fade*(1.-smoothstep(.72,1.,field.x)),h);
      }
    `+shader.fragmentShader.replace('#include <aomap_fragment>',`
      #include <aomap_fragment>
      float wallShade=${stone?'baseContact.x':'foundation('+position+').x'};
      reflectedLight.indirectDiffuse*=1.-wallShade;
      reflectedLight.indirectSpecular*=1.-wallShade;
    `)
  }
  function limestone(shader){
    bindGranite(shader)
    contact(shader,'stonePoint',true)
    const varying='varying vec3 stonePoint;varying vec2 course;\n'
    shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`
      stonePoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      vec3 span=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      float width=abs(normal.x)>.5?span.z:span.x;
      // Match the modelled horizontal reveals on the broad plinths.
      float pitch=span.z<.16?.48:.5;
      course=vec2((position.y-.5)*span.y/pitch,width>3.9&&span.y>3.5?pitch:0.);
      #include <project_vertex>`)
    shader.fragmentShader=varying+graniteSampling+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 baseContact=foundation(stonePoint);
      vec3 stoneAxis=inverseTransformDirection(normalize(vNormal),viewMatrix);
      bool vertical=abs(stoneAxis.y)<.25;
      vec2 metre=vNormalMapUv*1.55;
      float pixel=max(fwidth(metre.x),fwidth(metre.y));
      float detail=1.-smoothstep(.022,.086,pixel);
      vec2 slope=vec2(0.);
      float wetStone=0.;
      if(detail>.001&&graniteReady){
        vec4 grain=texture2D(stoneNoise,metre*.27);
        bool base=vertical&&course.y>0.&&diffuseColor.r<.7;
        vec2 slab=base?vec2(metre.x/1.44,course.x):metre/vec2(1.44,.92);
        vec2 dx=dFdx(slab),dy=dFdy(slab);
        if(base)slab.x+=.5*mod(floor(slab.y),2.);
        float seed=fract(dot(floor(slab),vec2(.359,.613)));
        vec2 f=fract(slab);
        float seam=0.;
        if(base){
          float joint=min(f.x,1.-f.x)*1.44;
          seam=clamp(.5+(.0035-joint)/max(.001,pixel),0.,1.);
          slope.x+=sign(f.x-.5)*.19*(1.-smoothstep(.003,.012,joint));
        }
        vec3 tint=vec3(1.+dot(grain-.5,vec4(.19,.12,.11,.11)));
        #if __VERSION__ >= 300
          vec3 fields;
          vec3 flecks=slabSample(f,dx,dy,seed,fields);
          tint*=mix(vec3(1.),flecks,base?.30:.21);
          slope+=(fields.rg*2.-1.)*.53;
        #endif
        float rise=.16+.28*grain.b+.12*(grain.r-.5);
        float tide=1.-smoothstep(-.24,.13,baseContact.y-rise);
        float splash=vertical?tide*(.57+.43*grain.g):0.;
        wetStone=rain*(.24+.41*grain.a+.35*splash)*detail;
        tint*=1.-.49*seam-.26*splash+(base?.12*(seed-.5):0.);
        diffuseColor.rgb*=mix(vec3(1.),tint,detail)*(1.-.32*wetStone);
      }
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 offset=vertical?vec3(stoneAxis.z*slope.x,slope.y,-stoneAxis.x*slope.x):vec3(slope.x,0.,slope.y);
      normal=normalize(normal+mat3(viewMatrix)*offset*detail);
      roughnessFactor*=1.-.53*wetStone;
    `)
  }
  return {contact,limestone,setDetail}
})()
