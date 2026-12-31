"use strict";
var CampusRender;
(function (CampusRender) {
    CampusRender.facadeReflection = {
        map: { value: null },
        projection: { value: new THREE.Matrix4() },
        plane: { value: new THREE.Vector4(0, 0, 0, 0) }
    };
    const mirrorVertex = (hall) => `
    vec4 panePosition=frame*vec4(position,1.);
    float planeOffset=dot(mirrorPlane,panePosition);
    float matchPlane=step(.97,dot(normalize(frame[2].xyz),mirrorPlane.xyz))*
      (1.-smoothstep(${hall ? '3.2,4.4' : '.06,.34'},abs(planeOffset)));
    // Doors and sashes can be a few centimetres apart in depth. Shift
    // the ray by twice that offset to reuse the same virtual camera.
    vec4 mirrorPoint=panePosition;
    ${hall ? '' : 'mirrorPoint.xyz-=2.*planeOffset*mirrorPlane.xyz;'}
    vec4 screen=mirrorProjection*mirrorPoint;
    // Keep confidence separate. Multiplying both the numerator and the
    // divisor by it would make a slightly recessed window a full mirror.
    mirrorUV=vec4(screen.xy,screen.w,matchPlane);
  `;
    const mirrorFragment = `
    if(mirrorUV.z>.01&&mirrorUV.w>.001){
      vec2 uvMirror=mirrorUV.xy/mirrorUV.z+bend*.21;
      vec2 margin=min(uvMirror,1.-uvMirror);
      float weight=mirrorUV.w*smoothstep(.0,.035,min(margin.x,margin.y));
      // Light scatter along the gasket and in dried wash marks. Keep the
      // middle clear and use a softer mip for the weaker second return.
      float haze=max(rim.x,rim.y)*.56+.21*r;
      if(distanceToEye<26.){
        vec4 wash=texture2D(glassNoise,st*vec2(.39,.046)+r);
        float dust=smoothstep(.51,.86,wash.g*.71+wash.b*.29);
        haze+=dust*(.21+.52*(1.-smoothstep(.0,.29,st.y)))*
          (1.-smoothstep(14.,26.,distanceToEye))*(1.-glassRain);
      }
      vec3 surroundings=texture2D(facadeMap,uvMirror,.23+1.74*haze).rgb;
      // A weak, displaced return from the rear of the glazing unit.
      // Both surfaces sample the same capture. The separation falls off
      // with viewing distance and vanishes when viewed straight on.
      if(distanceToEye<24.){
        float closeWeight=1.-smoothstep(10.,24.,distanceToEye);
        vec2 offset=clamp(roomRay.xy/max(.15,roomRay.z),-.85,.85)*
          (.023/max(1.5,distanceToEye));
        vec3 backPane=texture2D(facadeMap,uvMirror+offset,1.1+haze).rgb;
        surroundings=mix(surroundings,backPane,.15*closeWeight);
      }
      glassReturn=mix(glassReturn,surroundings*vec3(.83,.94,1.),weight*.95);
      float faceReturn=.34+.085*r;
      shine=mix(shine,mix(faceReturn,.965,pow(oblique,4.)),weight);
    }
  `;
    // Integrate the seal, metal and lip separately across the projected pixel.
    // This also keeps the interior lights behind the frame at night.
    const casementFragment = `
    vec2 sash=vec2(st.x,1.-st.y)*vec2(128.,256.);
    vec2 pixel=max(fwidth(sash),vec2(.01));
    vec2 d=vec2(sash.x-64.,sash.y-(sash.y<142.?67.:217.5));
    vec2 halfPixel=pixel*.5;
    vec2 seal=clamp((min(d+halfPixel,2.68)-max(d-halfPixel,-2.68))/pixel,0.,1.);
    vec2 metal=clamp((min(d+halfPixel,1.73)-max(d-halfPixel,-1.73))/pixel,0.,1.);
    vec2 lip=clamp((min(d+halfPixel,-.94)-max(d-halfPixel,-1.66))/pixel,0.,1.);
    vec3 light=glassRim*.21+.087*glassDisk*max(.0,dot(inverseTransformDirection(normal,viewMatrix),glassSun));
    vec3 frame=light*vec3(.59,.66,.69)+.045*lamp;
    float coverage=1.-(1.-seal.x)*(1.-seal.y);
    outgoingLight=mix(outgoingLight,light*.081,coverage);
    outgoingLight+=frame*(1.-(1.-metal.x)*(1.-metal.y)+1.36*max(lip.x,lip.y))*border;
  `;
    // Rectangular and semicircular lights share a unit bounding box and UVs.
    // Transform the view ray once per vertex into each pane's own coordinate frame.
    const paneVertex = `
    mat4 frame=modelMatrix*instanceMatrix;
    vec3 eye=cameraPosition-frame[3].xyz;
    vec2 span=vec2(length(frame[0].xyz),length(frame[1].xyz));
    vec3 inward=vec3(-dot(eye,frame[0].xyz)/(span.x*span.x),
                     -dot(eye,frame[1].xyz)/(span.y*span.y),
                     dot(eye,normalize(frame[2].xyz)));
    float randomUnit=fract(dot(frame[3].xyz,vec3(.1937,.2791,.3207)));
    paneUV=vec3(uv,randomUnit);
    roomRay=vec3(inward.xy+position.xy,inward.z/(2.7+randomUnit*1.6));
  `;
    // The library doors and transoms share a single 42 m opening. Project
    // into that frame to keep the balcony continuous across adjacent panes.
    const entryVertex = `
    vec3 into=panePosition.xyz-cameraPosition;
    vec3 side=normalize(frame[0].xyz);
    paneUV=vec3(.5+dot(panePosition.xz-vec2(194.,-472.),side.xz)/42.,
      (panePosition.y-5.28)/9.44,.54);
    roomRay=vec3(dot(into,side)/42.,into.y/9.44,-dot(into,normalize(frame[2].xyz))/14.);
  `;
    const entryLighting = `
    vec2 slope=ray.xy*back;
    vec2 rear=st+.76*slope;
    vec2 bay=fract(rear*vec2(16.,2.));
    float panel=abs(bay.x-.5);
    float lightBox=1.-smoothstep(.32,.37,panel);
    if(ceiling){
      vec2 lampGrid=abs(fract(hit.xz*vec2(12.,5.))-.5);
      lighting=vec3(.29+2.5*(1.-smoothstep(.12,.16,max(lampGrid.x,lampGrid.y))));
    }
    if(hit.z>.76){
      lighting=mix(vec3(.13,.095,.067),vec3(.94,.97,1.02),lightBox*(.61+.31*bay.y));
      lighting*=1.-.81*(1.-smoothstep(.025,.032,abs(bay.y-.65)));
    }
    vec2 balcony=st+.44*slope;
    if(hit.z>.44){
      float across=abs(fract(balcony.x*8.)-.5);
      float col=1.-smoothstep(.043,.05,across);
      lighting=mix(lighting,vec3(.77,.66,.53)*(1.-9.*across),col);
      float y=balcony.y;
      if(y>.42&&y<.525)lighting=vec3(.155,.093,.059)+1.31*smoothstep(.504,.523,y);
      if(y>=.525&&y<.646){
        float slat=abs(fract(balcony.x*114.)-.5);
        lighting*=y>.634?.28:mix(.36,.86,smoothstep(.068,.136,slat));
      }
    }
    if(floorHit)lighting*=vec3(.82,.9,1.11);
    interior*=2.15;
  `;
    // Slice the view ray in window coordinates, far to near. The box hit
    // clips each layer at side walls, including at grazing viewing angles.
    const studyFunctions = `
    float furnishing(vec2 p,vec2 radii,vec2 pixel){
      vec2 side=1.-smoothstep(radii-pixel,radii+pixel,abs(p));
      return side.x*side.y;
    }
    vec3 readingRoom(vec3 wall,vec2 st,vec2 slope,float endZ,float seed){
      vec2 hit=st+endZ*slope;
      float chairX=.48+.16*(seed-.5);
      if(hit.y<.001){
        // Soft contact under the case and the chair, on the actual room floor.
        vec2 p=vec2(hit.x,endZ);
        vec2 leg=vec2(abs(p.x-.50)-.37,abs(p.y-.4425)-.1275);
        vec2 rail=vec2(abs(p.x-chairX)-.092,p.y-.207);
        float contact=min(length(leg),length(rail));
        float footprint=furnishing(p-vec2(.50,.39),vec2(.39,.23),vec2(.16));
        wall*=.93-.41*footprint-.38*exp(-27.*contact);
        wall*=1.-.71*smoothstep(.64,.9,p.y);
      }else if(hit.y<.78){
        wall*=.68+.32*smoothstep(0.,.39,hit.y);
      }
      vec2 shelf=st+.84*slope;
      vec2 px=max(.6*fwidth(shelf),vec2(.0005));
      vec2 local=shelf-vec2(.50,.384);
      // The timber frame surrounds five shelves. Spine colours, heights
      // and vacant spaces are stable per room and per shelf.
      if(endZ>.84){
        vec2 grid=vec2(local.x+.407,local.y+.29)*vec2(35.,8.62);
        vec2 cell=fract(grid);
        float code=fract(dot(floor(grid),vec2(.7531,.4433))+seed);
        float book=fract(code*31.7);
        float top=.53+.38*fract(code*13.3);
        float label=(1.-smoothstep(.016,.044,abs(cell.y-(.11+.29*code))))*step(.45,code);
        vec3 cover=mix(vec3(.13,.25,.33),vec3(.64,.18,.087),book);
        if(code<.31)cover=vec3(.68,.69,.58);
        cover*=.51+.44*cell.x;
        cover+=vec3(.38,.42,.39)*label;
        float filled=furnishing(cell-vec2(.5,top*.5),vec2(.44,.5*top),px*vec2(35.,8.62));
        vec3 stack=mix(vec3(.055,.035,.027),cover,filled*step(.085,book));
        stack=mix(stack,vec3(.25,.22,.17),smoothstep(.004,.026,px.x));
        float board=1.-smoothstep(.062,.105,cell.y);
        float stile=1.-smoothstep(.011,.017,abs(local.x));
        vec3 oak=vec3(.34,.17,.074);
        stack=mix(stack,oak*(1.2-.65*cell.y),max(board,stile));
        if(seed>.68&&local.x>.014){
          // A side noticeboard with two overlapping sheets.
          stack=vec3(.19,.30,.29);
          stack=mix(stack,vec3(.81,.84,.76),furnishing(local-vec2(.16,.084),vec2(.083,.081),px));
          stack=mix(stack,vec3(.58,.64,.57),furnishing(local-vec2(.288,-.02),vec2(.074,.085),px));
        }
        wall=mix(wall,oak*(.56+.67*shelf.y),furnishing(local+vec2(0.,.038),vec2(.428,.344),px));
        wall=mix(wall,stack*(.59+.65*shelf.y),furnishing(local,vec2(.407,.29),px));
      }
      // One horizontal desk plane connects the front apron to the back.
      float z=(.285-st.y)/(abs(slope.y)<.0001?.0001:slope.y);
      float x=st.x+slope.x*z;
      float lampX=seed<.5?.256:.744;
      vec2 desk=st+.315*slope;
      vec2 dp=max(.6*fwidth(desk),vec2(.0005));
      if(endZ>.57){
        vec2 rear=st+.57*slope;
        float leg=furnishing(vec2(abs(rear.x-.5)-.37,rear.y-.137),vec2(.016,.137),dp);
        wall=mix(wall,vec3(.092,.058,.042),leg);
      }
      if(z>.315&&z<min(.57,endZ)&&abs(x-.5)<.418){
        float pool=1./(1.+43.*dot(vec2(x-lampX,z-.45),vec2(x-lampX,z-.45)));
        wall=vec3(.52,.33,.21)*(.65+1.53*pool);
        vec2 page=mat2(.97,.24,-.24,.97)*vec2(x-.5,z-.41);
        float book=furnishing(page,vec2(.124,.07),dp);
        wall=mix(wall,vec3(.89,.85,.76)*(1.-.37*exp(-130.*abs(page.x))),book);
      }
      if(endZ>.315){
        vec2 leg=vec2(abs(desk.x-.5)-.37,desk.y-.126);
        wall=mix(wall,vec3(.095,.065,.05),furnishing(leg,vec2(.017,.126),dp));
        wall=mix(wall,vec3(.29,.15,.062),furnishing(desk-vec2(.5,.263),vec2(.418,.022),dp));
        wall=mix(wall,vec3(.72,.52,.28),furnishing(desk-vec2(.5,.281),vec2(.422,.005),dp));
      }
      // Brass standard, green reading shade and warm light below its rim.
      vec2 lamp=st+.45*slope-vec2(lampX,.285);
      if(endZ>.45&&lamp.y>=0.){
        float brass=max(furnishing(lamp-vec2(0.,.08),vec2(.006,.08),dp),
                        furnishing(lamp,vec2(.065,.012),dp));
        wall=mix(wall,vec3(.55,.35,.115),brass);
        vec2 d=lamp-vec2(0.,.16);
        float hood=length(d*vec2(1.,1.46));
        float shade=(1.-smoothstep(.083-dp.x,.083+dp.x,hood))*smoothstep(-dp.y,dp.y,d.y);
        wall=mix(wall,vec3(.036,.26,.21)*(1.+d.y*14.),shade);
        wall+=shade*vec3(.58,.73,.69)*exp(-85.*length(d-vec2(-.034,.031)));
        wall+=vec3(2.1,2.2,1.94)*furnishing(d,vec2(.084,.005),dp);
        wall+=vec3(.77,.61,.26)*exp(-19.*length(d-vec2(0.,-.018)));
      }
      vec2 chair=st+.207*slope-vec2(chairX,.29);
      if(endZ>.207){
        float rails=furnishing(vec2(abs(chair.x)-.092,chair.y+.129),vec2(.011,.165),dp);
        float rest=furnishing(chair+vec2(0.,chair.x*chair.x*.86),vec2(.127,.054),dp);
        float seat=furnishing(chair+vec2(0.,.128),vec2(.135,.015),dp);
        wall=mix(wall,vec3(.076,.048,.026),max(rails,seat));
        vec3 wood=vec3(.152,.075,.036)*(.95+4.*chair.y+.06*cos(318.*chair.y));
        wall=mix(wall,wood,rest);
      }
      return wall;
    }
  `;
    // Cloth sits behind the glass. Slide its silhouette in the same room
    // coordinates as the blind so that it cannot swim with the reflection.
    const residenceCurtains = `
    if(distanceToEye<116.){
      float weight=1.-smoothstep(65.,116.,distanceToEye);
      vec2 cloth=st+.052*roomRay.xy/max(.08,roomRay.z);
      vec2 openWidth=vec2(.056)+vec2(.43,.41)*pow(fract(vec2(r,room)*vec2(7.61,3.72)),vec2(2.));
      float edgeDist=min(cloth.x-openWidth.x,1.-cloth.x-openWidth.y);
      float wave=cloth.x*96.+sin(18.*cloth.x+room)+.55*cloth.y;
      float ripple=cos(wave);
      float aa=max(.003,fwidth(cloth.x));
      float hem=cloth.y-.018-.014*(ripple+1.);
      float fabric=(1.-smoothstep(-aa,aa,edgeDist+.009*sin(5.*cloth.y+r*6.)))*
        smoothstep(-aa,aa,hem)*weight;
      float fold=.71+(.28*ripple+.075*cos(2.*wave))*(1.-smoothstep(.65,3.,fwidth(wave)));
      vec3 blue=mix(vec3(.073,.174,.29),vec3(.25,.386,.51),room);
      interior=mix(interior,blue*fold*glassRim*.72,fabric);
      lamp*=mix(vec3(1.),vec3(.19,.31,.47)*fold,fabric);
    }
  `;
    // Residual drops cling to the outside of the pane. Keep the pattern
    // fixed in metres as the view moves and fade it before it aliases.
    const beads = `
    float beadLight=0.;
    if(glassRain>.01&&distanceToEye<10.){
      vec2 grid=glassLocal*vec2(29.,22.);
      float pixel=max(fwidth(grid.x),fwidth(grid.y));
      float resolved=(1.-smoothstep(.075,.235,pixel))*(1.-smoothstep(5.,10.,distanceToEye));
      if(resolved>0.){
        vec3 seed=fract((floor(grid).xyx+r*81.)*vec3(.1031,.103,.0973));
        seed+=dot(seed,seed.yzx+33.33);
        vec3 randomDrop=fract((seed.xxy+seed.yzz)*seed.zyx);
        vec2 p=fract(grid)-.5+(randomDrop.xy-.5)*.63;
        float radius=.044+.11*randomDrop.z*randomDrop.z;
        float lens=glassRain*resolved*smoothstep(.42,.65,randomDrop.z)*
          (1.-smoothstep(radius-.45*pixel,radius+.45*pixel,length(p)));
        vec2 slope=p/radius;
        bend+=lens*slope*.087;
        beadLight=lens*(.13-.45*slope.y);
      }
    }
  `;
    const paneFragment = `
    vec3 view=normalize(vViewPosition);
    float oblique=1.-clamp(dot(view,normal),0.,1.);
    vec3 reflected=inverseTransformDirection(reflect(-view,normal),viewMatrix);
    float distanceToEye=length(vViewPosition);
    float r=paneUV.z;
    vec2 st=paneUV.xy;
    // The small undulations of float glass slightly disturb the horizon.
    vec2 bend=(texture2D(glassNoise,st*.071+r).ba-.5)*.008;
    // Slight bowing between the spacers. The normal changes fastest
    // next to the perimeter, where the panes are bonded to the frame.
    vec2 edge=min(st,1.-st);
    vec2 rim=1.-smoothstep(vec2(.0),vec2(.072),edge);
    bend+=(st-.5)*(.006+.018*rim)*(1.-smoothstep(15.,50.,distanceToEye));
    if(glassRain>.01 && distanceToEye<38.){
      vec4 streaks=texture2D(glassNoise,st*vec2(.68,.054)+r);
      float runs=smoothstep(.65,.85,streaks.g)*smoothstep(.16,.44,streaks.b);
      bend+=glassRain*runs*(streaks.rg-.5)*.052*(1.-smoothstep(15.,38.,distanceToEye));
    }
    // BEADS
    reflected.y+=bend.y+.006*(r-.5);
    vec2 skyUV=reflected.xz/(.2+max(.0,reflected.y));
    vec4 skyNoise=texture2D(glassNoise,skyUV*.047);
    vec4 trees=texture2D(glassNoise,reflected.xz*.18+reflected.y*.04);
    float skyline=.036+.16*(trees.a-.5)+.053*(trees.b-.5)+.015*(trees.g-.5);
    float above=smoothstep(skyline-.009,skyline+.009,reflected.y);
    vec3 tint=mix(glassRim,glassSky,1.-exp(-max(0.,reflected.y)*5.6));
    vec3 skyReturn=tint*(.78+.33*skyNoise.a)+glassDisk*.63*pow(max(dot(glassSun,reflected),.0),125.);
    vec3 land=glassRim*vec3(.062,.106,.091)*(.45+.83*trees.b+.32*trees.g);
    float cloud=smoothstep(.45,.78,dot(skyNoise.abg,vec3(.5,.33,.17)));
    vec3 glassReturn=mix(land,mix(skyReturn,glassRim,.49*cloud),above);
    float border=.56+.44*smoothstep(.0,.083,min(edge.x,edge.y));
    vec3 interior=vec3(.011,.016,.022)*glassRim;
    // The fixture colour and blinds stay attached to their room in every camera.
    vec3 lamp=ROOM_LIGHT;
    float room=fract(r*17.37);
    lamp*=mix(vec3(1.,.85,.68),vec3(.93,1.14,1.46),room)*(.72+.44*r);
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
      float level=.52+.49*wallY+.16*cos(wallX*5.6+r*6.);
      float corner=min(hit.z,1.-hit.z);
      if(ceiling){
        vec2 panel=abs(fract(vec2(wallX*1.6,hit.z*2.3)+.25)-.5);
        level=.64+1.37*(1.-smoothstep(.055,.127,panel.x))*(1.-smoothstep(.24,.33,panel.y));
      }else if(floorHit)level=.33+.13*hit.z;
      else if(t.x<t.y&&t.x<back)level*=.51+.36*smoothstep(.0,.23,corner);
      else level*=.58+.55*smoothstep(.14,.94,wallY);
      vec3 lighting=vec3(level);
      // STUDY
      // Recessed blinds have fixed mounting heights, independent of the viewer.
      vec2 shade=st+.021*ray.xy*back;
      float drop=.95-.39*smoothstep(.52,1.,room);
      float blind=smoothstep(drop,drop+.013,shade.y);
      float pitch=shade.y*34.;
      float slats=.53+.24*cos(pitch*6.283)*(1.-smoothstep(.21,.49,fwidth(pitch)));
      lighting=mix(lighting,vec3(slats),blind);
      float curtain=1.-smoothstep(.11,.135,min(shade.x,1.-shade.x));
      lighting*=1.-curtain*(.24+.34*room);
      float nearWeight=1.-smoothstep(124.,208.,distanceToEye);
      vec3 attenuation=mix(vec3(1.),lighting*(.8+.38*r),nearWeight);
      lamp*=attenuation;
      interior*=attenuation;
    }
    // CURTAINS
    float shine=.18+.09*r+.72*pow(oblique,2.35);
    // FACADE_REFLECTION
    // BEAD_LIGHT
    outgoingLight=(outgoingLight-totalEmissiveRadiance)*.38+
      mix(interior+lamp,glassReturn,shine)*border;
    // CASEMENT
    #include <opaque_fragment>`;
    function glazing(material, sky, noise, facade, rain, style) {
        const hall = style === true, entry = style === 'entry', study = !style || style === 'framed';
        const varying = 'varying vec3 paneUV,roomRay; varying vec4 mirrorUV;\n' +
            (study ? 'varying vec2 glassLocal;\n' : '');
        material.customProgramCacheKey = () => hall ? 'hall-glass' : (style || 'casement') + '-glass';
        material.onBeforeCompile = shader => {
            const u = shader.uniforms;
            u.glassNoise = { value: noise };
            u.glassRim = sky.horizon;
            u.glassSky = sky.zenith;
            u.glassSun = sky.sunDir;
            u.glassDisk = sky.sunColor;
            u.hallLight = facade;
            u.glassRain = rain;
            u.facadeMap = CampusRender.facadeReflection.map;
            u.mirrorProjection = CampusRender.facadeReflection.projection;
            u.mirrorPlane = CampusRender.facadeReflection.plane;
            shader.vertexShader = varying + 'uniform mat4 mirrorProjection; uniform vec4 mirrorPlane;\n' +
                shader.vertexShader.replace('#include <project_vertex>', paneVertex + mirrorVertex(hall) +
                    (study ? 'glassLocal=uv*span;' : entry ? entryVertex : '') + '\n#include <project_vertex>');
            const light = style === 'gate' ? 'hallLight*vec3(.52,.34,.17)' : entry ? 'hallLight*vec3(.55,.34,.16)' : hall ? 'hallLight*vec3(1.22,.62,.19)' :
                'totalEmissiveRadiance*(.055+.945*smoothstep(.022,.19,sampledDiffuseColor.g))';
            shader.fragmentShader = varying + `
        uniform vec3 glassRim,glassSky,glassSun,glassDisk;
        uniform float hallLight,glassRain;
        uniform sampler2D glassNoise,facadeMap;
      ` + (study ? studyFunctions : '') + shader.fragmentShader.replace('#include <opaque_fragment>', paneFragment.replace('ROOM_LIGHT', light)
                .replace('// BEADS', study ? beads : '')
                .replace('// BEAD_LIGHT', study ? 'glassReturn+=beadLight*glassRim;' : '')
                .replace('// STUDY', entry ? entryLighting : !study ? '' : `
          if(distanceToEye<62.){
            float weight=1.-smoothstep(24.,62.,distanceToEye);
            vec3 study=readingRoom(lighting,st,ray.xy*back,hit.z,room);
            lighting=mix(lighting,study*.76,weight);
            interior*=1.+1.6*weight;
            lamp=mix(lamp,totalEmissiveRadiance*vec3(.84,.96,1.22),weight*.68);
          }`)
                .replace('// CURTAINS', style === 'residence' ? residenceCurtains : '')
                .replace('// FACADE_REFLECTION', mirrorFragment)
                .replace('// CASEMENT', style ? '' : casementFragment));
        };
    }
    CampusRender.glazing = glazing;
})(CampusRender || (CampusRender = {}));
