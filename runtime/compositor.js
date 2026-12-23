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
    const fragment = `
    varying vec2 vUv;
    uniform sampler2D frameColor,frameDepth,softMap;
    uniform vec3 sunEye,scatter;
    uniform vec2 clipRange,pixel,viewScale;
    uniform float shadeStrength,bloom,evening,night;
    uniform int taps;
    float luminance(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
    float eyeDepth(vec2 p){
      float z=texture2D(frameDepth,p).r;
      return clipRange.x/(1.-z*(1.-clipRange.x/clipRange.y));
    }
    vec3 pos(vec2 p,float d){return vec3((p*2.-1.)*viewScale*d,-d);}
    vec3 finishColor(vec3 c){
      // Use a soft shoulder with a gradual shift to warm white in hot cores.
      c=max(vec3(0.),c*(1.06+.045*evening));
      float l=luminance(c);
      float warm=smoothstep(.06,.49,l);
      c*=mix(vec3(.935,.996,1.045),vec3(1.025,1.005,.976),warm);
      c=mix(vec3(l),c,1.035-.19*evening-.085*night);
      c*=mix(.83,1.025,smoothstep(.008,.27,l));
      float peak=max(max(c.r,c.g),c.b);
      float shoulder=.58;
      if(peak>shoulder){
        float y=1.-.1764/(peak-.16);
        c*=y/peak;
        c=mix(c,vec3(y),.8*smoothstep(1.2,5.8,peak));
      }
      c+=vec3(.0016,.0024,.0032)*(1.-smoothstep(.005,.11,l));
      return clamp(c,0.,1.);
    }
    void main(){
      vec3 src=texture2D(frameColor,vUv).rgb;
      float depth=eyeDepth(vUv);
      vec3 P=pos(vUv,depth);
      vec3 N=normalize(cross(dFdx(P),dFdy(P)));
      // A subpixel tent reconstruction only on high-contrast edges.
      vec2 p=pixel*.62;
      vec3 u=texture2D(frameColor,vUv+vec2(p.x,0.)).rgb;
      vec3 d=texture2D(frameColor,vUv-vec2(p.x,0.)).rgb;
      vec3 a=texture2D(frameColor,vUv+vec2(0.,p.y)).rgb;
      vec3 b=texture2D(frameColor,vUv-vec2(0.,p.y)).rgb;
      vec3 average=(u+d+a+b)*.25;
      float edge=abs(luminance(average-src));
      // Along thin features, filter perpendicular to the stronger gradient.
      vec2 dir=vec2(luminance(a-b),luminance(d-u));
      float strength=length(dir);
      dir=dir/(strength+.001)*pixel*.78;
      vec3 along=(texture2D(frameColor,vUv+dir).rgb+texture2D(frameColor,vUv-dir).rgb)*.5;
      src=mix(src,along,.55*smoothstep(.035,.18,strength));
      src=mix(src,average,.33*smoothstep(.026,.175,edge));
      float occ=0.;
      if(taps>0 && depth<520.){
        float radius=clamp(depth*.024,.36,3.25);
        float px=clamp(radius/(2.*depth*viewScale.y*pixel.y),3.,27.);
        vec2 ray=vec2(.92388,.38268);
        for(int i=0;i<12;i++){
          if(i>=taps)break;
          float f=(float(i)+.5)/float(taps);
          ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
          vec2 q=clamp(vUv+ray*pixel*(1.5+px*f*f),pixel,1.-pixel);
          float sd=eyeDepth(q);
          vec3 delta=pos(q,sd)-P;
          float len=max(length(delta),.0001);
          float cosine=max(0.,dot(N,delta)/len-.105);
          float falloff=1.-smoothstep(.12*radius,1.41*radius,len);
          occ+=cosine*falloff*smoothstep(.00021*depth,.0012*depth,len);
        }
        occ=clamp(occ/float(taps)*shadeStrength,0.,.43)*(1.-smoothstep(250.,520.,depth));
      }
      src*=1.-occ;
      // Sun-facing airlight depends on optical distance. Keep the sky and
      // nearby occluders sharp when the sun passes behind columns and roofs.
      float phase=max(0.,dot(normalize(P),sunEye));
      float haze=(1.-exp(-depth*.0021))*(1.-smoothstep(500.,1610.,depth));
      src+=scatter*(.15*pow(phase,7.)+.29*pow(phase,68.))*haze;
      if(bloom>0.)src+=texture2D(softMap,vUv).rgb*bloom;
      vec3 color=finishColor(src);
      vec2 v=(vUv-.5)*1.67;
      color*=1.-(.074+.036*night)*dot(v,v);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`;
    class Compositor {
        constructor(renderer) {
            this.renderer = renderer;
            this.screen = new THREE.Scene();
            this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
            this.glowScene = new THREE.Scene();
            this.glowParams = { source: { value: null }, stepUV: { value: new THREE.Vector2() }, threshold: { value: 0 } };
            this.small = [];
            this.size = new THREE.Vector2();
            this.uniforms = {
                frameColor: { value: null }, frameDepth: { value: null },
                clipRange: { value: new THREE.Vector2() }, pixel: { value: new THREE.Vector2() },
                viewScale: { value: new THREE.Vector2() }, taps: { value: 0 }, shadeStrength: { value: 0 },
                night: { value: 0 }, evening: { value: 0 }, bloom: { value: 0 }, softMap: { value: null },
                sunEye: { value: new THREE.Vector3() }, scatter: { value: new THREE.Color() }
            };
            this.canUseHDR = renderer.capabilities.isWebGL2 && renderer.extensions.has('EXT_color_buffer_float');
            this.material = new THREE.ShaderMaterial({
                uniforms: this.uniforms, vertexShader: vertex, fragmentShader: fragment,
                depthTest: false, depthWrite: false, toneMapped: false
            });
            const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
            quad.frustumCulled = false;
            this.screen.add(quad);
            const glow = new THREE.Mesh(quad.geometry, new THREE.ShaderMaterial({
                uniforms: this.glowParams, vertexShader: vertex, fragmentShader: softLight, depthTest: false, depthWrite: false, toneMapped: false
            }));
            glow.frustumCulled = false;
            this.glowScene.add(glow);
        }
        release() {
            this.target?.dispose();
            this.target = undefined;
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
        render(scene, camera, quality, moving, resolution, light) {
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
            if (!this.target) {
                const depth = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
                this.target = new THREE.WebGLRenderTarget(w, h, {
                    type: THREE.HalfFloatType, depthTexture: depth, depthBuffer: true, stencilBuffer: false,
                    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false
                });
            }
            const target = this.target;
            if (target.width !== w || target.height !== h)
                target.setSize(w, h);
            const u = this.uniforms;
            u.frameColor.value = target.texture;
            u.frameDepth.value = target.depthTexture;
            u.taps.value = moving ? 0 : quality === 'fine' ? 12 : 7;
            u.night.value = light.night;
            u.evening.value = light.gold;
            u.sunEye.value.copy(light.axis).transformDirection(camera.matrixWorldInverse);
            u.scatter.value.copy(light.disk).multiplyScalar(.18 + .82 * light.gold);
            u.shadeStrength.value = quality === 'fine' ? 2.05 : 1.72;
            u.bloom.value = moving ? 0 : .043 + .116 * light.gold + .255 * light.night;
            u.pixel.value.set(1 / w, 1 / h);
            u.clipRange.value.set(camera.near, camera.far);
            const slope = Math.tan(camera.fov * Math.PI / 360) / camera.zoom;
            u.viewScale.value.set(camera.aspect * slope, slope);
            renderer.setRenderTarget(target);
            try {
                renderer.render(scene, camera);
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
