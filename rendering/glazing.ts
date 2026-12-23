namespace CampusRender {
  type SkyColors={
    horizon:THREE.IUniform<THREE.Color>,zenith:THREE.IUniform<THREE.Color>,
    sunDir:THREE.IUniform<THREE.Vector3>,sunColor:THREE.IUniform<THREE.Color>
  }

  // All windows are instanced unit planes, including on the chamfered lobby.
  // Transform the view ray once per vertex into each pane's own coordinate frame.
  const paneVertex=`
    mat4 frame=modelMatrix*instanceMatrix;
    vec3 eye=cameraPosition-frame[3].xyz;
    vec2 span=vec2(length(frame[0].xyz),length(frame[1].xyz));
    vec3 inward=vec3(-dot(eye,frame[0].xyz)/(span.x*span.x),
                     -dot(eye,frame[1].xyz)/(span.y*span.y),
                     dot(eye,normalize(frame[2].xyz)));
    float randomUnit=fract(dot(frame[3].xyz,vec3(.1937,.2791,.3207)));
    paneUV=vec3(uv,randomUnit);
    roomRay=vec3(inward.xy+position.xy,inward.z/(2.7+randomUnit*1.6));
  `

  const paneFragment=`
    vec3 view=normalize(vViewPosition);
    float oblique=1.-max(0.,dot(view,normal));
    vec3 reflected=inverseTransformDirection(reflect(-view,normal),viewMatrix);
    float distanceToEye=length(vViewPosition);
    float r=paneUV.z;
    vec2 st=paneUV.xy;
    // The small undulations of float glass slightly disturb the horizon.
    vec2 bend=(texture2D(glassNoise,st*.071+r).ba-.5)*.012;
    reflected.y+=bend.y+.006*(r-.5);
    vec2 skyUV=reflected.xz/(.2+max(.0,reflected.y));
    vec4 skyNoise=texture2D(glassNoise,skyUV*.047);
    float skyline=.039+.099*(skyNoise.a-.5)+.034*(skyNoise.b-.5);
    float above=smoothstep(skyline-.009,skyline+.009,reflected.y);
    vec3 tint=mix(glassRim,glassSky,1.-exp(-max(0.,reflected.y)*5.6));
    vec3 skyReturn=tint*(.78+.33*skyNoise.a)+glassDisk*.63*pow(max(dot(glassSun,reflected),.0),125.);
    vec3 glassReturn=mix(glassRim*vec3(.055,.092,.11)*(.38+.85*skyNoise.b),skyReturn,above);
    vec2 edge=min(st,1.-st);
    float border=.56+.44*smoothstep(.0,.083,min(edge.x,edge.y));
    vec3 interior=vec3(.019,.026,.031)*glassRim;
    vec3 lamp=ROOM_LIGHT;
    if(distanceToEye<208.){
      // The first hit on the unit room determines the visible wall, ceiling or
      // floor. There are no additional room meshes or scene renders.
      vec3 ray=roomRay;
      ray.xy+=vec2(.000001);
      vec2 t=(step(vec2(0.),ray.xy)-st)/(abs(ray.xy)+.00001)*sign(ray.xy);
      float back=1./max(ray.z,.001);
      float depth=min(min(t.x,t.y),back);
      vec3 hit=vec3(st+depth*ray.xy,depth*ray.z);
      float wallY=hit.y,wallX=hit.x;
      bool ceiling=t.y<t.x&&t.y<back&&ray.y>0.;
      bool floorHit=t.y<t.x&&t.y<back&&ray.y<0.;
      float level=.61+.36*wallY+.18*cos(wallX*5.6+r*6.);
      if(ceiling){
        vec2 panel=abs(fract(vec2(wallX*1.6,hit.z*2.3)+.25)-.5);
        level=.64+1.37*(1.-smoothstep(.055,.127,panel.x))*(1.-smoothstep(.24,.33,panel.y));
      }else if(floorHit)level=.33+.13*hit.z;
      else if(t.x<t.y&&t.x<back)level*=.63+.31*hit.z;
      else{
        float cut=smoothstep(.32,.335,wallY);
        level*=mix(.47,.92,cut);
        level*=1.-.37*(1.-smoothstep(.015,.035,abs(wallX-.72)))*step(wallY,.78);
      }
      // Recessed blinds have fixed mounting heights, independent of the viewer.
      vec2 shade=st+.021*ray.xy*back;
      float blind=smoothstep(.77+.25*r,.79+.25*r,shade.y);
      float pitch=shade.y*34.;
      float slats=.53+.24*cos(pitch*6.283)*(1.-smoothstep(.21,.49,fwidth(pitch)));
      level=mix(level,slats,blind);
      float nearWeight=1.-smoothstep(124.,208.,distanceToEye);
      float attenuation=mix(1.,level*(.8+.38*r),nearWeight);
      lamp*=attenuation;
      interior*=attenuation;
    }
    float shine=.16+.52*oblique*oblique;
    outgoingLight=(outgoingLight-totalEmissiveRadiance)*.52+
      mix(interior+lamp,glassReturn,shine)*border;
    #include <opaque_fragment>`

  export function glazing(material:THREE.MeshStandardMaterial,sky:SkyColors,noise:THREE.Texture,
                          facade:THREE.IUniform<number>,hall:boolean){
    const varying='varying vec3 paneUV,roomRay;\n'
    material.customProgramCacheKey=()=>hall?'hall-glass':'casement-glass'
    material.onBeforeCompile=shader=>{
      const u=shader.uniforms
      u.glassNoise={value:noise};u.glassRim=sky.horizon;u.glassSky=sky.zenith
      u.glassSun=sky.sunDir;u.glassDisk=sky.sunColor;u.hallLight=facade
      shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',
        paneVertex+'\n#include <project_vertex>')
      const light=hall?'hallLight*vec3(1.22,.62,.19)':
        'totalEmissiveRadiance*(.055+.945*smoothstep(.022,.19,sampledDiffuseColor.g))'
      shader.fragmentShader=varying+`
        uniform vec3 glassRim,glassSky,glassSun,glassDisk;
        uniform float hallLight;
        uniform sampler2D glassNoise;
      `+shader.fragmentShader.replace('#include <opaque_fragment>',paneFragment.replace('ROOM_LIGHT',light))
    }
  }
}
