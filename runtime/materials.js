"use strict";
// Reusable geometry and materials for the gym and the other campus landmarks.
// These classic scripts share the existing local THREE build without network imports.
var CampusRender;
(function (CampusRender) {
    function casement() {
        // Four mitred sections, one draw per group of windows. The inset creates a
        // real return that catches the sun at grazing angles, including from below.
        const p = [], uv = [];
        const loop = (x, y, z) => [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]];
        const contours = [loop(.524, .518, -.5), loop(.524, .518, .29),
            loop(.504, .504, .5), loop(.48, .485, .5), loop(.48, .485, -.5)];
        for (let n = 1; n < contours.length; n++) {
            const a = contours[n - 1], b = contours[n];
            for (let i = 0; i < 4; i++) {
                const j = (i + 1) % 4;
                p.push(...a[i], ...a[j], ...b[j], ...a[i], ...b[j], ...b[i]);
                uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
            }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.computeVertexNormals();
        return g;
    }
    CampusRender.casement = casement;
    const cache = new Map();
    function maps(kind) {
        const cached = cache.get(kind);
        if (cached)
            return cached;
        const size = kind === 'masonry' ? 512 : 256, total = size * size, height = new Float32Array(total);
        let seed = kind === 'metal' ? 4120 : kind === 'aggregate' ? 3551 : 1036;
        const noise = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) - .5;
        const gain = kind === 'metal' ? .15 : kind === 'aggregate' ? .88 : .55;
        const n = new Uint8Array(total * 4), r = new Uint8Array(total * 4);
        for (let y = 0; y < size; y++)
            for (let x = 0; x < size; x++) {
                const i = y * size + x;
                const value = noise(), grain = noise();
                height[i] = gain * (value + .38 * grain + (kind === 'metal' ? .5 * Math.sin(y * Math.PI / 4) : 0));
                const roughness = kind === 'metal' ? .62 + .33 * grain : kind === 'aggregate' ? .87 + .22 * value : .89 + .16 * grain;
                r.set([255, Math.round(roughness * 255), 255, 255], i * 4);
            }
        const mask = size - 1;
        const h = (x, y) => height[(y & mask) * size + (x & mask)];
        for (let y = 0; y < size; y++)
            for (let x = 0; x < size; x++) {
                const dx = h(x - 1, y) - h(x + 1, y), dy = h(x, y - 1) - h(x, y + 1);
                const scale = 127 / Math.sqrt(1 + dx * dx + dy * dy);
                const i = 4 * (x + y * size);
                n[i] = 128 + dx * scale;
                n[i + 1] = 128 + dy * scale;
                n[i + 2] = 128 + scale;
                n[i + 3] = 255;
            }
        function texture(data) {
            const map = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
            map.wrapS = map.wrapT = THREE.RepeatWrapping;
            map.magFilter = THREE.LinearFilter;
            map.minFilter = THREE.LinearMipmapLinearFilter;
            if (kind === 'masonry')
                map.anisotropy = 4;
            map.generateMipmaps = true;
            map.needsUpdate = true;
            return map;
        }
        const pair = { normal: texture(n), rough: texture(r) };
        cache.set(kind, pair);
        return pair;
    }
    function finishSurface(m, kind, meters, strength) {
        const { normal, rough } = maps(kind);
        m.roughnessMap = rough;
        m.normalMap = normal;
        m.normalScale.setScalar(strength);
        m.envMapIntensity = kind === 'metal' ? .41 : .13;
        const old = m.onBeforeCompile.bind(m), originalKey = m.customProgramCacheKey();
        m.customProgramCacheKey = () => originalKey + '-tex-' + kind + '-' + meters;
        m.onBeforeCompile = (shader, renderer) => {
            old(shader, renderer);
            // Project in metres, not object UV space. Faces of a long lintel and a
            // short jamb receive grains of the same size regardless of instance scale.
            shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `
        #include <uv_vertex>
        vec4 sitePos=vec4(position,1.);
        vec3 siteNormal=normal;
        #ifdef USE_INSTANCING
          sitePos=instanceMatrix*sitePos;
          siteNormal=normalize(mat3(instanceMatrix)*siteNormal);
        #endif
        vec3 site=(modelMatrix*sitePos).xyz;
        vec2 projection=abs(siteNormal.y)>.68?site.xz:
          vec2(dot(site.xz,normalize(vec2(siteNormal.z,-siteNormal.x)+vec2(.00001))),site.y);
        vNormalMapUv=projection/${meters.toFixed(3)};
        vRoughnessMapUv=vNormalMapUv;
      `);
        };
        return m;
    }
    CampusRender.finishSurface = finishSurface;
    function stone(roughness, kind = 'masonry', vertexColors = false) {
        const material = new THREE.MeshStandardMaterial({ roughness, vertexColors, side: vertexColors ? THREE.DoubleSide : THREE.FrontSide });
        material.userData.castShadow = true;
        return finishSurface(material, kind, kind === 'aggregate' ? 2.4 : 1.55, kind === 'aggregate' ? .74 : .37);
    }
    CampusRender.stone = stone;
    // A small equirectangular HDR lighting probe with a cool atmospheric dome,
    // a broad tree-lined horizon, ground bounce and a finite solar disc.
    class SkyProbe {
        constructor(renderer) {
            this.w = 128;
            this.h = 64;
            this.pixels = new Uint16Array(this.w * this.h * 4);
            this.source = new THREE.DataTexture(this.pixels, this.w, this.h, THREE.RGBAFormat, THREE.HalfFloatType);
            this.preset = -1;
            this.pmrem = new THREE.PMREMGenerator(renderer);
            this.source.mapping = THREE.EquirectangularReflectionMapping;
            this.source.minFilter = this.source.magFilter = THREE.LinearFilter;
        }
        refresh(scene, id, key) {
            if (this.preset === id && this.result) {
                scene.environment = this.result.texture;
                return;
            }
            this.preset = id;
            const { axis: sunAxis, sky: zenith, rim: horizon, sun: light } = key;
            const color = new THREE.Color(), pixel = THREE.DataUtils.toHalfFloat;
            const bounce = key.ground.clone().multiplyScalar(key.fill * .22);
            for (let y = 0; y < this.h; y++) {
                const latitude = Math.PI * ((y + .5) / this.h - .5), alt = Math.sin(latitude), rad = Math.cos(latitude);
                for (let x = 0; x < this.w; x++) {
                    const a = Math.PI * 2 * ((x + .5) / this.w - .5);
                    const nd = rad * (Math.cos(a) * sunAxis.x + Math.sin(a) * sunAxis.z) + alt * sunAxis.y;
                    const ridge = .066 + .012 * Math.sin(15 * a) + .02 * Math.sin(29 * a);
                    if (alt < ridge)
                        color.copy(bounce).multiplyScalar(alt > -.075 ? .47 : .86);
                    else
                        color.copy(horizon).lerp(zenith, 1 - Math.exp(-alt * 4.2));
                    const radiance = Math.pow(Math.max(0, nd), 620) * key.sunshine * 11;
                    const p = (x + y * this.w) * 4;
                    this.pixels[p] = pixel(color.r + light.r * radiance);
                    this.pixels[p + 1] = pixel(color.g + light.g * radiance);
                    this.pixels[p + 2] = pixel(color.b + light.b * radiance);
                    this.pixels[p + 3] = pixel(1);
                }
            }
            this.source.needsUpdate = true;
            this.result = this.pmrem.fromEquirectangular(this.source, this.result);
            scene.environment = this.result.texture;
        }
        dispose() {
            this.source.dispose();
            this.result?.dispose();
            this.pmrem.dispose();
        }
    }
    CampusRender.SkyProbe = SkyProbe;
})(CampusRender || (CampusRender = {}));
