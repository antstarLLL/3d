// Small details stay within existing landscaped beds. A private random stream
// keeps the campus layout identical when changing the amount of ground cover.
function siteDetails(){
  let state=22197
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const tufts=new Map()
  function plantingBed(x,z,w,d,y,count,flowers){
    const [cx,cz]=world(x,z)
    const key=floor(cx/155)+','+floor(cz/155)
    if(!tufts.has(key))tufts.set(key,{p:[],c:[]})
    const {p,c}=tufts.get(key)
    for(let j=0;j<count;j++){
      const a=rnd()*TAU,xx=x+(rnd()-.5)*w,zz=z+(rnd()-.5)*d
      const [u,v]=world(xx,zz),h=(.14+.22*rnd())*(flowers?1.6:1)
      const col=rgb(rnd()>.55?0x85a64b:0x5b803b).multiplyScalar(.74+rnd()*.5)
      for(let i=0;i<4;i++){
        const t=i*2.4+a,s=.085+.045*rnd()
        const dx=sin(t)*s,dz=cos(t)*s
        p.push(u+dz,y,v-dx,u-dz,y,v+dx,u+dx*2.2,y+h*(.61+.59*rnd()),v+dz*2.2)
        for(const f of [.43,.55,1.29])c.push(col.r*f,col.g*f,col.b*f)
      }
      if(flowers&&rnd()<.46){
        const color=rgb([0xd89b49,0xf7d487,0xf7eee1,0xbb5655][j%4])
        for(let k=0;k<4;k++){
          const t=a+k*PI/2,dx=.105*cos(t),dz=.105*sin(t)
          p.push(u,y+h*.83,v,u+dx-dz*.6,y+h,v+dz+dx*.6,u+dx+dz*.6,y+h,v+dz-dx*.6)
          for(const f of [.74,1.12,.93])c.push(color.r*f,color.g*f,color.b*f)
        }
      }
    }
  }
  function bench(x,z,y,a){
    frame(x,z,a,()=>{
      for(const s of sides){
        box(0x394641,s*.82,y+.215,0,.095,.43,.54,0,casing)
        beam(0x374443,[s*.82,y+.36,-.19],[s*.82,y+.9,-.29],.053)
      }
      for(let j=0;j<5;j++)box(0x966246,0,y+.46,-.22+.11*j,2.21,.06,.096)
      for(let j=0;j<3;j++)box(0x986447,0,y+.62+j*.116,-.23-j*.026,2.2,.09,.055)
      shade(0,y+.015,0,3.04,1.33)
    })
  }
  frame(-973,-357,eastAngle,()=>{
    for(const s of sides){
      plantingBed(-48.4,s*28.55,15,30,-.23,1250,false)
      plantingBed(-42.4,s*25,.98,17,-.21,206,true)
      plantingBed(-44.2,s*39,2.4,6,-.21,105,true)
      plantingBed(0,s*47.3,66,2.42,-.22,670,false)
      bench(-40,s*12.92,.235,s>0?PI:0)
      // Recessed stormwater grates in the paved approach.
      for(const u of [-44,-51]){
        box(0x485051,u,.17,10.45*s,.44,.046,4.92)
        for(let j=0;j<22;j++)box(0x808880,u,.195,10.45*s-2.27+j*.215,.41,.02,.05)
      }
    }
    plantingBed(-48,0,13.6,15.2,-.22,1020,false)
    plantingBed(-47.4,0,1.88,13,-.185,214,true)
  })
  for(const s of sides){
    for(let i=0;i<6;i++){
      plantingBed(s*(35+i*6.7),26.5,4.8,2.64,.065,52,true)
    }
    bench(s*24,95,-10.94,s>0?-.25:.25)
  }
  frame(310,-186,PI/2,()=>{
    for(const s of sides)for(let j=0;j<7;j++){
      const z=55+17*j
      plantingBed(s*56,z,10,11,.69,115,false)
      if(j%2===1)bench(s*48,z,.25,-s*PI/2)
    }
  })
  frame(194,-472,2.649,()=>{
    for(const s of sides)for(let j=0;j<6;j++){
      plantingBed(s*53,74+j*10,10,8,.73,104,false)
      if(j%2===0)bench(s*44,75+j*10,.20,-s*PI/2)
    }
  })
  const leaves=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  for(const {p,c} of tufts.values()){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    g.computeVertexNormals();g.computeBoundingSphere()
    const m=new T.Mesh(g,leaves);m.receiveShadow=true
    m.userData.nearBed=true;scene.add(m);nearBeds.push(m)
  }
}
const nearBeds=[]
function showBeds(eye,moving){
  for(const m of nearBeds){
    const sphere=m.geometry.boundingSphere
    m.visible=eye.distanceTo(sphere.center)<sphere.radius+(moving?82:169)
  }
}
