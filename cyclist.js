// Dimensions are in metres. Both wheel hubs sit .54m from the local origin.
const createCampusCyclist=(()=>{
  const radius=.345,halfBase=.54,crankLength=.164,crankY=.316,crankZ=-.082
  const sides=[-1,1],up=V(0,1,0),black=0x252829,alloy=0xa9acaa
  let material,instanceMaterial,ball,detail,boxShape,tube,taper,wheelShape
  const point=()=>new T.Object3D()
  const direction=V(),midpoint=V(),normal=V(),normalMatrix=new T.Matrix3(),tint=new T.Color()
  function aim(object,from,to,x,z=x){
    direction.subVectors(to,from)
    object.position.copy(from).addScaledVector(direction,.5)
    object.scale.set(x,direction.length(),z)
    object.quaternion.setFromUnitVectors(up,direction.normalize())
  }
  // Bake vertex colors per rigid part so detail adds geometry without more draws.
  function batch(){
    const p=[],n=[],c=[],indices=[],transform=point()
    function append(shape,color){
      transform.updateMatrix()
      normalMatrix.getNormalMatrix(transform.matrix);tint.set(color)
      const {position,normal:sourceNormal}=shape.attributes,offset=p.length/3
      for(let i=0;i<position.count;i++){
        midpoint.fromBufferAttribute(position,i).applyMatrix4(transform.matrix)
        normal.fromBufferAttribute(sourceNormal,i).applyNormalMatrix(normalMatrix)
        p.push(midpoint.x,midpoint.y,midpoint.z);n.push(normal.x,normal.y,normal.z)
        c.push(tint.r,tint.g,tint.b)
      }
      for(const i of shape.index.array)indices.push(offset+i)
    }
    return {
      part(shape,color,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
        transform.position.set(x,y,z);transform.scale.set(sx,sy,sz)
        transform.rotation.set(rx,ry,rz)
        append(shape===ball&&Math.max(sx,sy,sz)<.065?detail:shape,color)
      },
      pipe(color,a,b,r,shape=tube){aim(transform,V(...a),V(...b),r);append(shape,color)},
      mesh(){
        const geometry=new T.BufferGeometry()
        for(const [name,data] of [['position',p],['normal',n],['color',c]])
          geometry.setAttribute(name,new T.Float32BufferAttribute(data,3))
        geometry.setIndex(indices)
        const mesh=new T.Mesh(geometry,material);mesh.receiveShadow=true
        return mesh
      }
    }
  }
  function wheelGeometry(){
    const wheel=batch()
    for(const [major,minor,color,sides] of [[radius-.018,.018,0x262626,8],[.312,.008,0xacaeaa,4]]){
      const hoop=new T.TorusGeometry(major,minor,sides,32)
      wheel.part(hoop,color,0,0,0,1,1,1,0,PI/2)
      hoop.dispose()
    }
    const spoke=new T.CylinderGeometry(1,1,1,4,1,true)
    for(let i=0;i<16;i++){
      const a=i*TAU/16,b=a+(i%2?.15:-.15)
      wheel.pipe(0x969b9a,[i%2?.027:-.027,.035*cos(b),.035*sin(b)],[0,.312*cos(a),.312*sin(a)],.0026,spoke)
    }
    spoke.dispose()
    wheel.pipe(0x666b6a,[-.062,0,0],[.062,0,0],.022)
    wheel.part(boxShape,0xf5a641,0,.24,0,.024,.036,.075)
    return wheel.mesh().geometry
  }
  function torsoGeometry(){
    const rings=[[.966,-.209,.138,.095],[1.015,-.178,.16,.118],[1.102,-.12,.145,.126],
      [1.236,-.042,.175,.128],[1.366,.066,.202,.116],[1.411,.087,.132,.09],[1.435,.10,.067,.065]]
    const p=[],idx=[],count=14
    for(const [y,z,xRadius,zRadius] of rings)for(let i=0;i<count;i++){
      const a=i*TAU/count;p.push(xRadius*cos(a),y,z+zRadius*sin(a))
    }
    for(let row=0;row<rings.length-1;row++)for(let i=0;i<count;i++){
      const a=row*count+i,b=row*count+(i+1)%count;idx.push(a,a+count,b,b,a+count,b+count)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));geometry.setIndex(idx)
    geometry.computeVertexNormals();return geometry
  }
  return function createCampusCyclist(index){
    if(!material){
      material=landscapeLighting(new T.MeshLambertMaterial({vertexColors:true}))
      instanceMaterial=landscapeLighting(new T.MeshLambertMaterial())
      ball=new T.SphereGeometry(1,12,8);detail=new T.SphereGeometry(1,8,5);boxShape=new T.BoxGeometry()
      tube=new T.CylinderGeometry(1,1,1,8);taper=new T.CylinderGeometry(.72,1,1,10)
      wheelShape=wheelGeometry()
    }
    const alternate=index%2!==0
    const [bike,shirt,trim,pants,bag,skin,helmet]=alternate?
      [0x9c4842,0x4b8582,0x2c555b,0x6c6355,0xb1824a,0xba835e,0x6a8b79]:
      [0x287c79,0xdbaa53,0xb47c36,0x304760,0x87504b,0xe3ac87,0xded9c6]
    const root=new T.Group(),chassis=new T.Group(),front=new T.Group(),frame=batch(),fork=batch(),drive=batch()
    root.name='campus-cyclist';root.add(chassis)
    const rearWheel=new T.Mesh(wheelShape,material),frontWheel=new T.Mesh(wheelShape,material)
    rearWheel.receiveShadow=frontWheel.receiveShadow=true
    rearWheel.position.set(0,radius,-halfBase);frontWheel.position.y=radius
    front.position.z=halfBase;front.add(frontWheel);chassis.add(front,rearWheel)
    const seat=[0,.826,-.221],axle=[0,crankY,crankZ],head=[0,.75,.53],headTop=[0,.871,.54]
    for(const [a,b,r] of [[axle,seat,.024],[seat,headTop,.025],[axle,head,.027],[head,headTop,.033]])
      frame.pipe(bike,a,b,r)
    frame.pipe(alloy,seat,[0,.92,-.243],.014)
    frame.part(ball,black,0,.927,-.246,.089,.024,.135)
    frame.part(ball,black,0,.927,-.15,.039,.022,.07)
    frame.part(boxShape,0xa53f32,0,.915,-.383,.058,.024,.015)
    frame.pipe(0xe8e0c9,[0,.815,.405],[0,.842,.465],.026)
    for(const s of sides){
      const hub=[s*.058,radius,-halfBase]
      frame.pipe(bike,[s*.026,.806,-.228],hub,.011)
      frame.pipe(bike,[s*.032,crankY,crankZ],hub,.015)
      const crown=[s*.042,.727,-.015],blade=[s*.052,.50,-.027],end=[s*.059,radius,0]
      fork.pipe(bike,[0,.747,0],crown,.018)
      fork.pipe(bike,crown,blade,.016);fork.pipe(bike,blade,end,.013)
      fork.pipe(alloy,[s*.23,1.028,-.054],[s*.085,1.009,.032],.013)
      fork.pipe(alloy,[s*.085,1.009,.032],[0,1.009,.032],.014)
      fork.pipe(black,[s*.23,1.028,-.054],[s*.32,1.028,-.106],.019)
      fork.pipe(black,[s*.218,1.018,-.041],[s*.275,1.008,-.008],.007)
      drive.pipe(alloy,[s*.061,0,0],[s*.106,s*crankLength,0],.012)
      drive.pipe(alloy,[s*.106,s*crankLength,0],[s*.155,s*crankLength,0],.008)
    }
    fork.pipe(alloy,[0,.742,0],[0,1.009,.032],.018)
    fork.part(ball,black,0,.956,.08,.04,.028,.033)
    fork.part(ball,0xffedc4,0,.958,.104,.028,.021,.012)
    for(const edge of sides)frame.pipe(black,[.085,radius+edge*.034,-halfBase],[.085,crankY+edge*.078,crankZ],.004)
    frame.part(tube,black,.074,radius,-halfBase,.034,.024,.034,0,0,PI/2)
    drive.part(tube,black,.079,0,0,.078,.012,.078,0,0,PI/2)
    drive.part(tube,alloy,.089,0,0,.053,.011,.053,0,0,PI/2)
    const crank=drive.mesh();crank.position.set(...axle);front.add(fork.mesh());chassis.add(crank)

    const torso=torsoGeometry()
    frame.part(torso,shirt,0,0,0,1,1,1);torso.dispose()
    frame.part(ball,pants,0,.985,-.234,.158,.091,.128,.25)
    frame.pipe(trim,[-.14,1.006,-.108],[.14,1.006,-.108],.013)
    frame.pipe(trim,[0,1.041,-.051],[0,1.405,.171],.005)
    frame.part(ball,trim,0,1.421,.103,.083,.035,.069,.34)
    frame.part(ball,skin,0,1.467,.119,.055,.082,.053,.22)
    const hair=alternate?0x322724:0x231e1d
    frame.part(ball,hair,0,1.569,.112,.095,.107,.102,.12)
    frame.part(ball,skin,0,1.567,.167,.082,.108,.090,.08)
    frame.part(ball,skin,0,1.563,.257,.019,.026,.021,-.19)
    frame.part(ball,0x9b6658,0,1.521,.239,.024,.004,.007)
    frame.part(ball,black,0,1.635,.128,.111,.057,.143,.10)
    frame.part(ball,helmet,0,1.653,.125,.114,.073,.146,.10)
    for(const s of sides){
      frame.part(ball,skin,s*.083,1.562,.133,.014,.028,.016,0,s*.20)
      frame.part(ball,0x3a302c,s*.037,1.588,.245,.011,.006,.006,0,s*.40)
      frame.part(ball,hair,s*.037,1.602,.244,.018,.004,.005,0,s*.36,s*.09)
      frame.pipe(black,[s*.098,1.626,.141],[s*.075,1.524,.157],.004)
      frame.pipe(black,[s*.083,1.624,.066],[s*.075,1.524,.157],.004)
      frame.part(ball,0x393e3d,s*.050,1.714,.130,.012,.006,.047,.09)
    }
    if(alternate)frame.part(ball,hair,.014,1.507,.045,.058,.063,.060,.38)
    frame.part(ball,bag,0,1.196,-.223,.161,.225,.108,.53)
    frame.part(ball,bag,0,1.114,-.34,.131,.106,.046,.51)
    frame.pipe(trim,[-.087,1.155,-.367],[.087,1.155,-.367],.004)
    frame.part(boxShape,0xd6c598,0,1.127,-.383,.043,.019,.005,.49)
    for(const s of sides){
      const strap=[[s*.123,1.367,-.123],[s*.128,1.416,.042],[s*.138,1.359,.152],[s*.132,1.230,.083],[s*.146,1.087,-.082]]
      for(let i=1;i<strap.length;i++)frame.pipe(bag,strap[i-1],strap[i],.011)
    }
    chassis.add(frame.mesh())
    const shadow=new T.Mesh(forms.plane,ao)
    shadow.rotation.x=-PI/2;shadow.scale.set(.59,1.8,1);shadow.position.y=.014;root.add(shadow)

    function instances(shape,colors){
      const mesh=new T.InstancedMesh(shape,instanceMaterial,colors.length)
      colors.forEach((color,i)=>mesh.setColorAt(i,new T.Color(color)))
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.receiveShadow=true
      mesh.boundingSphere=new T.Sphere(V(0,.78,0),1.16);chassis.add(mesh);return mesh
    }
    const limbs=instances(taper,[pants,pants,shirt,skin,pants,pants,shirt,skin])
    const joints=instances(ball,[pants,skin,skin,black,0xe2ded0,pants,skin,skin,black,0xe2ded0])
    const pedals=instances(boxShape,[black,black]),transform=point()
    const axis=V(),offset=V(),hip=V(),ankle=V(),knee=V(),shoulder=V(),hand=V(),elbow=V()
    // Two fixed-length segments meet on the bend side of the end-to-end axis.
    function bend(result,from,to,lengthA,lengthB,x,y,z){
      axis.subVectors(to,from)
      const span=axis.length();axis.divideScalar(span)
      const along=Math.min(lengthA,(lengthA*lengthA+span*span-lengthB*lengthB)/(2*span))
      offset.set(x,y,z).addScaledVector(axis,-offset.dot(axis)).normalize()
      result.copy(from).addScaledVector(axis,along)
        .addScaledVector(offset,sqrt(Math.max(0,lengthA*lengthA-along*along)))
    }
    function place(mesh,id,x,y,z,sx,sy,sz,angle=0){
      transform.position.set(x,y,z);transform.scale.set(sx,sy,sz);transform.rotation.set(angle,0,0)
      transform.updateMatrix();mesh.setMatrixAt(id,transform.matrix)
    }
    function limb(id,from,to,r){
      aim(transform,from,to,r,r*.93);transform.updateMatrix();limbs.setMatrixAt(id,transform.matrix)
    }
    function pose(distance,steer,lean=0){
      chassis.rotation.z=-lean
      const phase=distance/4.35*TAU+(alternate?1.45:.55)
      rearWheel.rotation.x=frontWheel.rotation.x=distance/radius
      front.rotation.y=steer;crank.rotation.x=phase
      const c=cos(steer),s=sin(steer),cy=crankLength*cos(phase),cz=crankLength*sin(phase)
      for(let i=0;i<2;i++){
        const side=sides[i],p=i*4,j=i*5,x=side*.15,y=crankY+side*cy,z=crankZ+side*cz
        const pitch=.14*side*cos(phase),dy=sin(pitch),dz=cos(pitch)
        hip.set(side*.119,.989,-.222);ankle.set(x,y+.081*dz+.058*dy,z-.058*dz+.081*dy)
        bend(knee,hip,ankle,.422,.377,side*.10,0,1)
        shoulder.set(side*.183,1.359,.092)
        hand.set(side*.276*c-.081*s,1.045,halfBase-side*.276*s-.081*c)
        bend(elbow,shoulder,hand,.309,.301,side*.56,-1,-.5)
        limb(p,hip,knee,.089);limb(p+1,knee,ankle,.069)
        limb(p+2,shoulder,elbow,.078);limb(p+3,elbow,hand,.046)
        place(joints,j,knee.x,knee.y,knee.z,.071,.073,.069)
        place(joints,j+1,elbow.x,elbow.y,elbow.z,.047,.049,.043)
        place(joints,j+2,hand.x,hand.y,hand.z,.037,.027,.040)
        place(joints,j+3,x,y+.053,z+.013,.057,.038,.116,pitch)
        place(joints,j+4,x,y+.02,z+.021,.059,.012,.12,pitch)
        place(pedals,i,x,y,z,.107,.021,.076,pitch)
      }
      for(const mesh of [limbs,joints,pedals])mesh.instanceMatrix.needsUpdate=true
    }
    pose(0,0)
    return {root,pose}
  }
})()
