"use strict";
var CampusRender;
(function (CampusRender) {
    const vertex = `
    varying vec2 vUv;
    void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
  `;
    // Extract highlights at quarter resolution. Reuse the two small buffers
    // for separable blur so the main material never has to scan a wide radius.
    const softLight = `
    varying vec2 vUv;
    uniform sampler2D source;
    uniform vec2 stepUV;
    uniform float threshold;
    vec3 pick(vec2 at){
      vec3 c=texture2D(source,at).rgb;
      float peak=max(max(c.r,c.g),c.b);
      return c*smoothstep(threshold*.72,threshold*1.56,peak)*min(1.,3.6/(peak+.001));
    }
    void main(){
      vec3 c;
      if(threshold>0.){
        c=(pick(vUv+stepUV)+pick(vUv-stepUV)+pick(vUv+stepUV*vec2(-1.,1.))+pick(vUv+stepUV*vec2(1.,-1.)))*.25;
      }else{
        c=texture2D(source,vUv).rgb*.227027;
        vec2 a=stepUV*1.384615,b=stepUV*3.230769;
        c+=(texture2D(source,vUv+a).rgb+texture2D(source,vUv-a).rgb)*.316216;
        c+=(texture2D(source,vUv+b).rgb+texture2D(source,vUv-b).rgb)*.070270;
      }
      gl_FragColor=vec4(c,1.);
    }`;
    // Meter the centre of the view in log luminance. One pixel on the GPU
    // keeps the result independent of camera history, including photo exports.
    const metering = `
    uniform sampler2D source;
    uniform float night;
    void main(){
      float total=0.,weight=0.;
      for(int j=0;j<12;j++)for(int i=0;i<16;i++){
        vec2 id=vec2(float(i),float(j));
        vec2 p=(id+.24+.52*fract(id.yx*vec2(.586,.732)))/vec2(16.,12.);
        vec3 c=texture2D(source,p).rgb;
        float l=clamp(dot(c,vec3(.2126,.7152,.0722)),.012,1.45);
        float w=1.-1.57*dot(p-.5,p-.5);
        total+=log2(l)*w;weight+=w;
      }
      float ev=mix(-2.13,-4.89,night)-total/weight;
      gl_FragColor=vec4(exp2(clamp(.24*ev,-.25,.48)),0.,0.,1.);
    }`;
    const fragment = `
    varying vec2 vUv;
    uniform sampler2D frameColor,softMap,meter;
    uniform highp sampler2D frameDepth;
    uniform vec3 sunEye,scatter;
    uniform vec2 clipRange,pixel,viewScale;
    uniform float shadeStrength,bloom,night,focus;
    uniform int taps;
    float luminance(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
    float eyeDepth(vec2 p){
      float z=texture2D(frameDepth,p).r;
      return clipRange.x/(1.-z*(1.-clipRange.x/clipRange.y));
    }
    vec3 pos(vec2 p,float d){return vec3((p*2.-1.)*viewScale*d,-d);}
    // A symmetric depth gradient averages adjacent stair treads and slats.
    // At a depth discontinuity keep only the side on the same surface.
    vec3 tangentAt(vec2 centerUV,vec3 center,vec2 stepUV){
      vec2 a=centerUV-stepUV,b=centerUV+stepUV;
      vec3 lo=center-pos(a,eyeDepth(a)),hi=pos(b,eyeDepth(b))-center;
      float small=min(abs(lo.z),abs(hi.z));
      if(max(abs(lo.z),abs(hi.z))>3.*small-.004*center.z)
        return abs(lo.z)<abs(hi.z)?lo:hi;
      return lo+hi;
    }
    vec3 finishColor(vec3 c){
      // Grade in linear HDR. The shoulder compresses the cores of lit
      // windows and lamp reflections while keeping dark foliage legible.
      c=max(vec3(0.),c);
      float l=luminance(c);
      c*=mix(vec3(.86,1.,1.105),vec3(1.04,.995,.94),smoothstep(.027,.37,l));
      c*=mix(1.12,1.44,night)*texture2D(meter,vec2(.5)).r;
      vec3 x=pow(mix(vec3(luminance(c)),c,.92),vec3(1.09));
      vec3 mapped=x*(2.25*x+.19)/(x*(2.22*x+1.01)+.194);
      mapped=mix(mapped,vec3(luminance(mapped)),.16*smoothstep(.54,2.,l));
      return min(vec3(1.),mapped+vec3(.0026,.0042,.0062));
    }
    void main(){
      vec3 src=texture2D(frameColor,vUv).rgb;
      // Depth is nearest-filtered. Reconstruct each sample at its actual
      // texel centre, including when the output downsamples the HDR buffer.
      vec2 centerUV=(floor(vUv/pixel)+.5)*pixel;
      float depth=eyeDepth(centerUV);
      vec3 P=pos(centerUV,depth);
      // A subpixel tent reconstruction only on high-contrast edges.
      vec2 p=pixel*.62;
      vec3 u=texture2D(frameColor,vUv+vec2(p.x,0.)).rgb;
      vec3 d=texture2D(frameColor,vUv-vec2(p.x,0.)).rgb;
      vec3 a=texture2D(frameColor,vUv+vec2(0.,p.y)).rgb;
      vec3 b=texture2D(frameColor,vUv-vec2(0.,p.y)).rgb;
      vec3 average=(u+d+a+b)*.25;
      float gain=inversesqrt(.061+luminance(average));
      float edge=abs(luminance(average-src))*gain;
      // Along thin features, filter perpendicular to the stronger gradient.
      vec2 dir=vec2(luminance(a-b),luminance(d-u));
      float strength=length(dir)*gain;
      dir=dir*gain/(strength+.001)*pixel*.76;
      vec3 along=(texture2D(frameColor,vUv+dir).rgb+texture2D(frameColor,vUv-dir).rgb)*.5;
      src=mix(src,along,.55*smoothstep(.035,.18,strength));
      src=mix(src,average,.33*smoothstep(.026,.175,edge));
      // Only the flower close-up requests a shallow depth of field. Reject
      // nearer samples to avoid a coloured fringe around stems and wings.
      float blur=focus>0.?smoothstep(.08,.83,1.-focus/depth):0.;
      if(blur>.01){
        float radius=min(9.,.0068/pixel.y)*blur;
        vec2 ray=vec2(.92388,.38268);
        vec3 sum=src;
        float total=1.;
        for(int i=0;i<20;i++){
          ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
          vec2 at=vUv+pixel*radius*ray*sqrt((float(i)+.5)/20.);
          float w=smoothstep(1.,1.6,eyeDepth(at)/focus);
          sum+=texture2D(frameColor,at).rgb*w;
          total+=w;
        }
        src=sum/total;
      }
      if(taps>0 && depth<520.&&blur<.99){
        bool detailed=taps>12;
        float occ=0.;
        vec3 bounce=vec3(0.);
        vec2 deltaUV=pixel*floor(1.5+2.*smoothstep(34.,155.,depth));
        vec3 dx=tangentAt(centerUV,P,vec2(deltaUV.x,0.)),dy=tangentAt(centerUV,P,vec2(0.,deltaUV.y));
        vec3 N=normalize(cross(dx,dy));
        float radius=clamp(depth*.024,.36,3.25);
        float px=clamp(radius/(2.*depth*viewScale.y*pixel.y),3.,27.);
        vec2 ray=vec2(.92388,.38268);
        if(detailed){
          radius*=1.62;
          px*=1.58;
          // Fixed interleaved angles avoid visible rings and temporal noise.
          float rot=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          ray=vec2(cos(rot),sin(rot));
        }
        for(int i=0;i<32;i++){
          if(i>=taps)break;
          float f=(float(i)+.5)/float(taps);
          ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
          vec2 offset=floor(ray*(1.5+px*f*f)+.5);
          vec2 q=clamp(centerUV+offset*pixel,.5*pixel,1.-.5*pixel);
          float sd=eyeDepth(q);
          vec3 delta=pos(q,sd)-P;
          float len=max(length(delta),.0001);
          float cosine=max(0.,dot(N,delta)/len-.105);
          float falloff=1.-smoothstep(.12*radius,1.41*radius,len);
          float weight=cosine*falloff*smoothstep(.0004*depth,.0023*depth,len);
          if(detailed)weight*=1.+.39*(1.-smoothstep(.04,.37,len));
          occ+=weight;
          // Reuse the depth neighbourhood for a short-range colour bleed.
          if(detailed)bounce+=min(texture2D(frameColor,q).rgb,vec3(1.8))*weight;
        }
        float visibility=(1.-smoothstep(250.,520.,depth))*(1.-blur);
        if(detailed)src+=bounce*(.91/float(taps))*sqrt(max(src,vec3(0.)))*visibility;
        src*=1.-min(occ/float(taps)*shadeStrength,detailed?.62:.43)*visibility;
      }
      // Sun-facing airlight depends on optical distance. Keep the sky and
      // nearby occluders sharp when the sun passes behind columns and roofs.
      float phase=max(0.,dot(normalize(P),sunEye));
      float haze=(1.-exp(-depth*.0021))*(1.-smoothstep(500.,1610.,depth));
      // Sample only open sky on the short screen segment toward the sun.
      // Columns and tree canopies interrupt the shafts, even without bloom.
      if(taps>12&&sunEye.z<-.55&&phase>.84&&depth<1100.&&night<.5){
        vec2 disk=.5-.5*sunEye.xy/(sunEye.z*viewScale);
        float onScreen=smoothstep(.0,.09,min(min(disk.x,disk.y),min(1.-disk.x,1.-disk.y)));
        if(onScreen>0.){
          float shafts=0.;
          float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
          for(int i=0;i<12;i++){
            float t=(float(i)+jitter)/12.;
            vec2 q=mix(vUv,disk,.43*t);
            shafts+=smoothstep(1350.,2600.,eyeDepth(q))*(1.-.67*t);
          }
          src+=scatter*shafts*onScreen*.017*smoothstep(.84,.995,phase)*smoothstep(1.,32.,depth);
        }
      }
      src+=scatter*(.15*pow(phase,7.)+.29*pow(phase,68.))*haze;
      src+=vec3(.048,.068,.088)*haze;
      if(bloom>0.)src+=texture2D(softMap,vUv).rgb*bloom;
      vec3 color=finishColor(src);
      vec2 v=(vUv-.5)*1.67;
      color*=1.-(.108+.036*night)*dot(v,v);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`;
    class Compositor {
        constructor(renderer, budget) {
            this.renderer = renderer;
            this.budget = budget;
            this.screen = new THREE.Scene();
            this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
            this.meterScene = new THREE.Scene();
            this.glowScene = new THREE.Scene();
            this.glowParams = { source: { value: null }, stepUV: { value: new THREE.Vector2() }, threshold: { value: 0 } };
            this.small = [];
            this.size = new THREE.Vector2();
            this.uniforms = {
                frameColor: { value: null }, frameDepth: { value: null },
                meter: { value: null },
                clipRange: { value: new THREE.Vector2() }, pixel: { value: new THREE.Vector2() },
                viewScale: { value: new THREE.Vector2() }, taps: { value: 0 }, shadeStrength: { value: 0 },
                night: { value: 0 }, bloom: { value: 0 }, focus: { value: 0 }, softMap: { value: null },
                sunEye: { value: new THREE.Vector3() }, scatter: { value: new THREE.Color() }
            };
            this.canUseHDR = renderer.capabilities.isWebGL2 && renderer.extensions.has('EXT_color_buffer_float');
            const gl = renderer.getContext();
            const samples = this.canUseHDR ? gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) : null;
            this.fineSamples = samples?.includes(4) ? 4 : 0;
            this.material = new THREE.ShaderMaterial({
                uniforms: this.uniforms, vertexShader: vertex, fragmentShader: fragment,
                depthTest: false, depthWrite: false, toneMapped: false
            });
            const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
            quad.frustumCulled = false;
            this.screen.add(quad);
            const exposure = new THREE.Mesh(quad.geometry, new THREE.ShaderMaterial({
                uniforms: { source: this.uniforms.frameColor, night: this.uniforms.night },
                vertexShader: vertex, fragmentShader: metering, depthTest: false, depthWrite: false, toneMapped: false
            }));
            exposure.frustumCulled = false;
            this.meterScene.add(exposure);
            const glow = new THREE.Mesh(quad.geometry, new THREE.ShaderMaterial({
                uniforms: this.glowParams, vertexShader: vertex, fragmentShader: softLight, depthTest: false, depthWrite: false, toneMapped: false
            }));
            glow.frustumCulled = false;
            this.glowScene.add(glow);
        }
        release() {
            this.target?.dispose();
            this.target = undefined;
            this.meter?.dispose();
            this.meter = undefined;
            this.uniforms.meter.value = null;
            this.small.forEach(target => target.dispose());
            this.small.length = 0;
            this.glowParams.source.value = this.uniforms.softMap.value = null;
            this.uniforms.frameColor.value = null;
            this.uniforms.frameDepth.value = null;
        }
        soften(target, night) {
            const w = Math.ceil(target.width / 4), h = Math.ceil(target.height / 4);
            while (this.small.length < 2)
                this.small.push(new THREE.WebGLRenderTarget(w, h, {
                    type: THREE.HalfFloatType, depthBuffer: false, stencilBuffer: false, generateMipmaps: false
                }));
            const [a, b] = this.small, u = this.glowParams;
            a.setSize(w, h);
            b.setSize(w, h);
            u.source.value = target.texture;
            u.threshold.value = .99 - .61 * night;
            u.stepUV.value.set(1 / target.width, 1 / target.height);
            this.renderer.setRenderTarget(a);
            this.renderer.render(this.glowScene, this.camera);
            u.source.value = a.texture;
            u.threshold.value = 0;
            u.stepUV.value.set(1.48 / w, 0);
            this.renderer.setRenderTarget(b);
            this.renderer.render(this.glowScene, this.camera);
            u.source.value = b.texture;
            u.stepUV.value.set(0, 1.48 / h);
            this.renderer.setRenderTarget(a);
            this.renderer.render(this.glowScene, this.camera);
            this.uniforms.softMap.value = a.texture;
        }
        render(scene, camera, quality, moving, resolution, light, focus = 0) {
            const renderer = this.renderer;
            if (quality === 'eco' || !this.canUseHDR) {
                this.release();
                renderer.render(scene, camera);
                return;
            }
            renderer.getDrawingBufferSize(this.size);
            if (quality === 'fine' && !moving)
                resolution = Math.max(1, Math.min(1.22, Math.sqrt(2450000 / (this.size.x * this.size.y))));
            const w = Math.max(2, Math.round(this.size.x * resolution));
            const h = Math.max(2, Math.round(this.size.y * resolution));
            const samples = quality === 'fine' && !moving ? this.fineSamples : 0;
            if (this.target && this.target.samples !== samples)
                this.release();
            if (!this.target) {
                const depth = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
                this.target = new THREE.WebGLRenderTarget(w, h, {
                    type: THREE.HalfFloatType, samples, depthTexture: depth, depthBuffer: true, stencilBuffer: false,
                    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false
                });
            }
            const target = this.target;
            if (target.width !== w || target.height !== h)
                target.setSize(w, h);
            const u = this.uniforms;
            u.frameColor.value = target.texture;
            u.frameDepth.value = target.depthTexture;
            const detailed = quality === 'fine' && !this.budget.constrained;
            u.taps.value = moving ? 0 : detailed ? 32 : quality === 'fine' ? 12 : 7;
            u.focus.value = this.budget.constrained ? 0 : focus;
            u.night.value = light.night;
            u.sunEye.value.copy(light.axis).transformDirection(camera.matrixWorldInverse);
            u.scatter.value.copy(light.disk).multiplyScalar(.18 + .82 * light.gold);
            u.shadeStrength.value = detailed ? 2.92 : quality === 'fine' ? 2.05 : 1.72;
            u.bloom.value = moving ? 0 : .038 + .095 * light.gold + .305 * light.night;
            u.pixel.value.set(1 / w, 1 / h);
            u.clipRange.value.set(camera.near, camera.far);
            const slope = Math.tan(camera.fov * Math.PI / 360) / camera.zoom;
            u.viewScale.value.set(camera.aspect * slope, slope);
            renderer.setRenderTarget(target);
            try {
                renderer.render(scene, camera);
                this.meter ?? (this.meter = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }));
                renderer.setRenderTarget(this.meter);
                renderer.render(this.meterScene, this.camera);
                u.meter.value = this.meter.texture;
                if (!moving)
                    this.soften(target, light.night);
            }
            finally {
                renderer.setRenderTarget(null);
            }
            renderer.render(this.screen, this.camera);
        }
    }
    CampusRender.Compositor = Compositor;
})(CampusRender || (CampusRender = {}));
