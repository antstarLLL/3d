"use strict";
var CampusRender;
(function (CampusRender) {
    class Budget {
        constructor(renderer) {
            this.samples = 0;
            this.mean = 0;
            this.last = 0;
            this.next = 0;
            this.scale = .82;
            this.quality = 'auto';
            const gl = renderer.getContext();
            const debug = gl.getExtension('WEBGL_debug_renderer_info');
            const adapter = debug ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : '';
            this.adapter = adapter.match(/(?:NVIDIA (?:GeForce |RTX |Quadro |Tesla )|AMD Radeon |Intel\(R\) |Apple [MA])[^,()\/]+/)?.[0].trim() || adapter;
            this.software = /swiftshader|llvmpipe|software|lavapipe/i.test(adapter);
            this.constrained = this.software || (navigator.hardwareConcurrency || 4) <= 4;
            this.set('auto');
        }
        set(mode) {
            this.quality = mode;
            this.scale = this.constrained ? .61 : mode === 'fine' ? .91 : .81;
            this.idle();
        }
        idle() { this.next = this.last = this.mean = this.samples = 0; }
        get frameLimit() { return this.quality === 'eco' ? 18 : this.software ? 20 : this.constrained ? 30 : 60; }
        // Time playback and camera input share a single clock. Carry fractional
        // refresh intervals forward on displays such as 90 Hz and 144 Hz.
        due(now) { return now + 1 >= this.next; }
        get motionScale() { return this.scale; }
        pixelRatio(width, height, dpr) {
            const fine = this.quality === 'fine' && !this.constrained;
            // Keep a 1080p desktop viewport at native resolution when stationary.
            // Motion still adapts independently to the measured frame time.
            const pixels = fine ? 4200000 : this.quality === 'eco' ? 836000 : this.quality === 'fine' ? 2520000 : this.constrained ? 1070000 : 1920 * 1080;
            return Math.min(dpr, fine ? 2 : 1.65, Math.sqrt(pixels / (width * height)), (fine ? 3840 : 2560) / Math.max(width, height));
        }
        /** Only sample during continuous motions. No synthetic benchmark or idle timer. */
        frame(now) {
            const expected = 1000 / this.frameLimit;
            this.next = (now - this.next >= expected ? now : this.next) + expected;
            if (this.last > 0) {
                const dt = Math.min(250, now - this.last);
                this.mean += dt;
                // Allow a few isolated reflection or shadow frames without
                // continuously reallocating the HDR buffer at high refresh rates.
                if (++this.samples >= Math.max(12, this.frameLimit * .4)) {
                    const avg = this.mean / this.samples;
                    if (avg > expected * 1.30)
                        this.scale = Math.max(.54, this.scale - .11);
                    else if (avg < expected * 1.08)
                        this.scale = Math.min(this.quality === 'fine' ? 1 : .9, this.scale + .045);
                    this.samples = 0;
                    this.mean = 0;
                }
            }
            this.last = now;
        }
    }
    CampusRender.Budget = Budget;
    class DetailManager {
        constructor() {
            this.parts = [];
            this.terrain = [];
        }
        // Static instance buffers in descending size bands. Distant batches can
        // draw fewer instances by changing a count alone, without re-uploading.
        instances(shape, geo, material, matrices, colors) {
            const n = colors.length / 3, mesh = new THREE.InstancedMesh(geo, material, n);
            const groups = [[], [], [], []];
            for (let i = 0; i < n; i++) {
                const k = i * 16;
                const a = Math.hypot(matrices[k], matrices[k + 1], matrices[k + 2]);
                const b = Math.hypot(matrices[k + 4], matrices[k + 5], matrices[k + 6]);
                const c = shape === 'plane' ? 0 : Math.hypot(matrices[k + 8], matrices[k + 9], matrices[k + 10]);
                const longest = Math.max(a, b, c), middle = a + b + c - longest - Math.min(a, b, c);
                const extent = Math.max(middle, longest * .117);
                groups[extent >= 2.75 ? 0 : extent >= .8 ? 1 : extent >= .3 ? 2 : 3].push(i);
            }
            const tint = new Float32Array(colors.length);
            let j = 0;
            const counts = [];
            for (const group of groups) {
                for (const i of group) {
                    for (let k = 0; k < 16; k++)
                        mesh.instanceMatrix.array[16 * j + k] = matrices[16 * i + k];
                    for (let k = 0; k < 3; k++)
                        tint[3 * j + k] = colors[3 * i + k];
                    j++;
                }
                counts.push(j);
            }
            mesh.instanceColor = new THREE.InstancedBufferAttribute(tint, 3);
            mesh.computeBoundingBox();
            mesh.boundingSphere = mesh.boundingBox.getBoundingSphere(new THREE.Sphere());
            mesh.frustumCulled = true;
            const limit = geo.userData.maxDistance ?? (shape === 'casement' ? 285 : Infinity);
            this.parts.push({ mesh, counts, limit, near: geo });
            return mesh;
        }
        // All cells share one position/normal buffer. Coarser levels preserve every
        // boundary vertex to avoid visible cracks between adjacent terrain patches.
        ground(scene, grid, material, n, step, keepDetail) {
            const patch = 48, row = n + 1, half = patch * step / 2;
            const patterns = [1, 3, 6].map(stride => {
                const list = [];
                for (let z = 0; z < patch; z += stride)
                    for (let x = 0; x < patch; x += stride) {
                        const a = z * row + x, b = a + stride, c = a + stride * row, d = c + stride;
                        if (stride === 1 || (x > 0 && z > 0 && x + stride < patch && z + stride < patch)) {
                            list.push(a, c, b, b, c, d);
                        }
                        else {
                            const ring = [];
                            for (let k = 0; k < stride; k += x === 0 ? 1 : stride)
                                ring.push(a + k * row);
                            for (let k = 0; k < stride; k += z + stride === patch ? 1 : stride)
                                ring.push(c + k);
                            for (let k = 0; k < stride; k += x + stride === patch ? 1 : stride)
                                ring.push(d - k * row);
                            for (let k = 0; k < stride; k += z === 0 ? 1 : stride)
                                ring.push(b - k);
                            const mid = a + Math.floor(stride / 2) * (row + 1);
                            for (let k = 0; k < ring.length; k++)
                                list.push(mid, ring[k], ring[(k + 1) % ring.length]);
                        }
                    }
                return list;
            });
            for (let j = 0; j < n; j += patch)
                for (let i = 0; i < n; i += patch) {
                    const x = step * (i - n / 2) + half, z = step * (j - n / 2) + half;
                    const g = new THREE.BufferGeometry();
                    for (const key of ['position', 'normal', 'color'])
                        g.setAttribute(key, grid.getAttribute(key));
                    // Coarsening an embankment can bridge the cut and hide the road.
                    const fixed = keepDetail(x, z, half);
                    const index = (fixed ? patterns.slice(0, 1) : patterns).map(p => new THREE.BufferAttribute(Uint32Array.from(p, v => v + j * row + i), 1));
                    g.setIndex(index[0]);
                    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, 0, z), Math.hypot(half, half, 55));
                    const mesh = new THREE.Mesh(g, material);
                    mesh.receiveShadow = true;
                    scene.add(mesh);
                    if (!fixed)
                        this.terrain.push({ mesh, index, x, z, half });
                }
        }
        update(camera, moving, quality) {
            const eye = camera.position;
            const factor = (quality === 'eco' ? 1.3 : quality === 'fine' ? .77 : 1) * (moving ? 1.12 : 1);
            for (const b of this.parts) {
                const distance = b.mesh.boundingBox.distanceToPoint(eye) * factor;
                const count = b.counts[distance > 1160 ? 0 : distance > 655 ? 1 : distance > 305 ? 2 : 3];
                b.mesh.visible = count > 0 && distance < b.limit;
                if (!b.mesh.visible)
                    continue;
                b.mesh.count = count;
                // Optional static substitutes share instance transforms and fit
                // inside the original bounds. Hysteresis avoids popping on a turn.
                const far = b.near.userData.far;
                if (far) {
                    const threshold = far.distance + (b.mesh.geometry === b.near ? 12 : 0);
                    b.mesh.geometry = distance > threshold ? far.geometry : b.near;
                }
            }
            for (const b of this.terrain) {
                const dist = Math.hypot(Math.max(0, Math.abs(eye.x - b.x) - b.half), eye.y, Math.max(0, Math.abs(eye.z - b.z) - b.half));
                const level = dist < 330 ? 0 : dist < 850 ? 1 : 2;
                b.mesh.geometry.setIndex(b.index[level]);
            }
        }
    }
    CampusRender.DetailManager = DetailManager;
})(CampusRender || (CampusRender = {}));
