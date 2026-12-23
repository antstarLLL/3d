// Procedural vegetation: opaque cutout sprigs, not transparent canopy blobs.
// Static detailed batches switch to two whole-tree cards at distance.
const campusPlants=(()=>{
  let state=407193,activeTreeTile=null;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const rr=(a,b)=>a+(b-a)*random();
  const lodMeshes=[], farTrees=[], batches=new Map(), dummy=new T.Object3D(), color=new T.Color();
  const up=new T.Vector3(0,1,0), from=new T.Vector3(), to=new T.Vector3();
  const leafGeometry=new T.PlaneGeometry(1,1);
  const woodGeometry=new T.CylinderGeometry(.58,1,1,5,1,true);
  function sprig(kind){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
    const c=canvas.getContext('2d');
    // A branching silhouette gives even low LOD crowns fine, irregular edges.
    c.lineCap='round';
    for(let b=0;b<15;b++){
      const a=b*2.39996+rr(-.25,.25), reach=rr(105,206);
      const ex=256+Math.cos(a)*reach,ey=256+Math.sin(a)*reach;
      c.strokeStyle=kind==='cherry'?'#756755':'#737a54';c.lineWidth=rr(1.2,3.5);
      c.beginPath();c.moveTo(256,278);c.quadraticCurveTo(256+(ex-256)*.4,ey+35,ex,ey);c.stroke();
      const count=kind==='pine'?26:20;
      for(let j=0;j<count;j++){
        const t=rr(.2,1),spread=(1-t)*30+16;
        const x=256+(ex-256)*t+rr(-spread,spread),y=278+(ey-278)*t+rr(-spread,spread);
        const size=kind==='pine'?rr(8,17):rr(8,16);
        // Fine lateral twigs connect scattered leaves to the curved bough.
        c.strokeStyle=kind==='cherry'?'#88745f':'#77805a';c.lineWidth=1.15;
        c.beginPath();
        c.moveTo(256+(ex-256)*(.8*t+.2*t*t),278+2*(ey-243)*(1-t)*t+(ey-278)*t*t);
        c.lineTo(x,y);c.stroke();
        c.save();c.translate(x,y);c.rotate(a+rr(-1.4,1.4));
        const value=Math.floor(kind==='cherry'?rr(220,255):rr(190,255));
        c.fillStyle=kind==='cherry'?`rgb(${value},${Math.floor(value*.88)},${Math.floor(value*.87)})`:`rgb(${Math.floor(value*.94)},${value},${Math.floor(value*.84)})`;
        c.beginPath();c.ellipse(0,0,size,kind==='pine'?size*.19:size*.49,0,0,Math.PI*2);c.fill();
        // A visible midrib ties each leaf to the branching sprig.
        c.strokeStyle=kind==='cherry'?'#8b7961':'#78845c';c.lineWidth=1.1;
        c.beginPath();c.moveTo(-size*.8,0);c.lineTo(size*.65,0);c.stroke();
        if(kind==='cherry'){
          // Small grouped pale flowers, with gaps through to real branches.
          c.fillStyle='#fff0e8';c.beginPath();c.arc(size*.4,0,size*.4,0,Math.PI*2);c.fill();
        }else if(j%3===0){c.strokeStyle='#d9dfaa66';c.lineWidth=.8;c.beginPath();c.moveTo(-size*.7,0);c.lineTo(size*.7,0);c.stroke()}
        c.restore();
      }
    }
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshLambertMaterial({map,alphaTest:.42,side:T.DoubleSide});
  }
  const materials={elm:sprig('elm'),cherry:sprig('cherry'),pine:sprig('pine'),willow:null,wood:new T.MeshLambertMaterial({color:0xffffff})};
  materials.willow=materials.elm;
  function add(kind,x,y,z,sx,sy,sz,rx,ry,rz,tint,detailed){
    if(!detailed)return;
    const [u,v]=world(x,z)
    const [tx,tz]=activeTreeTile||[Math.floor(u/180),Math.floor(v/180)]
    const key=(plantingHedge?'hedge_':'')+kind+':near:'+tx+':'+tz;
    let batch=batches.get(key);
    if(!batch){batch={kind,detailed,matrices:[],colors:[]};batches.set(key,batch)}
    dummy.position.set(u,y,v);dummy.rotation.set(rx,ry+angle,rz,'YXZ');dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
    batch.matrices.push(...dummy.matrix.elements);batch.colors.push(tint.r,tint.g,tint.b);
  }
  function branch(x,y,z,u,v,w,r){
    const [ax,az]=world(x,z),[bx,bz]=world(u,w);
    from.set(ax,y,az);to.set(bx,v,bz);const length=from.distanceTo(to);
    dummy.position.copy(from).add(to).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(up,to.sub(from).normalize());dummy.scale.set(r,length,r);dummy.updateMatrix();
    const key='wood:near:'+(activeTreeTile?activeTreeTile[0]:Math.floor(ax/180))+':'+(activeTreeTile?activeTreeTile[1]:Math.floor(az/180));
    let batch=batches.get(key);if(!batch){batch={kind:'wood',detailed:true,matrices:[],colors:[]};batches.set(key,batch)}
    batch.matrices.push(...dummy.matrix.elements);color.setHex(0x66594a).multiplyScalar(rr(.78,1.12));batch.colors.push(color.r,color.g,color.b);
  }
  function card(kind,x,y,z,w,h,rx,ry,rz,base,light,detail){
    color.copy(base).multiplyScalar(light);add(kind,x,y,z,w,h,1,rx,ry,rz,color,detail);
  }
  function tree(x,z,h,type='elm',y=ground(x,z),detail=true){
    const tileWorld=world(x,z);activeTreeTile=[Math.floor(tileWorld[0]/180),Math.floor(tileWorld[1]/180)];
    const pine=type==='pine',willow=type==='willow',cherry=type==='cherry';
    const kind=pine?'pine':cherry?'cherry':'elm';
    const base=new T.Color(pine?0x55745c:willow?0x8b9d63:cherry?0xf8d8d4:0x72865b);
    base.multiplyScalar(rr(.75,1.13));
    const r=h*(pine?rr(.18,.24):willow?.35:rr(.29,.39)),phase=rr(0,6.283);
    farTrees.push({x:tileWorld[0],z:tileWorld[1],h,y,type,r,phase:phase-angle,detail,tint:base.clone()});
    rootShade(x,z,r*(detail?2.09:1.8))
    
    if(!detail){
      // Skip all the old individual sprig calculations for whole-tree cards.
      // Advance the private generator by their former draw count so the near
      // tree shapes remain stable with the same seed.
      for(let i=0;i<(pine?32:64);i++)random()
      activeTreeTile=null;return
    }
    if(detail){
      branch(x,y-.39,z,x+Math.sin(phase)*h*.025,y+h*.67,z+Math.cos(phase)*h*.025,h*.027);
      shade(x,y,z,r*2.5,r*2.1);
    }
    if(pine){
      // Open tiers of horizontal needle-covered boughs, with a sparse leader.
      const tiers=detail?8:4;
      for(let tier=0;tier<tiers;tier++){
        const t=tier/(tiers-1),height=h*(.24+.73*t),width=r*(1-t*.9);
        const count=detail?8:2;
        for(let j=0;j<count;j++){
          const a=phase+j*6.283/count+tier*1.91,reach=detail?width*rr(.34,.7):0;
          const cx=x+Math.cos(a)*reach,cz=z+Math.sin(a)*reach;
          card(kind,cx,y+height+rr(-.025,.025)*h,cz,width*(detail?1.66:2.6),h*(detail?.21:.34),rr(-.4,.4),a,rr(-.27,.27),base,rr(.77,1.16)*( .85+t*.25),detail);
          if(detail&&tier%2===0&&j%2===0)branch(x,y+height+.17,z,cx,y+height-.14,cz,h*.007);
        }
      }
    }else{
      const n=detail?(willow?78:76):8;
      for(let i=0;i<n;i++){
        // A sunflower distribution fills the volume without the visible lobes
        // of a handful of overlapping spheres.
        const a=phase+i*2.399963,ny=detail?rr(-.8,1):i/7*1.8-.8;
        const radius=Math.sqrt(Math.max(.06,1-ny*ny))*r,reach=radius*Math.sqrt(rr(.12,1));
        const u=x+Math.cos(a)*reach,v=z+Math.sin(a)*reach;
        const cy=y+h*(willow?.63:.65)+ny*h*(willow?.23:.25);
        const size=detail?r*rr(.71,1.08):r*rr(1.65,2.06);
        const sunFacing=(-Math.cos(a)*.65+Math.sin(a)*.45)*.085;
        card(kind,u,cy,v,size,willow?size*1.4:size*rr(.85,1.15),rr(-.7,.7),a,rr(-.6,.6),base,rr(.86,1.1)+ny*.14+sunFacing,detail);
        if(detail&&i<7)branch(x,y+h*rr(.28,.4),z,u,cy,v,h*rr(.007,.012));
      }
      if(willow&&detail){
        for(let i=0;i<22;i++){
          const a=phase+i*2.39996,reach=r*rr(.72,1.07);
          const u=x+Math.cos(a)*reach,v=z+Math.sin(a)*reach;
          card('elm',u,y+h*rr(.33,.55),v,r*.44,h*rr(.3,.47),0,a,rr(-.1,.1),base,rr(.86,1.12),true);
        }
      }
    }
    activeTreeTile=null;
  }
  let plantingHedge=false;
  function hedge(x,y,z,r){
    plantingHedge=true;
    rootShade(x,z,r*1.9)
    const base=new T.Color(0x536e3b).multiplyScalar(rr(.8,1.13));
    for(let i=0;i<25;i++){
      const a=i*2.39996,reach=r*rr(.1,.85);
      card('elm',x+Math.cos(a)*reach,y+r*rr(.22,.9),z+Math.sin(a)*reach,r*rr(1.13,1.7),r*rr(.98,1.54),rr(-.7,.7),a,rr(-.6,.6),base,rr(.8,1.2),true);
    }
    shade(x,y,z,r*2.6,r*2.4);
    plantingHedge=false;
  }
  // One atlas shared by all distant trees. Texture generation uses its own seed,
  // so planting retains exactly the original placement and random sequence.
  function makeAtlas(){
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=512;
    const c=canvas.getContext('2d');let seed=9157;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let k=0;k<4;k++){
      c.save();c.translate(k*512,0);c.lineCap='round';
      c.strokeStyle='#715b47';c.lineWidth=14;
      c.beginPath();c.moveTo(256,512);c.lineTo(256,230);c.stroke();
      // Keep complete crowns inside each cell with room for filtered edges.
      // Draw irregular clusters along woody branches. The troughs between
      // clusters break up the silhouettes even when the canopy is only 18px.
      const clusters=k===2?32:44
      for(let j=0;j<clusters;j++){
        const a=j*2.39996, t=Math.sqrt(rnd())
        let x=256+Math.cos(a)*t*143,y=199+Math.sin(a)*t*119
        let rx=32+rnd()*29,ry=29+rnd()*24
        if(k===2){
          const v=j/(clusters-1)
          x=256+(j%2?1:-1)*v*(57+56*rnd());y=65+v*296
          rx=9+v*59;ry=16+rnd()*21
        }
        if(k===3){ry*=1.43;y+=20}
        c.lineWidth=2+rnd()*3;c.beginPath();c.moveTo(256,k===2?y-12:354);c.quadraticCurveTo(256+(x-256)*.42,y+39,x,y);c.stroke()
        const sun=.82+.17*rnd()+(240-y)*.0008
        for(let q=0;q<64;q++){
          const r=Math.sqrt(rnd()),phi=rnd()*Math.PI*2
          const xx=x+Math.cos(phi)*r*rx,yy=y+Math.sin(phi)*r*ry
          const v=Math.min(255,Math.floor(224*sun*(.80+.27*rnd())))
          c.fillStyle=k===1?`rgb(${v},${v*.91},${v*.88})`:`rgb(${v*.91},${v},${v*.79})`
          c.beginPath()
          c.ellipse(xx,yy,5+rnd()*8,k===3?10+rnd()*12:5+rnd()*7,phi,0,Math.PI*2);c.fill()
        }
      }
      c.restore();
    }
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshLambertMaterial({map,alphaTest:.43,side:T.DoubleSide});
  }
  function finishFar(){
    const material=makeAtlas(),tiles=new Map();
    for(const tree of farTrees){
      const {x,z}=tree,tx=Math.floor(x/180),tz=Math.floor(z/180);
      // Detailed replacement uses the identical tile boundary as its mesh batches.
      const size=tree.detail?180:360;
      const key=(tree.detail?'swap:':'far:')+Math.floor(x/size)+':'+Math.floor(z/size);
      let tile=tiles.get(key);
      if(!tile){tile={p:[],uv:[],c:[],i:[],normals:[],tx,tz,swap:tree.detail};tiles.set(key,tile)}
      const index=tree.type==='cherry'?1:tree.type==='pine'?2:tree.type==='willow'?3:0;
      const width=tree.r*(tree.type==='pine'?2.75:2.95),height=tree.h*1.08;
      for(let plane=0;plane<2;plane++){
        const a=tree.phase+plane*Math.PI/2,dx=Math.cos(a)*width*.5,dz=Math.sin(a)*width*.5,n=tile.p.length/3;
        tile.p.push(x-dx,tree.y,z-dz,x+dx,tree.y,z+dz,x+dx,tree.y+height,z+dz,x-dx,tree.y+height,z-dz);
        const left=(index*512+2)/2048,right=((index+1)*512-2)/2048;
        tile.uv.push(left,0,right,0,right,1,left,1);
        for(let j=0;j<4;j++){
          const v=j<2?.61:1.06
          tile.c.push(tree.tint.r*v,tree.tint.g*v,tree.tint.b*v)
          // Use upward-facing crown normals instead of visibly different sides
          // of two intersecting billboards.
          tile.normals.push(0,1,0)
        }
        tile.i.push(n,n+1,n+2,n,n+2,n+3);
      }
    }
    material.vertexColors=true;
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal *= faceDirection;')
    }
    for(const tile of tiles.values()){
      const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(tile.p,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(tile.uv,2));geometry.setAttribute('color',new T.Float32BufferAttribute(tile.c,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(tile.normals,3));geometry.setIndex(tile.i);geometry.computeBoundingSphere();
      const mesh=new T.Mesh(geometry,material);mesh.receiveShadow=true;scene.add(mesh);
      if(tile.swap)lodMeshes.push({mesh,tx:tile.tx,tz:tile.tz,far:true});
    }
    farTrees.length=0;
  }
  function update(camera,moving,quality){
    // A hysteresis band keeps adjacent trees from popping at every small drag.
    const range=quality==='eco'?166:quality==='fine'?280:225;
    for(const item of lodMeshes){
      const dx=camera.position.x-(item.tx+.5)*180,dz=camera.position.z-(item.tz+.5)*180;
      const r=range+(item.wasNear?23:0);
      const near=dx*dx+dz*dz+camera.position.y**2<r*r;
      item.wasNear=near;
      item.mesh.visible=item.far?!near:near;
    }
  }
  function finish(){
    let cards=0,triangles=0;
    for(const [batchKey,batch] of batches){
      const geometry=batch.kind==='wood'?woodGeometry:leafGeometry;
      const mesh=new T.InstancedMesh(geometry,materials[batch.kind],batch.colors.length/3);
      mesh.instanceMatrix.array.set(batch.matrices);mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(batch.colors),3);
      mesh.castShadow=batch.detailed;mesh.receiveShadow=true;
      if(batch.kind!=='wood')mesh.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:materials[batch.kind].map,alphaTest:.42,side:T.DoubleSide});
      mesh.computeBoundingSphere();scene.add(mesh);
      const parts=batchKey.split(':');
      if(!batchKey.startsWith('hedge_'))lodMeshes.push({mesh,tx:Number(parts[2]),tz:Number(parts[3]),far:false});
      cards+=mesh.count;triangles+=mesh.count*(batch.kind==='wood'?10:2);
    }
    finishFar();
    batches.clear();window.vegetationStats={instances:cards,triangles};
  }
  return {tree,hedge,finish,update};
})();
function plantTree(x,z,h,type='elm',y=ground(x,z),detail=true){campusPlants.tree(x,z,h,type,y,detail)}
function plantHedge(x,y,z,r){campusPlants.hedge(x,y,z,r)}
function finishPlanting(){campusPlants.finish()}

function updatePlantLOD(camera,moving=false,quality='auto'){campusPlants.update(camera,moving,quality)}
