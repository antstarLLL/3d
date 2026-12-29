// Stone and brick share a quality budget but decode independently. Each set
// stays procedural until its own maps have all arrived.
const graniteFinish={color:{value:null},fields:{value:null},ready:{value:false}}
const barkFinish={color:{value:null},fields:{value:null},ready:{value:false}}
const grassFinish={color:{value:null},fields:{value:null},ready:{value:false}}
const asphaltFinish={color:{value:null},fields:{value:null},ready:{value:false}}
const concreteFinish={color:{value:null},fields:{value:null},ready:{value:false}}
const brickFinish={
  color:{value:null},normal:{value:null},fields:{value:null},ready:{value:false},
  size:0,revision:0,loading:false,
  bind(shader){
    Object.assign(shader.uniforms,{
      wallNoise:{value:wallNoise},wallRain:rainFilm,wallFine:fineDetail,
      brickColor:this.color,brickNormal:this.normal,brickFields:this.fields,brickReady:this.ready
    })
  },
  async decode(source,width){
    const image=new Image()
    image.src=source
    await image.decode()
    if(image.width===width)return image
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=width
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,0,0,width,width)
    return canvas
  },
  async setQuality(mode){
    const caps=renderer.capabilities
    const enable=mode!=='eco'&&!resources.constrained&&caps.isWebGL2&&caps.maxTextureSize>=2048
    const size=enable?(mode==='fine'&&caps.maxTextureSize>=4096?4096:2048):0
    if(this.size===size)return
    this.size=size
    const revision=++this.revision
    this.loading=!!size
    await Promise.all([
      this.loadSet(revision,this,[this.color,this.normal,this.fields],redBrickSources,size,'砖墙'),
      this.loadSet(revision,graniteFinish,[graniteFinish.color,graniteFinish.fields],graniteSources,size/2,'石材'),
      this.loadSet(revision,barkFinish,[barkFinish.color,barkFinish.fields],barkSources,min(1024,size/2),'树皮'),
      this.loadSet(revision,grassFinish,[grassFinish.color,grassFinish.fields],grassSources,min(1024,size/2),'草地'),
      this.loadSet(revision,asphaltFinish,[asphaltFinish.color,asphaltFinish.fields],asphaltSources,min(1024,size/2),'路面'),
      this.loadSet(revision,concreteFinish,[concreteFinish.color,concreteFinish.fields],concreteSources,min(1024,size/2),'混凝土')
    ])
    if(revision===this.revision)this.loading=false
  },
  async loadSet(revision,set,maps,sources,width,label){
    set.ready.value=false
    for(const u of maps){
      u.value?.dispose()
      u.value=null
    }
    if(!width)return
    try{
      const images=await Promise.all(sources.map((src,i)=>this.decode(src,i?min(width,this.size/2):width)))
      if(revision!==this.revision)return
      images.forEach((img,i)=>{
        const texture=new T.Texture(img)
        if(!i)texture.colorSpace=T.SRGBColorSpace
        texture.wrapS=texture.wrapT=T.RepeatWrapping
        texture.anisotropy=i===2?2:wallNoise.anisotropy
        texture.needsUpdate=true
        maps[i].value=texture
      })
      set.ready.value=true
      redraw()
    }catch(error){
      if(revision===this.revision)console.warn(label+'贴图加载失败，保留程序化材质。',error)
    }
  }
}

const brickSampling=`
  uniform float wallRain;
  #if __VERSION__ >= 300
  uniform bool brickReady,wallFine;
  uniform sampler2D brickColor,brickNormal,brickFields;
  // Find the first crossing of the view ray and the scanned height field.
  // Gradients must come from the wall plane, before the divergent loop.
  vec2 brickHit(vec2 st,vec2 dx,vec2 dy,vec2 ray,float grazing){
    float layers=mix(9.,18.,grazing);
    vec2 start=st+.3*ray;
    float previous=1.;
    for(int i=0;i<=18;i++){
      float depth=float(i)/layers;
      float h=textureGrad(brickFields,start-ray*depth,dx,dy).g;
      float gap=clamp((.466-h)*2.5,0.,1.)-depth;
      if(gap<=0.){
        float hit=depth+gap/(max(.00001,previous-gap)*layers);
        return start-ray*max(0.,hit);
      }
      previous=gap;
    }
    return start-ray;
  }
  vec3 scannedBrick(inout vec3 base,vec2 uv,vec2 size,vec3 axis,vec3 eye,vec2 px){
    // Six bricks per row, twenty courses per tile. Keep the original face
    // tint of each campus building and avoid a second grid over the scan.
    vec2 period=size*vec2(6.,20.);
    vec2 st=uv/period,dx=dFdx(st),dy=dFdy(st);
    float footprint=max(px.x,px.y);
    float incidence=abs(dot(eye,axis));
    float weight=(1.-smoothstep(.004,.017,footprint))*smoothstep(.09,.28,incidence);
    if(wallFine && weight>.001 && incidence<.9998){
      vec2 ray=vec2(dot(eye.xz,vec2(axis.z,-axis.x)),eye.y)/max(.21,incidence);
      st=brickHit(st,dx,dy,ray*(.032*weight)/period,1.-incidence);
    }
    vec3 color=textureGrad(brickColor,st,dx,dy).rgb;
    vec3 n=textureGrad(brickNormal,st,dx,dy).xyz*2.-1.;
    vec3 fields=textureGrad(brickFields,st,dx,dy).rgb;
    float joint=1.-smoothstep(.20,.44,1.-color.g/max(.01,color.r));
    float cavity=1.-smoothstep(.18,.37,fields.g);
    vec3 clay=base*mix(vec3(1.),color/vec3(.30,.141,.081),.60);
    clay=mix(clay,vec3(.255,.222,.187)*(.55+3.1*color.g),joint*.55);
    clay*=clamp(.14+.93*fields.r,.24,1.06)*(1.-.21*cavity);
    float resolved=1.-smoothstep(.038,.12,footprint);
    base=mix(base,clay,resolved);
    vec2 slope=(n.xy-vec2(.008,.009))/max(.55,n.z);
    return vec3(slope*.74*resolved,clamp(1.+(fields.b-.923)*3.,.76,1.13));
  }
  #endif
`
