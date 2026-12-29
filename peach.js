// The entrance faces the long stair leading towards 楸苑7幢.
// Distances along the verge are in the local frame of that same wall.
const peachWalk=(()=>{
  const {x,z,a,front}=softwareSchool
  function eye(u,v){
    const [px,pz]=front(u,v)
    return [px,ground(x,z)+5.2,pz]
  }
  const spot={name:'软件学院',area:'软院长阶',type:'rose',text:'穿过桃树进大厅，或沿长阶下行到楸苑 7 幢。',
    at:[x,ground(x,z)+6.2,z],eye:eye(.4,28.4),pin:[x,ground(x,z)+26,z],
    portrait:[[x,ground(x,z)+6.2,z],eye(-.5,20)],
    foot:[...front(-.4,23),a],look:-.13}
  const point=(u,h,v)=>{
    const [px,pz]=front(u,v)
    return [px,softwareSchool.level+h,pz]
  }
  const yard={...spot,area:'学院内院',text:'从楼间小路穿过连廊，向右转，沿树荫走到主楼后阶。',
    at:point(10,6,-40),eye:point(-43,100,-127),
    portrait:[point(17,7,-42),point(-40,117,-151)],
    foot:[...front(37,-78),a+PI],look:-.083}
  const groves=[]
  let seed=413217
  const rnd=(lo=0,hi=1)=>mix(lo,hi,(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  // Two independent cutouts share twig origins. Warm centres, five petals,
  // pollen and pink buds stay visible through close-up camera lenses.
  function sprig(flowers){
    const size=flowers?1024:512
    return texture(size,size,g=>{
      g.scale(size/512,size/512)
      const stroke=(x,y,u,v,w)=>{
        g.lineWidth=w;g.strokeStyle='#734236';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
      }
      stroke(256,512,258,62,6)
      for(let i=0;i<10;i++){
        const d=i%2?1:-1,y=463-37*i,u=258+d*rnd(106,192)*(1-i*.053),v=y-rnd(63,98)
        stroke(256,y,u,v,3)
        for(let j=0;j<5;j++){
          const t=(j+.8)/5
          const px=mix(256,u,t),py=mix(y,v,t),dx=rnd(-17,17),dy=rnd(-24,7)
          stroke(px,py,px+dx,py+dy,2.1)
          g.save();g.translate(px+dx,py+dy);g.rotate(rnd(-.7,.7))
          if(flowers){
            const r=rnd(13,24)
            if(j===4&&i%3===1){
              g.beginPath();g.ellipse(0,-8,7,13,d*.34,0,TAU);g.fillStyle='#de4766';g.fill()
            }else{
              const grad=g.createRadialGradient(0,0,0,0,0,r)
              grad.addColorStop(0,'#ad2049');grad.addColorStop(.46,'#ff82a6')
              grad.addColorStop(1,rnd()<.55?'#fff2ef':'#ffc6d8')
              g.fillStyle=grad;g.scale(1,rnd(.64,1))
              for(let k=0;k<5;k++){
                g.rotate(TAU/5);g.beginPath();g.ellipse(0,-r*.53,r*.45,r*.57,0,0,TAU);g.fill()
                g.strokeStyle='#ad285431';g.lineWidth=.53
                for(const dx of [-.21,0,.21]){
                  g.beginPath();g.moveTo(0,-r*.13);g.quadraticCurveTo(dx*r,-r*.64,dx*r,-r*.93);g.stroke()
                }
              }
              g.fillStyle='#ffd782'
              for(let k=0;k<10;k++){
                g.rotate(TAU/10)
                const tip=-r*rnd(.18,.46)
                g.strokeStyle='#ffe8cee8';g.lineWidth=.56
                g.beginPath();g.moveTo(0,0);g.lineTo(0,tip);g.stroke()
                g.beginPath();g.arc(0,tip,1.04,0,TAU);g.fill()
              }
            }
          }else{
            g.rotate(d*(j%2?.37:1.45))
            const h=rnd(57,94),w=rnd(13,21)
            g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-w,-h*.45,3,-h)
            g.quadraticCurveTo(w,-h*.56,0,0);g.fillStyle=rnd()<.6?'#e7efba':'#a7b479';g.fill()
            g.strokeStyle='#eff1ba';g.lineWidth=1.4;g.beginPath();g.moveTo(0,0);g.lineTo(3,-h*.85);g.stroke()
          }
          g.restore()
        }
      }
    })
  }
  function sprays(map){
    const mat=new T.MeshLambertMaterial({map,alphaTest:.38,side:T.DoubleSide})
    const depth=new T.MeshDepthMaterial({map,alphaTest:.38,side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
    for(const material of [mat,depth])material.onBeforeCompile=shader=>{
      shader.uniforms.breezeTime=breezeTime
      shader.vertexShader=campusWind+'varying vec3 twig;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        twig=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        transformed+=windLocal(.056*uv.y*windAt(twig.xz));
        #include <project_vertex>`)
      if(material===mat){
        shader.fragmentShader='varying vec3 twig;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          outgoingLight+=diffuseColor.rgb*.095;
          #include <opaque_fragment>`)
        pathLighting(shader,'twig')
      }
    }
    return {mat,depth}
  }
  // Each petal drifts toward an existing litter point. Keep the independent
  // time offsets so a gust never resets the whole row of trees at once.
  const flutter=new T.Object3D()
  function drift(mesh,anchors){
    const time=breezeTime.value
    for(let i=0;i<mesh.count;i++){
      const {matrix,key}=anchors[i]
      const f=(time*(.144+key*.075)+i*.618)%1,t=time*2.15+i*1.86
      const r=.024*smooth(.0,.09,f)*(1-smooth(.92,1,f))
      flutter.position.setFromMatrixPosition(matrix)
      flutter.position.x+=(1-f)*(.28*sin(t)-1.41)
      flutter.position.z+=(1-f)*(.34*cos(t*.62)-.48)
      flutter.position.y+=(1-f)*(2.72+key*1.15)+sin(t)*.077*sin(f*PI)
      flutter.rotation.set(t*.76,i+f*PI,sin(t*.97))
      flutter.scale.set(r*.63,r,1)
      flutter.updateMatrix();mesh.setMatrixAt(i,flutter.matrix)
    }
    mesh.instanceMatrix.needsUpdate=true
  }
  function build(){
    const blossom=sprays(sprig(true)),leaf=sprays(sprig(false))
    const stem=new T.CylinderGeometry(.65,1,1,7),up=V(0,1,0)
    const bark=landscapeLighting(new T.MeshLambertMaterial(),'bark')
    const card=new T.PlaneGeometry().translate(0,.5,0)
    const petal=new T.CircleGeometry(1,6),dust=new T.MeshLambertMaterial({side:T.DoubleSide})
    const obj=new T.Object3D()
    function grove(sites){
      const wood=[],blooms=[],leaves=[],fallen=[]
      function add(list,p,q,w,h,d,color){
        obj.position.copy(p);obj.quaternion.copy(q);obj.scale.set(w,h,d);obj.updateMatrix()
        list.push({matrix:obj.matrix.clone(),color,key:rnd()})
      }
      function branch(p,q,r){
        const dir=q.clone().sub(p),len=dir.length()
        add(wood,p.clone().lerp(q,.5),new T.Quaternion().setFromUnitVectors(up,dir.normalize()),
          r,len+r*.58,r,rgb(0x503931).multiplyScalar(rnd(.71,1.28)))
      }
      const reach=(p,theta,r,h)=>p.clone().add(V(r*cos(theta),h,r*sin(theta)))
      for(const [u,v] of sites){
        if(vergeGrass.distance(u,v)<.1||roadFloor(u,v)>-Infinity||inBlock(u,v,.8)||nearWater(u,v))continue
        const base=V(u,soilHeight(u,v),v),scale=rnd(.86,1.18),spin=rnd(0,TAU)
        const trunk=reach(base,spin,.19,1.12*scale)
        const tint=rgb(0xffcadc).lerp(rgb(0xfff4f4),rnd())
        rootShade(u,v,2.6);rootShade(u,v,.53)
        const knee=reach(base,spin+1.34,.12,.48*scale)
        branch(base.clone().add(V(0,-.25,0)),knee,.174*scale)
        branch(knee,trunk,.122*scale)
        for(let i=0;i<5;i++){
          const angle=spin+i*2.4,p=knee.clone().lerp(trunk,rnd(.52,1))
          const fork=reach(p,angle,rnd(.43,1)*scale,rnd(.64,1.14)*scale)
          const elbow=reach(p.clone().lerp(fork,.46),angle+1.42,.141*sin(7*angle),-.073)
          branch(p,elbow,.084*scale);branch(elbow,fork,.071*scale)
          for(let j=0;j<4;j++){
            const theta=angle+(j-1.5)*.78
            const end=reach(fork,theta,rnd(.52,1.36)*scale,rnd(.18,1.18)*scale)
            branch(fork,end,.046*scale)
            for(let k=0;k<7;k++){
              const phi=theta+2.4*k,offshoot=fork.clone().lerp(end,.41+k*.096)
              const bud=reach(offshoot,phi,rnd(.19,.64),rnd(.18,.76))
              branch(offshoot,bud,.014*scale)
              const size=rnd(.67,1.07)*scale
              for(const side of sides){
                const q=new T.Quaternion().setFromEuler(new T.Euler(rnd(.15,1.59),phi+side*.81,rnd(-.76,.76),'YXZ'))
                const origin=offshoot.clone().lerp(bud,side===1?1:.35)
                add(blooms,origin,q,size*.98,size,1,tint.clone().multiplyScalar(rnd(.78,1.24)))
                add(leaves,origin,q,size*.96,size*1.16,1,rgb(0x77963d).multiplyScalar(rnd(.58,1.52)))
              }
            }
          }
        }
        for(let i=0;i<145;i++){
          const pt=reach(base,rnd(0,TAU),rnd(.58,2.86),0)
          if(roadFloor(pt.x,pt.z)>-Infinity)continue
          pt.y=soilHeight(pt.x,pt.z)+.025
          const q=new T.Quaternion().setFromEuler(new T.Euler(-PI/2+rnd(-.19,.19),rnd(0,TAU),0,'YXZ'))
          add(fallen,pt,q,.013,.022,1,tint)
        }
      }
      if(!wood.length)return
      function batch(list,geo,mat,depth){
        const mesh=new T.InstancedMesh(geo,mat,list.length)
        list.sort((a,b)=>a.key-b.key)
        list.forEach(({matrix,color},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
        mesh.receiveShadow=true;mesh.castShadow=list!==fallen
        if(depth)mesh.customDepthMaterial=depth
        mesh.computeBoundingSphere();scene.add(mesh)
        return mesh
      }
      const petals=batch(fallen,petal,dust)
      const anchors=fallen.filter((_,i)=>i%15===0)
      const drifting=batch(anchors,petal,dust)
      drifting.castShadow=false;drifting.boundingSphere.radius+=5
      drifting.instanceMatrix.setUsage(T.DynamicDrawUsage)
      groves.push({wood:batch(wood,stem,bark),flowers:batch(blooms,card,blossom.mat,blossom.depth),
        foliage:batch(leaves,card,leaf.mat,leaf.depth),petals,anchors,drifting})
    }
    grove([[-15,6],[-11.5,2.5],[-6.8,5.9],[6.75,5.9],[11.5,2.5],[15,6],
      [-5.15,21.8],[5.5,22.1],[-5.32,28.4],[5.58,29.3],[6.29,36.8],[5.46,48]].map(p=>front(...p)))
    grove([[-391,-338],[-385,-333],[-379,-336],[-371,-330],[-364,-328],[-357,-332]])
    grove([[315,372],[322,373],[326,374],[324,385],[329,384],[341,426],[341,433],[339,440]])
  }
  function update(eye){
    const season=campusSeason.value
    for(const {wood,flowers,foliage,petals,anchors,drifting} of groves){
      const distance=eye.distanceTo(wood.boundingSphere.center)-wood.boundingSphere.radius
      wood.visible=distance<240
      flowers.visible=wood.visible&&season<2
      foliage.visible=wood.visible&&season<3
      petals.visible=distance<40&&season<2&&quality!=='eco'
      drifting.visible=petals.visible&&!resources.constrained&&(studio.open?studio.live:waveMotion&&!reduced)
      if(drifting.visible){
        drifting.count=floor(anchors.length*(season===0?1:.36))
        drift(drifting,anchors)
      }
      flowers.count=floor(flowers.instanceMatrix.count*(season===0?1:.64))
      petals.count=floor(petals.instanceMatrix.count*(season===0?1:.49))
      foliage.count=floor(foliage.instanceMatrix.count*[.21,1,.77,0][season])
      foliage.material.color.setHex(season===2?0xff8b36:0xffffff)
    }
  }
  return {spot,yard,build,update}
})()
