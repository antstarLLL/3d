// Surface rings and falling drops share the animation clock. Positions are
// in world metres, so dragging the camera never drags the rain with it.
const rainfall={value:0}
// Water held in shallow hollows is independent of the instantaneous rain
// and of the binary wet finish used for roofs, windows and masonry.
const surfaceWater={value:0}
const rainRipples=`
  uniform float precipitation,rainTime;
  vec2 rainRing(vec2 pos,float scale,float time){
    vec2 cell=pos*scale;
    vec3 h=fract(floor(cell).xyx*vec3(.1031,.11369,.13787));
    h+=dot(h,h.yzx+19.19);
    h=fract((h.xxy+h.yzz)*h.zyx);
    float age=fract(time*(.8+.39*h.x)+h.z);
    vec2 d=fract(cell)-.5-(h.xy-.5)*.45;
    float r=length(d);
    float phase=r-(.174+.093*h.y)*age;
    float ring=sin(phase*119.)*exp(-abs(phase)*38.);
    return d/max(.001,r)*ring*(1.-age)*smoothstep(0.,.09,age)*(.57+.61*h.z);
  }
  vec2 raindropSlope(vec2 pos){
    float fade=1.-smoothstep(.005,.034,length(fwidth(pos)));
    if(precipitation<=0.||fade<=0.)return vec2(0.);
    vec2 a=rainRing(pos,1.54,rainTime*1.43);
    vec2 b=rainRing(pos+vec2(8.1,-4.92),1.93,rainTime*1.71);
    return fade*precipitation*(a+b);
  }`

const campusWeather=(()=>{
  let mode='dry',started=0,initialWater=0,streaks,anchor,panel
  const umbrellas=[],covers=[V(),V()]
  function sync(){
    const active=mode!=='dry'
    for(const b of [$('rain'),$('photoRain')])b.setAttribute('aria-pressed',String(active))
    for(const b of panel.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.weather===mode))
  }
  function close(){
    panel.hidden=true
    anchor?.setAttribute('aria-expanded','false')
    anchor=null
  }
  function menu(e){
    const button=e.currentTarget,hide=button===anchor
    close()
    if(hide)return
    anchor=button;panel.hidden=false
    button.setAttribute('aria-expanded','true')
    const box=button.getBoundingClientRect()
    panel.style.left=clamp(box.right-panel.offsetWidth,8,innerWidth-panel.offsetWidth-8)+'px'
    panel.style.top=min(box.bottom+9,innerHeight-panel.offsetHeight-8)+'px'
    panel.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
  function init(){
    panel=$('weatherPanel')
    for(const button of [$('rain'),$('photoRain')])button.onclick=menu
    for(const button of panel.querySelectorAll('button'))button.onclick=()=>{
      const target=anchor
      set(button.dataset.weather)
      if(studio.open&&mode==='clearing')studio.animation(true)
      target.focus({preventScroll:true})
    }
    document.addEventListener('pointerdown',e=>{
      if(anchor&&!panel.contains(e.target)&&!anchor.contains(e.target))close()
    })
    addEventListener('keydown',e=>{
      if(!anchor)return
      if(e.key==='Escape'){
        anchor.focus();close();e.stopImmediatePropagation()
      }else if(e.key===' '||e.key==='Enter')e.stopImmediatePropagation()
      else if(e.key!=='Tab')close()
    },true)
    panel.addEventListener('focusout',e=>{
      if(e.relatedTarget&&!panel.contains(e.relatedTarget)&&e.relatedTarget!==anchor)close()
    })
    addEventListener('resize',close)
    sync()
  }
  function set(next){
    close()
    initialWater=surfaceWater.value
    mode=next;started=breezeTime.value
    rainFilm.value=Number(next!=='dry')
    step();sync();redraw()
  }
  function step(){
    const t=breezeTime.value-started
    if(mode==='clearing'&&t>=24){mode='wet';sync()}
    const clearing=mode==='clearing'
    rainfall.value=clearing?1-smooth(3,14,t):mode==='shower'?1:mode==='drizzle'?.42:0
    // In the 24 s clearing sequence the rain stops before the larger
    // puddles drain. Match the final level to the static after-rain preset.
    if(clearing)surfaceWater.value=mix(1,.56,smooth(5,24,t))
    else if(mode==='shower')surfaceWater.value=mix(max(.5,initialWater),1,smooth(0,9,t))
    else if(mode==='drizzle')surfaceWater.value=mix(max(.2,initialWater),.43,smooth(0,13,t))
    else surfaceWater.value=mode==='wet'?.56:0
    const overcast=clearing?1-smooth(6,24,t):mode==='drizzle'?.57:rainfall.value
    if(skyUniform.storm.value!==overcast){
      skyUniform.storm.value=overcast
      sunDirty=true
    }
  }
  function tint(light){
    const a=skyUniform.storm.value
    if(!a)return
    const daylight=1-light.night
    light.sky.lerp(rgb(0x354a61).multiplyScalar(.18+.82*daylight),a)
    light.rim.lerp(rgb(0xb9cad4).multiplyScalar(.14+.86*daylight),a)
    light.haze.lerp(rgb(0x98aebd).multiplyScalar(.13+.87*daylight),a)
    light.cloud.lerp(rgb(0x99aebb).multiplyScalar(.14+.86*daylight),a)
    light.up.lerp(rgb(0xc4d7e5).multiplyScalar(.42+.58*daylight),a)
    light.water.lerp(rgb(0x475f6c).multiplyScalar(.22+.78*daylight),a)
    light.ground.lerp(rgb(0x8a8580).multiplyScalar(.26+.74*daylight),a)
    light.power*=1-.86*a
    light.fill*=1+.27*a
    light.disk.multiplyScalar((1-a)**3)
    light.sunshine*=(1-a)**3
    light.stars*=1-a
    light.density*=1+2.8*a
  }
  function drops(){
    // One instanced quad per streak. Wrap the volume only at its faded
    // edges. Falling speed varies with drop size; wind varies with height.
    const g=new T.InstancedBufferGeometry().copy(forms.plane)
    const seeds=new Float32Array(18000*4)
    let seed=35293
    for(let i=0;i<seeds.length;i++)seeds[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
    g.setAttribute('drop',new T.InstancedBufferAttribute(seeds,4))
    const material=new T.ShaderMaterial({
      uniforms:{rainTime:breezeTime,amount:rainfall,dusk:skyUniform.night,covers:{value:covers}},
      transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`
        attribute vec4 drop;
        uniform float rainTime,amount;
        uniform vec3 covers[2];
        varying vec2 coord;
        varying float strength;
        void main(){
          float speed=5.6+drop.w*3.24;
          vec3 span=vec3(29.,17.,29.);
          vec3 wind=vec3(1.27,-speed,.56);
          vec3 p=mod(drop.xyz*span+rainTime*wind-cameraPosition,span)-span*.5;
          float gust=.48*sin(.91*rainTime+drop.z*6.28);
          p.x+=gust;
          vec3 world=p+cameraPosition;
          float dist=length(p);
          float falloff=(1.-smoothstep(9.,14.,dist))*(1.-smoothstep(6.,8.4,abs(p.y)));
          strength=falloff*smoothstep(.74,2.2,dist)*(.115+.24*drop.w)*amount;
          // Keep the north shelter dry under the roof.
          if(abs(world.x+25.9)<2.88&&abs(world.z-435.98)<1.33&&world.y< -25.83)strength=0.;
          ${museum.rainMask}
          ${qinghe.rainMask}
          for(int i=0;i<2;i++){
            vec3 gap=world-covers[i];
            if(gap.y<.11&&gap.y> -2.1&&length(gap.xz)<.54)strength=0.;
          }
          vec3 v=(viewMatrix*vec4(world,1.)).xyz;
          vec3 dir=mat3(viewMatrix)*(wind+vec3(gust,0.,0.));
          vec2 lateral=normalize(vec2(-dir.y,dir.x)+.00001);
          v+=dir*position.y*(.008+.012*drop.w)*(.62+.38*amount);
          v.xy+=lateral*position.x*(.0028+.0021*dist);
          gl_Position=projectionMatrix*vec4(v,1.);
          coord=position.xy*2.;
        }`,
      fragmentShader:`
        uniform float dusk;
        varying vec2 coord;
        varying float strength;
        void main(){
          float alpha=strength*(1.-abs(coord.x))*(1.-coord.y*coord.y);
          gl_FragColor=vec4(mix(vec3(.78,.89,.97),vec3(.34,.48,.66),dusk),alpha);
          #include <colorspace_fragment>
        }`
    })
    material.forceSinglePass=true
    const mesh=new T.Mesh(g,material)
    mesh.frustumCulled=false;mesh.renderOrder=1002
    scene.add(mesh)
    return mesh
  }
  function umbrella(mesh,index){
    const group=new T.Group(),positions=[],colors=[],indices=[]
    const fabric=rgb(index%2?0x176579:0xbb4737),edge=rgb(index%2?0x8bd3c9:0xf7ba71)
    // Ten gores, with scalloped hems and a raised seam over every rib.
    const cols=60,rows=[0,.25,.54,.79,.964,1]
    for(const r of rows)for(let i=0;i<cols;i++){
      const a=TAU*i/cols,fold=sin(PI*(i%6)/6)
      const radius=r*(.572-.031*fold)
      positions.push(sin(a)*radius,.246*(1-r*r)-.069*r-.037*fold*r*r,cos(a)*radius)
      const tint=(r===1?edge:fabric).clone().multiplyScalar(.86+.2*fold+.08*cos(a*3))
      colors.push(tint.r,tint.g,tint.b)
    }
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<cols;i++){
      const k=j*cols+i,next=j*cols+(i+1)%cols
      indices.push(k,k+cols,next,next,k+cols,next+cols)
    }
    const geo=new T.BufferGeometry()
    geo.setIndex(indices)
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    const canopy=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.37,side:T.DoubleSide}))
    canopy.position.y=.82;canopy.receiveShadow=true;group.add(canopy)
    const metal=new T.MeshStandardMaterial({color:0x444a4c,metalness:.51,roughness:.32})
    const struts=new T.InstancedMesh(forms.post,metal,22)
    function rod(i,a,b,r){
      const axis=b.clone().sub(a)
      temp.position.lerpVectors(a,b,.5);temp.scale.set(r,axis.length(),r)
      temp.quaternion.setFromUnitVectors(V(0,1,0),axis.normalize())
      temp.updateMatrix();struts.setMatrixAt(i,temp.matrix)
    }
    rod(0,V(0,-.075,0),V(0,1.12,0),.009)
    rod(1,V(0,-.094,0),V(0,.084,0),.021)
    for(let i=0;i<10;i++){
      const a=TAU*i/10,u=sin(a),v=cos(a)
      const elbow=V(.3*u,.947,.3*v)
      rod(2+i,V(0,.72,0),elbow,.004)
      rod(12+i,elbow,V(.571*u,.749,.571*v),.004)
    }
    group.add(struts);group.visible=false;mesh.add(group)
    umbrellas.push(canopy)
    return group
  }
  function beforeReflections(){
    if(streaks)streaks.visible=false
  }
  function draw(){
    if(indoor||rainfall.value<.01)return
    streaks??=drops()
    umbrellas.forEach((canopy,i)=>canopy.getWorldPosition(covers[i]))
    streaks.geometry.instanceCount=Math.round((resources.constrained||quality==='eco'?4300:quality==='fine'?18000:11000)*(.45+.55*rainfall.value))
    streaks.visible=true
  }
  return {init,set,step,tint,draw,umbrella,beforeReflections,
    get playing(){return mode==='clearing'||rainfall.value>0},
    get mode(){return mode}}
})()
