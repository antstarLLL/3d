"use strict";
var CampusRender;
(function (CampusRender) {
    const keys = [
        { at: 510, azimuth: -159, altitude: 17, sun: 0xffcd89, power: 3.48,
            sky: 0x416e99, rim: 0xffe9cc, haze: 0xbabfc1, cloud: 0xffefdb, disk: 0xffdb97, radiance: 1.06,
            up: 0xc3dbee, ground: 0xb5a083, fill: 1.23, water: 0x40747b, density: .00115 },
        { at: 630, azimuth: -130, altitude: 38, sun: 0xffe1ac, power: 3.4,
            sky: 0x2263a2, rim: 0xe5f0f6, haze: 0xa6bfd0, cloud: 0xfffff8, disk: 0xffe1ad, radiance: 1.13,
            up: 0xc8e2ff, ground: 0xbcac96, fill: 1.31, water: 0x3d8488, density: .00086 },
        { at: 780, azimuth: -76, altitude: 49, sun: 0xfff2de, power: 3.26,
            sky: 0x15569c, rim: 0xd5ecfb, haze: 0xabc3d5, cloud: 0xfffcf6, disk: 0xffefcb, radiance: 1,
            up: 0xc6e2ff, ground: 0xb3afa7, fill: 1.23, water: 0x398d8e, density: .00074 },
        { at: 975, azimuth: 5, altitude: 26, sun: 0xffdb9e, power: 3.76,
            sky: 0x5a8caf, rim: 0xffefcf, haze: 0xc4c9c0, cloud: 0xfff2dc, disk: 0xffe7aa, radiance: 1.1,
            up: 0xe1ebff, ground: 0xc1af92, fill: 1.27, water: 0x387d80, density: .00087 },
        { at: 1056, azimuth: 18, altitude: 9.5, sun: 0xffce82, power: 3.35,
            sky: 0x446a9b, rim: 0xffce98, haze: 0xc5afb0, cloud: 0xffdbb4, disk: 0xffcc75, radiance: 1.12,
            up: 0xc1dafa, ground: 0xd6a47b, fill: 1.15, water: 0x335e65, density: .00118 },
        { at: 1084, azimuth: 22, altitude: 3.8, sun: 0xff9d53, power: 1.94,
            sky: 0x394e7d, rim: 0xffb177, haze: 0xb09495, cloud: 0xffb184, disk: 0xffa74c, radiance: .89,
            up: 0xb9cbdf, ground: 0xc29780, fill: 1.02, water: 0x34545d, density: .00124 },
        { at: 1100, azimuth: 25, altitude: -1, sun: 0xf5ac7d, power: .16,
            sky: 0x303f67, rim: 0xe79880, haze: 0x998495, cloud: 0xb9a79c, disk: 0xffaa69, radiance: .23,
            up: 0xacc4d8, ground: 0xa77961, fill: .89, water: 0x344b54, density: .00129 },
        { at: 1122, azimuth: 28, altitude: -6, sun: 0xbad5e7, power: .22,
            sky: 0x25375c, rim: 0x9a90a8, haze: 0x687798, cloud: 0x757890, disk: 0xddb18a, radiance: 0,
            up: 0x93acbc, ground: 0x656477, fill: .83, water: 0x234451, density: .00124 },
        { at: 1155, azimuth: 32, altitude: -12, sun: 0xaccad9, power: .27,
            sky: 0x10234a, rim: 0x607ca3, haze: 0x435e82, cloud: 0x394c6e, disk: 0x000000, radiance: 0,
            up: 0x7598c7, ground: 0x686078, fill: .56, water: 0x132f37, density: .00113 },
        { at: 1200, azimuth: 38, altitude: -20, sun: 0x98bad8, power: .34,
            sky: 0x06102a, rim: 0x394c70, haze: 0x273b5b, cloud: 0x1d2c49, disk: 0x000000, radiance: 0,
            up: 0x7296b3, ground: 0x4a5067, fill: .50, water: 0x0e232d, density: .00105 }
    ];
    const rad = Math.PI / 180;
    function daylight(minutes, season = 0) {
        const t = THREE.MathUtils.clamp(minutes, keys[0].at, keys[keys.length - 1].at);
        let k = 1;
        while (k < keys.length - 1 && t > keys[k].at)
            k++;
        const a = keys[k - 1], b = keys[k], f = (t - a.at) / (b.at - a.at);
        const num = (key) => THREE.MathUtils.lerp(a[key], b[key], f);
        const color = (key) => new THREE.Color(a[key]).lerp(new THREE.Color(b[key]), f);
        // Keep the chosen sunset composition. Change the height of the daytime
        // arc and the balance between warm direct light and cool skylight.
        const dayArc = Math.max(0, Math.sin(Math.PI * (t - 450) / 650));
        const az = num('azimuth') * rad, el = (num('altitude') + [0, 12, -6, -15][season] * dayArc) * rad;
        const axis = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), -Math.sin(az) * Math.cos(el));
        const smooth = (lo, hi) => THREE.MathUtils.smoothstep(t, lo, hi);
        const night = smooth(1090, 1155), gold = .58 * (1 - smooth(510, 648)) + smooth(925, 1056) * (1 - smooth(1084, 1120));
        const light = { axis, night, gold, sky: color('sky'), rim: color('rim'), haze: color('haze'), cloud: color('cloud'),
            sun: color('sun'), power: num('power'), up: color('up'), ground: color('ground'), fill: num('fill'),
            disk: color('disk').multiplyScalar(num('radiance')), water: color('water'), density: num('density'),
            stars: smooth(1130, 1200), lamps: smooth(1116, 1150), sunshine: num('radiance') };
        const day = (1 - night) * (1 - gold * .7);
        if (season === 1) {
            light.sky.lerp(new THREE.Color(0x1769ab), .43 * day);
            light.cloud.lerp(new THREE.Color(0xf6fbff), .34 * day);
            light.haze.lerp(new THREE.Color(0x9fbcc9), .42 * day);
            light.density *= 1 + .12 * day;
            light.water.lerp(new THREE.Color(0x277c7d), .7 * day);
        }
        else if (season === 2) {
            light.sun.lerp(new THREE.Color(0xffd3a1), .51 * day);
            light.ground.lerp(new THREE.Color(0xc19670), .5 * day);
            light.haze.lerp(new THREE.Color(0xcdbca1), .42 * day);
            light.density *= 1 - .18 * day;
        }
        else if (season === 3) {
            light.up.lerp(new THREE.Color(0xb8d4ff), .5 * day);
            light.sky.lerp(new THREE.Color(0x2566ac), .38 * day);
            light.haze.lerp(new THREE.Color(0xb0c8e2), .62 * day);
            light.density *= 1 - .24 * day;
            light.water.lerp(new THREE.Color(0x315e85), .47 * day);
        }
        // Separate the warm, low sun from the cooler light reaching shaded
        // surfaces. Let the night palette take over gradually after sunset.
        const twilight = smooth(1070, 1122);
        light.fill *= .85 + .08 * twilight;
        light.power *= 1.07 + .14 * gold - .18 * twilight;
        light.up.lerp(new THREE.Color(0x99c7ea), .15);
        light.rim.lerp(new THREE.Color(0xffba8a), .32 * gold);
        light.haze.lerp(new THREE.Color(0x6b99b6), .35 * twilight);
        light.density *= 1.32 + .42 * twilight;
        light.ground.lerp(new THREE.Color(0x876954), .21);
        return light;
    }
    CampusRender.daylight = daylight;
})(CampusRender || (CampusRender = {}));
