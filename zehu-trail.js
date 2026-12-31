// The upper pond is the one beside the grove. The split and water drop
// are scenic estimates. Form the banks before roads and ground are sampled.
const zehuTrail=(()=>{
  const rise=1.48,upper=zehuLower+rise
  const poemView=[],readingPath=[]
  const stops={
    grove:[493.91,358.51,.42,.09],
    cascade:[464.35,359.24,.589,.12],
    steles:[327.8,435.4,1.21,.048],
    garden:[...wancui.spot.foot,wancui.spot.look]
  }
  function grade(){
    const ring=campusSites['泽湖1']
    const {l,r,s,n}=bounds(ring),pad=28
    for(let j=floor((s-pad)/terrainStep);j*terrainStep<n+pad;j++){
      for(let i=floor((l-pad)/terrainStep);i*terrainStep<r+pad;i++){
        const x=i*terrainStep,z=j*terrainStep
        let distance=Infinity
        if(containsPoint(x,z,ring))distance=0
        else for(let k=0;k<ring.length;k++){
          const [a,b]=ring[k],[u,v]=ring[(k+1)%ring.length],dx=u-a,dz=v-b
          const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1))
          distance=min(distance,hypot(x-a-t*dx,z-b-t*dz))
        }
        const key=(j+terrainSize/2)*(terrainSize+1)+i+terrainSize/2
        heights[key]+=rise*(1-smooth(6,26,distance))
      }
    }
  }
  // Keep the channel and both ends of the viewing deck clear of wild trees.
  function reserved(x,z){
    return x>454&&x<467&&z>336&&z<364||x>485&&x<503&&z>339&&z<362
  }
  function blocked(x,z){
    if(x>456.06&&x<463.62&&z>337.88&&z<363.3)return true
    return abs(abs(x-493.5)-1.68)<.27&&z>350.21&&z<355.66
  }
  const deckY=upper+.17
  function floorAt(x,z,y){
    if(x<488||x>499||z<343||z>356)return y
    if(z<350.4)return deckY
    return abs(x-493.5)<1.71?max(y,mix(deckY,ground(493.5,356)+.06,(z-350.4)/5.6)):y
  }
  function platform(){
    const pine=0x6c4834,oak=0x996441,rail=0x513c2e
    frame(493.5,343,0,()=>{
      for(let i=0;i<38;i++)box(i%3?oak:0xae7c53,0,deckY-.087,(i+.5)*7.4/38,11,.174,.186)
      for(let i=-2;i<=2;i++)box(rail,i*2.47,deckY-.29,3.7,.22,.34,7.4)
      // Ramp along the slope. Its boards share the interpolated walking line.
      const drop=deckY-ground(493.5,356)-.06
      for(let i=0;i<28;i++){
        const f=(i+.5)/28
        part('box',i%2?oak:0xa66e49,0,deckY-drop*f-.07,7.4+5.6*f,3.42,.14,.194,0,matte,Math.atan2(drop,5.6))
      }
      for(const side of sides){
        const x=side*1.667
        for(const t of [0,.5,1]){
          const y=deckY-t*drop
          box(pine,x,y+.235,7.39+t*5.52,.125,1.47,.125)
        }
        for(const h of [.081,.914])beam(pine,[x,deckY+h,7.39],[x,deckY-drop+h,12.91],.102)
      }
      function balustrade(x,z,a,length,count){
        frame(x,z,a,()=>{
          mark(0,0,length,.12)
          for(let i=0;i<=count;i++){
            const u=length*(i/count-.5)
            box(rail,u,deckY-.59,0,.18,3.36,.18)
            box(pine,u,deckY+1.12,0,.23,.074,.23)
          }
          for(const y of [.14,.86,1.044])box(pine,0,deckY+y,0,length,.079,.117)
          for(let i=0;i<count;i++){
            for(const d of sides){
              const u=length*((i+.5)/count-.5),w=length/count*.45
              beam(rail,[u-d*w,deckY+.16,0],[u+d*w,deckY+.84,0],.057)
            }
          }
        })
      }
      balustrade(0,.13,0,10.64,6)
      for(const d of sides){
        balustrade(5.32*d,3.7,PI/2,7.14,4)
        balustrade(3.61*d,7.27,0,3.42,2)
        for(let i=0;i<5;i++)box(pine,d*(4.58+(i-2)*.117),deckY+.49,4.03,.12,.074,2.62)
        for(const z of [2.99,5.08])box(rail,d*4.58,deckY+.245,z,.55,.5,.14)
        mark(4.58*d,4,.62,2.64)
      }
    })
  }
  function grove(){
    platform()
    const shale=0x777973
    const bases=[[489.1,353.2],[490.64,353.03],[488.3,354.2]]
    for(const [i,[x,z]] of bases.entries()){
      const size=i===0?1:.42
      frame(x,z,.65,()=>{
        const h=soilHeight(x,z)
        part('lakeRock',shale,0,h+.69*size,0,1.51*size,1.66*size,1.23*size,0,stoneFinish,.055,-.14)
        if(!i){
          box(0x8a8a82,0,h+1.069,1.08,1.07,1.8,.22,0,stoneFinish)
          for(let j=0;j<3;j++)sign('   '+ '院士林'[j]+'   ',0,h+1.654-j*.57,1.22,4.22,.681,'#992e20','serif',768)
          mark(0,0,2.43,1.98)
        }
      })
    }
    // Blue tree tags follow the university photographs, without assigning
    // an individual's name to a planting whose precise identity is unknown.
    const tag=new T.MeshLambertMaterial({map:texture(384,216,(g,w,h)=>{
      g.fillStyle='#24478b';g.fillRect(0,0,w,h)
      g.fillStyle='#ebe8d5';g.textAlign='center'
      g.font='bold 44px serif';g.fillText('院 士 林',w/2,76)
      g.fillRect(32,92,w-64,2);g.font='34px serif';g.fillText('枫 香 树',w/2,146)
      g.font='italic 22px serif';g.fillText('Liquidambar formosana',w/2,185)
    })})
    forms.groveBadge=new T.CircleGeometry(.5,36)
    function sweetgum(x,z,height){
      if(roadFloor(x,z)>-Infinity||nearWater(x,z)||inBlock(x,z,1.15))return
      const y=soilHeight(x,z)
      tree(x,z,height,'sweetgum',y)
      frame(x,z,Math.atan2(493-x,358-z),()=>{
        part('groveBadge',0xffffff,0,y+1.618,.264,.517,.319,1,0,tag)
        for(const d of sides)beam(0x524c3a,[d*.105,y+1.95,0],[0,y+1.75,.256],.014)
      })
    }
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){
      const x=488.3+i*5.4+sin(7*i+j),z=354.3+j*5.8+cos(i-j*5.61)
      if(!reserved(x,z))sweetgum(x,z,7.8+1.46*sin(2*j+i*3))
    }
    for(const [x,z,h] of [[487.34,351.56,8.13],[487.31,356.1,7.84],[496.43,355.29,7.58],[500.82,349.45,9.13],[499.17,359.21,8.52]]){
      sweetgum(x,z,h)
    }
    for(const d of sides)for(let j=0;j<8;j++){
      const x=493.5+d*(2.23+.15*sin(j*3)),v=350.85+j*.67
      hedge(x,soilHeight(x,v),v,.65+.2*cos(2.5*j))
    }
  }
  // Break up the rock silhouette, keeping vertices along shared edges
  // coincident. Flat faces catch low sunlight.
  function boulders(){
    const rock=forms.lakeRock=new T.IcosahedronGeometry(1,1)
    const p=rock.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const k=1+.115*sin(x*5+y*8+z*11)+.088*cos(z*3-x*6)
      p.setXYZ(i,k*x+.11*y,k*min(y,.86),k*z)
    }
    rock.computeVertexNormals()
  }
  function cascade(){
    // Water emerges from a culvert under the existing upper shore path.
    // The four lips and foamy landings form a single static draw. UVs
    // measure downstream travel, including the short free-falling sheets.
    const xyz=[],uv=[],faces=[],start=337.82,end=362.86,cx=459.8
    const course=t=>cx+.69*sin(t*.43)
    const reach=(end-start)/4,drop=rise/4
    let row=0
    function section(z,y,foam,fall){
      const w=2.23+.204*cos(z*1.14)+.129*sin(z*2.7),x=course(z)
      for(let i=0;i<=20;i++){
        const a=i*.1-1
        xyz.push(x+w*a,y+.012*cos(a*13+z)*fall,z+.077*sin(a*9+row*.08))
        uv.push(a,z,foam,fall)
        const k=row*21+i
        if(row&&i)faces.push(k-22,k-1,k,k-22,k,k-21)
      }
      row++
    }
    for(let i=0;i<4;i++){
      const y=upper-i*drop,z=start+i*reach
      for(let j=0;j<14;j++)section(z+(reach-.36)*j/13,y,.52*exp(-j*.69),0)
      for(let j=1;j<=6;j++){
        const t=j/6
        section(z+reach-.36+.35*t,y-drop*t*t,t**4,sin(t*PI*.84))
      }
      for(const side of sides)for(let j=0;j<8;j++){
        const a=i*8+j+side*17,v=z+(j+.48)*reach/8
        const x=course(v)+side*(2.62+.2*sin(a*5)+.12*cos(a))
        const h=.29+.17*cos(a*8),r=.851+.25*sin(a*2.61)
        const tint=[0x676355,0x807869,0x5d5f52,0x746e60,0x656654][abs(a)%5]
        part('lakeRock',tint,x,y-.34,v,r,h+.423,.83,a*2.14,stoneFinish,.21,.16*sin(a))
        part('lakeRock',0x676758,x-side*.47,y-.063,v+.29,.48,.196,.412,a*1.5,stoneFinish)
        if(j%3!==1){
          const u=x+side*(.56+.061*j),b=soilHeight(u,v)
          hedge(u,b,v,.88+.355*cos(a))
          for(let k=0;k<7;k++){
            const t=k*2.4+a,height=.53+.21*sin(t)
            part('spire',k%2?0x617c48:0x8c9954,u+.24*cos(t),b+.46*height,v+.31*sin(t),.071,height,.051,t,matte,.53)
          }
        }
      }
    }
    section(end+1.64,zehuLower+.018,0,0)
    for(const d of sides){
      box(0x8d897a,cx+2.96*d,upper-.31,start+.26,.735,1.57,1.79,0,stoneFinish)
    }
    box(0x766c5e,cx,upper+.423,start,6.47,.35,.86,0,stoneFinish)
    box(0x27292a,cx,upper+.108,start-.17,5.55,.29,.19)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('river',new T.Float32BufferAttribute(uv,4));g.setIndex(faces)
    const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{
      flowClock:waterClock,weatherLight:skyUniform.horizon,noiseMap:{value:fineNoise},sunColor:skyUniform.sunColor
    },vertexShader:`
      attribute vec4 river; varying vec4 flow;
      void main(){flow=river;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,fragmentShader:`
      varying vec4 flow;uniform sampler2D noiseMap;uniform float flowClock;
      uniform vec3 weatherLight,sunColor;
      void main(){
        vec2 p=flow.xy;
        float streak=texture2D(noiseMap,p*vec2(.68,.107)-vec2(0.,flowClock*.146)).b;
        float chop=texture2D(noiseMap,p*vec2(.54,.29)+vec2(.011,-.19)*flowClock).g;
        float rim=smoothstep(.79,1.,abs(p.x));
        float froth=(.68*flow.z+.18*rim+.73*flow.w)*smoothstep(.31,.96,chop+.52*streak);
        float sheen=smoothstep(.63,.93,streak*.44+chop*.72);
        vec3 color=mix(vec3(.027,.068,.058),vec3(.108,.205,.164),chop);
        color=mix(color,vec3(.86,.95,.97),clamp(froth+sheen*.125,0.,1.));
        float fade=1.-smoothstep(362.85,364.38,p.y+.53*abs(p.x)+.42*(chop-.5));
        gl_FragColor=vec4(color*(.065+.74*weatherLight+.21*sunColor),fade);
        #include <colorspace_fragment>
      }`})
    const sheet=new T.Mesh(g,m);scene.add(sheet)
  }
  function build(){
    boulders();grove();cascade()
    for(const [x,z] of [[468,342],[470,348],[470.4,356.2],[475,360],[454.1,354.4],[448,361],[442,378]]){
      tree(x,z,6.93+.65*cos(z),'willow')
    }
    // Tree cover along both sides of the curving lakeside reading path.
    for(const [i,[x,z]] of readingPath.entries()){
      for(const d of sides){
        const u=x+d*(d<0?6.4:5.2)+.72*cos(i*4),v=z-3.92*d+sin(i*3.57)
        if(!inBlock(u,v,1.45)&&!nearWater(u,v)){
          if(d<0||i%2===0)tree(u,v,9.64+1.48*sin(i*2.44),i%4?'elm':'pine',ground(u,v))
          for(let k=0;k<4;k++){
            const a=u+1.06*cos(k*2.4),b=v+1.23*sin(k*2.4)
            if(roadFloor(a,b)===-Infinity&&!nearWater(a,b))hedge(a,soilHeight(a,b),b,.69+.23*cos(i+k))
          }
        }
      }
    }
  }
  // One atlas for the walk. Only the two published lines are transcribed.
  // Printed names, position and lettering are interpretive throughout.
  function tabletAtlas(count){
    const titles=['东陆碑廊','会泽百家','至公天下','东陆大学','云南大学','梅贻琦','熊庆来','冯友兰','钱穆','东陆碑廊']
    const size=resources.constrained?256:512,cols=4,rows=Math.ceil(count/cols)
    const map=texture(size*cols,size*rows,(g,w,h)=>{
      g.fillStyle='#343a38';g.fillRect(0,0,w,h)
      const pixels=g.getImageData(0,0,w,h),data=pixels.data
      let grain=91357
      for(let k=0;k<data.length;k+=4){
        grain=(Math.imul(grain,1664525)+1013904223)>>>0
        const v=(grain>>>28)-8+(grain%53===0?23:0)
        data[k]+=v;data[k+1]+=v;data[k+2]+=v
      }
      g.putImageData(pixels,0,0)
      for(let i=0;i<count;i++){
        g.save();g.translate(i%cols*size,floor(i/cols)*size);g.scale(size/512,size/512)
        const title=titles[i%titles.length],poem=i===count-1
        g.strokeStyle='#a3a18e';g.lineWidth=3;g.strokeRect(14,14,484,484)
        g.lineWidth=1;g.strokeRect(22,22,468,468)
        // Engraved mountain contours, cut in increasingly fine lines.
        for(let j=0;!poem&&j<17;j++){
          g.strokeStyle=j%3?'#929080':'#b1afa0'
          g.beginPath()
          for(let x=26;x<488;x+=3){
            const y=428+j*2.2-(42-j*2)*(1+sin(x*.031+i+.022*j)*.64+.25*sin(x*.085+i)+.08*sin(x*.35))
            g.lineTo(x,y)
          }
          g.stroke()
        }
        g.textAlign='center';g.textBaseline='middle'
        function column(text,x,y,step,height){
          g.font='600 '+height+'px "STKaiti","KaiTi","Noto Serif CJK SC",serif'
          for(let k=0;k<text.length;k++){
            const v=y+k*step
            g.fillStyle='#131817';g.fillText(text[k],x-1.8,v-2.2)
            g.fillStyle='#ddd9c9';g.fillText(text[k],x,v)
          }
        }
        if(poem){
          column('滇越道中和寅恪',417,75,41,32)
          column('新梦迷离思旧梦',313,78,59,53)
          column('故乡沦落况他乡',226,78,59,53)
          column('刘文典',126,235,43,35)
          column('节选',126,384,31,24)
        }else if(title.length===4){
          column(title.slice(0,2),336,135,153,117)
          column(title.slice(2),184,135,153,117)
        }else{
          column(title,256,title.length===3?103:135,title.length===3?106:153,105)
        }
        g.fillStyle='#a04d3d';g.fillRect(46,242,42,77)
        g.font='bold 29px serif';g.fillStyle='#e3cdad'
        g.fillText('示',67,264);g.fillText('意',67,298)
        g.restore()
      }
    })
    const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide})
    const p=[],uv=[]
    return {
      panel(i){
        const u=i%cols,v=rows-1-floor(i/cols)
        for(const [a,b] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]){
          const [x,z]=world(.274,(.5-a)*2.01)
          p.push(x,ground(ox,oz)+.583+1.733*b,z)
          uv.push((u+a)/cols,(v+b)/rows)
        }
      },
      finish(){
        const g=new T.BufferGeometry()
        g.setAttribute('position',new T.Float32BufferAttribute(p,3))
        g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
        g.computeVertexNormals()
        const m=new T.Mesh(g,mat);m.receiveShadow=true;scene.add(m)
      }
    }
  }

  return {grade,build,tabletAtlas,reserved,blocked,floorAt,upper,rise,stops,poemView,readingPath}
})()
