"use strict";
var CampusRender;
(function (CampusRender) {
    const keys = [
        { at: 510, azimuth: -159, altitude: 17, sun: 0xffcd89, power: 3.48,
            sky: 0x5f89a6, rim: 0xffeed1, haze: 0xceccc0, cloud: 0xffefdb, disk: 0xffdb97, radiance: 1.06,
            up: 0xc3dbee, ground: 0xb5a083, fill: 1.23, water: 0x40747b, density: .00115 },
        { at: 630, azimuth: -130, altitude: 38, sun: 0xffe1ac, power: 3.4,
            sky: 0x2e74b3, rim: 0xfff4e0, haze: 0xb2c7d3, cloud: 0xfffff8, disk: 0xffe1ad, radiance: 1.13,
            up: 0xc8e2ff, ground: 0xbcac96, fill: 1.31, water: 0x3d8488, density: .00086 },
        { at: 780, azimuth: -76, altitude: 49, sun: 0xffedcc, power: 3.16,
            sky: 0x286dae, rim: 0xddecf3, haze: 0xb0cbdc, cloud: 0xfffcf6, disk: 0xffefcb, radiance: 1,
            up: 0xd1e6ff, ground: 0xb9b5ad, fill: 1.39, water: 0x398d8e, density: .00074 },
        { at: 975, azimuth: 5, altitude: 26, sun: 0xffdb9e, power: 3.76,
            sky: 0x5a8caf, rim: 0xffefcf, haze: 0xc4c9c0, cloud: 0xfff2dc, disk: 0xffe7aa, radiance: 1.1,
            up: 0xe1ebff, ground: 0xc1af92, fill: 1.27, water: 0x387d80, density: .00087 },
        { at: 1056, azimuth: 18, altitude: 9.5, sun: 0xffce82, power: 3.35,
            sky: 0x848f9b, rim: 0xffe9bc, haze: 0xd5bf9e, cloud: 0xffefd2, disk: 0xffdd92, radiance: 1.28,
            up: 0xe3ebf3, ground: 0xc9af93, fill: 1.12, water: 0x335e65, density: .00118 },
        { at: 1084, azimuth: 22, altitude: 3.8, sun: 0xff9d53, power: 1.94,
            sky: 0x616d88, rim: 0xffcf91, haze: 0xc09d82, cloud: 0xf6c594, disk: 0xffb25b, radiance: .89,
            up: 0xb9cbdf, ground: 0xc29780, fill: 1.02, water: 0x34545d, density: .00124 },
        { at: 1100, azimuth: 25, altitude: -1, sun: 0xf5ac7d, power: .16,
            sky: 0x475971, rim: 0xe3b591, haze: 0x978e8d, cloud: 0xb9a79c, disk: 0xffaa69, radiance: .23,
            up: 0xacc4d8, ground: 0xa77961, fill: .89, water: 0x344b54, density: .00129 },
        { at: 1122, azimuth: 28, altitude: -6, sun: 0xbad5e7, power: .22,
            sky: 0x303f54, rim: 0x9fa198, haze: 0x6d7c83, cloud: 0x79818c, disk: 0xddb18a, radiance: 0,
            up: 0x93acbc, ground: 0x656477, fill: .83, water: 0x234451, density: .00124 },
        { at: 1155, azimuth: 32, altitude: -12, sun: 0xaccad9, power: .27,
            sky: 0x172c3b, rim: 0x708585, haze: 0x526972, cloud: 0x516368, disk: 0x000000, radiance: 0,
            up: 0x86abba, ground: 0x556572, fill: .61, water: 0x132f37, density: .00113 },
        { at: 1200, azimuth: 38, altitude: -20, sun: 0x98bad8, power: .34,
            sky: 0x091423, rim: 0x425569, haze: 0x2f465b, cloud: 0x2b394b, disk: 0x000000, radiance: 0,
            up: 0x7296b3, ground: 0x4a5067, fill: .50, water: 0x0e232d, density: .00105 }
    ];
    const rad = Math.PI / 180;
    function daylight(minutes) {
        const t = THREE.MathUtils.clamp(minutes, keys[0].at, keys[keys.length - 1].at);
        let k = 1;
        while (k < keys.length - 1 && t > keys[k].at)
            k++;
        const a = keys[k - 1], b = keys[k], f = (t - a.at) / (b.at - a.at);
        const num = (key) => THREE.MathUtils.lerp(a[key], b[key], f);
        const color = (key) => new THREE.Color(a[key]).lerp(new THREE.Color(b[key]), f);
        const az = num('azimuth') * rad, el = num('altitude') * rad;
        const axis = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), -Math.sin(az) * Math.cos(el));
        const smooth = (lo, hi) => THREE.MathUtils.smoothstep(t, lo, hi);
        const night = smooth(1090, 1155), gold = .58 * (1 - smooth(510, 648)) + smooth(925, 1056) * (1 - smooth(1084, 1120));
        return { axis, night, gold, sky: color('sky'), rim: color('rim'), haze: color('haze'), cloud: color('cloud'),
            sun: color('sun'), power: num('power'), up: color('up'), ground: color('ground'), fill: num('fill'),
            disk: color('disk').multiplyScalar(num('radiance')), water: color('water'), density: num('density'),
            stars: smooth(1130, 1200), lamps: smooth(1116, 1150), sunshine: num('radiance') };
    }
    CampusRender.daylight = daylight;
})(CampusRender || (CampusRender = {}));
