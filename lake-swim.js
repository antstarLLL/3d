// The paddling birds, their reflections and the wake shader share a pose.
// Two nested circuits keep the groups clear of the shallows in the upper lake.
const zehuSwim=(()=>{
  const level=zehuTrail.upper,centre=V(371,level,382.5),target=V()
  const group=new T.Group(),pose=new T.Object3D()
  const bodyMat=new T.MeshLambertMaterial({vertexColors:true})
  let epoch=0,black,white,koi
  function plumage(dark){
    const shell=lakeGeometry()
    const base=rgb(dark?0x23252e:0xe7e6db),shade=rgb(dark?0x10141a:0xbcbdb9)
    const rim=rgb(dark?0x434853:0xfffdf5),bill=rgb(dark?0xe43836:0xe48331)
    const ink=rgb(0x151316),tip=rgb(dark?0xf4e8d9:0x312626)
    function form(rows,color,bottom=color,x=0,n=14){
      shell.strip(rows,n,([z,y,w,h],u,v)=>[x+w*u,y+h*v,z,bottom.clone().lerp(color,smooth(-.38,.84,v))])
    }
    form([[-.64,.227,.005,.01],[-.51,.167,.126,.108],[-.35,.111,.223,.165],
      [-.11,.105,.281,.24],[.13,.101,.265,.239],[.295,.102,.19,.195],
      [.412,.121,.12,.129],[.474,.144,.016,.02]],base,shade,0,24)
    // Rings perpendicular to the curved neck keep the throat round even
    // beneath the bill. The cross section narrows towards the head.
    const neck=new T.CatmullRomCurve3([[.27,.14],[.365,.29],[.343,.441],
      [.248,.685],[.259,.832],[.346,.915],[.458,.899]].map(([z,y])=>V(0,y,z)))
    const rings=neck.getSpacedPoints(36).map((p,i)=>{
      const t=i/36,d=neck.getTangentAt(t)
      return [p,d,.058+.074*(1-smooth(0,.45,t))+.012*smooth(.7,.98,t)]
    })
    shell.strip(rings,16,([p,d,r],u,v)=>[u*r,p.y+d.z*r*v,p.z-d.y*r*v,
      base.clone().lerp(shade,.44-.35*v)])
    form([[.362,.886,.005,.006],[.397,.901,.067,.062],[.462,.892,.087,.085],
      [.524,.867,.069,.064],[.557,.847,.043,.041],[.58,.825,.016,.022]],base,shade)
    form([[.51,.856,.034,.039],[.554,.841,.051,.048],[.598,.811,.046,.032],
      [.654,.779,.041,.021],[.67,.771,.032,.018]],bill,ink)
    form([[.647,.783,.042,.021],[.673,.769,.038,.021],[.695,.756,.021,.015],
      [.7,.751,.002,.003]],tip)
    for(const s of sides){
      form([[.465,.89,.001,.002],[.478,.89,.009,.011],[.491,.89,.002,.002]],rgb(0x963d23),ink,s*.084,8)
      form([[.47,.892,.001,.002],[.479,.892,.005,.006],[.486,.892,.001,.001]],ink,ink,s*.092,8)
      form([[.575,.828,.001,.001],[.59,.822,.003,.005],[.6,.816,.001,.001]],ink,ink,s*.045,6)
      // Overlapping folded flight feathers. The tips of the black swan's
      // tertials curl up, while the white bird has a flatter back.
      for(let j=0;j<5;j++)for(let k=0;k<9;k++){
        const f=k/8,tip=smooth(.52,1,f),t=sin(j*8.2+k*3.54+s)
        const x=s*(.034+j*.049-.018*tip),z=.283-.735*f-.013*j+.017*t
        const y=.307+.054*cos((k-3.1)*.58)-.0084*j*j-.04*tip+.009*t
        const lift=(dark?.137:.041)*tip+.017*t
        const top=base.clone().lerp(rim,.29+.21*t)
        // Rounded vanes overlap like scales, with a slightly lighter margin.
        shell.strip([[0,.004,.002],[.08,.037,.01],[.21,.054,.019],
          [.48,.06,.021],[.72,.055,.02],[1,.019,.008]],10,([a,w,h],u,v)=>{
          const bend=(1-a)**2,edge=.21*smooth(.27,.04,a)
          return [x+w*u+s*(.026+tip*.026)*bend,
            y+h*v+(lift+.023)*bend-.053*a*a-.019*s*u*j*.25,z+.184*(a-1),
            shade.clone().lerp(top,smooth(-.38,.67,v)).lerp(rim,edge)]
        })
      }
    }
    return shell.finish()
  }
  function fishSchool(){
    const g=lakeGeometry()
    // Round back, pinched caudal peduncle, forked tail and paired fins.
    g.strip([[-.19,.015,.025],[-.14,.034,.047],[-.103,.046,.068],[.002,.064,.088],[.062,.065,.088],[.13,.06,.07],
      [.176,.049,.057],[.204,.038,.038],[.228,.012,.014],[.23,.001,.001]],16,([z,w,h],u,v)=>
      [u*w,v*h,z,rgb(0xe7832f).lerp(rgb(0xf55521),smooth(-.2,.86,v))])
    for(const s of sides){
      for(const [z,x,y,w] of [[-.19,0,.012,.14],[.106,.052,-.02,.10],[-.08,.036,-.02,.058]]){
        g.strip([0,.37,.6,.85,1],8,(t,u,v)=>[s*(x+t*w*(x?.66:.35))+u*w*(.112+.096*sin(t*PI)-.08*t),
          y+v*w*(x?.074:.16)+(x?0:s*t*.061),z-w*t,rgb(0xf5b051)],true)
      }
      g.strip([-.01,0,.01],6,(t,u,v)=>[s*.041+u*.008,.038+v*.009,.174+t,rgb(0x432f28)])
    }
    // Refract the view ray to the depth of each fish and draw its projection
    // at the water surface. The opaque lake still occludes submerged banks.
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,
      uniforms:{clock:breezeTime,level:{value:level},skyLight:skyUniform.horizon,sunLight:skyUniform.sunColor},
      vertexShader:`
        uniform float clock,level;
        varying vec4 tint;
        void main(){
          vec3 p=position;
          float seed=instanceMatrix[3].y*153.;
          float flick=clock*6.4+seed;
          p.x+=sin(flick+p.z*9.)*.064*pow(max(0.,.3-p.z),2.)*3.;
          vec3 w=(instanceMatrix*vec4(p,1.)).xyz;
          vec3 eye=normalize(cameraPosition-w);
          vec3 ray=refract(-eye,vec3(0.,1.,0.),.75);
          float depth=level-w.y;
          w.xz-=ray.xz*(depth/max(.4,-ray.y));
          w.xz+=.018*vec2(sin(w.x*18.+clock*2.),cos(w.z*21.-clock*1.7));
          w.y=level+.006;
          float fleck=sin(position.z*29.+seed)+cos(position.x*57.+seed);
          vec3 col=mix(color,vec3(1.,.89,.66),smoothstep(.58,1.09,fleck));
          float visibility=smoothstep(.13,.85,eye.y)*exp(-depth*3.)*.83;
          tint=vec4(col*(.85+.15*normal.y),visibility*(.44+.56*smoothstep(0.,.8,normal.y)));
          gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
        }`,
      fragmentShader:`
        varying vec4 tint;
        uniform vec3 skyLight,sunLight;
        void main(){
          gl_FragColor=vec4(tint.rgb*(.72*skyLight+.43*sunLight+.03),tint.a);
          #include <colorspace_fragment>
        }`})
    return batch(g.finish(),m,14)
  }
  function batch(geometry,mat,count){
    const mesh=new T.InstancedMesh(geometry,mat,count)
    mesh.boundingSphere=new T.Sphere(centre,58)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.receiveShadow=mat===bodyMat
    group.add(mesh)
    return mesh
  }
  const lanes=[
    [371,382.5,12.6,9.5,0,1],[371,382.5,11.1,8.08,-.163,.92],[371,382.5,14.5,11.3,-.49,.94],
    [387,345,13.3,9.9,1.08,1.08],[387,345,11.6,8.3,.91,.99]
  ]
  function phaseAt(i,time){
    return lanes[i][4]+time*(i<3?.033:-.037)+.009*sin(.51*time+i)
  }
  function swim(i,time){
    const [x,z,a,b,,size]=lanes[i],t=phaseAt(i,time)
    const heading=Math.atan2(a*cos(t),-b*sin(t))+(i<3?0:PI)
    pose.position.set(x+a*sin(t),level+.009*sin(time*2.6+i),z+b*cos(t))
    pose.scale.setScalar(size)
    pose.rotation.set(.021*sin(time*1.75+i),heading+.042*sin(time*.91+i),.027*cos(time*1.87+i),'YXZ')
    pose.updateMatrix()
    swanWakes.value[i].set(pose.position.x,pose.position.z,sin(heading),cos(heading))
    if(i<3)black.setMatrixAt(i,pose.matrix)
    else white.setMatrixAt(i-3,pose.matrix)
  }
  function update(eye,clock){
    group.visible=eye.distanceToSquared(centre)<168**2
    if(!group.visible)return
    if(!black){
      black=batch(plumage(true),bodyMat,3)
      white=batch(plumage(false),bodyMat,2)
      koi=fishSchool()
      scene.add(group)
    }
    const t=clock-epoch
    for(let i=0;i<lanes.length;i++)swim(i,t)
    black.instanceMatrix.needsUpdate=white.instanceMatrix.needsUpdate=true
    koi.visible=eye.distanceToSquared(centre)<40**2
    if(!koi.visible)return
    for(let i=0;i<koi.count;i++){
      const a=2.4*i+t*(.114+.019*(i%4)),r=1.06+.66*(i%5)+.21*cos(2.5*i)
      pose.position.set(371+r*sin(a),level-.22-.035*(i%6),392+.79*r*cos(a))
      pose.scale.setScalar(.66+.12*(i%5))
      pose.rotation.set(0,Math.atan2(cos(a),-.79*sin(a)),0)
      pose.updateMatrix()
      koi.setMatrixAt(i,pose.matrix)
    }
    koi.instanceMatrix.needsUpdate=true
  }
  function follow(point){
    const a=phaseAt(0,breezeTime.value-epoch),[,,rx,rz]=lanes[0]
    return target.set(point.x+rx*sin(a),point.y,point.z+rz*(cos(a)-1))
  }
  return {update,follow,restart(){epoch=breezeTime.value}}
})()
