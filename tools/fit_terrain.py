"""Bake the campus terrain from the GLO-30 N24 E102 GeoTIFF and local road map.

Run with Python 3, NumPy, SciPy and Pillow. No external data at browser runtime.
Model elevations are relative to the forecourt, not surveyed benchmarks.
"""
import base64
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.sparse import csr_matrix

ROOT = Path(__file__).resolve().parents[1]
STEP, HALF = 8, 192
N = HALF * 2 + 1
axis = np.arange(-HALF, HALF + 1) * STEP
X, Z = np.meshgrid(axis, axis)


def landscape(source):
    # Affine fit from corresponding campus boundary, pool and gym nodes in
    # WGS84 / Web Mercator. The model's north axis is the ceremonial avenue.
    u = 205963.410261807 - .00685047630 * X - .00222588786 * Z
    v = 112395.668054342 + .00223799934 * X - .00688797525 * Z
    lon = u * 360 / 2**18 - 180
    lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * v / 2**18))))
    with Image.open(source) as tile:
        if tile.size != (3600, 3600) or tile.tag_v2[33922][3:5] != (102., 25.):
            raise ValueError('Expected Copernicus GLO-30 COG N24_00_E102_00')
        # PixelIsPoint, one arcsecond. Only filter the local window.
        raw = np.asarray(tile)[450:760, 2910:3230]
    # Reduce isolated roof and canopy peaks before resampling the surface.
    low = ndi.percentile_filter(raw, 25, size=3)
    surface = ndi.gaussian_filter(.25 * raw + .75 * low, 1.1)
    grid = ndi.map_coordinates(surface, [(25-lat)*3600-450, (lon-102)*3600-2910], order=3)
    return np.clip(grid.astype(float) - 1973, -40, 48)


def terraces():
    # Fixed finished surfaces, surrounded by free terrain. Distances in metres,
    # dimensions are half extents. Fit each building pad rather than an entire
    # rectangular district. Leave space for embankments and connecting roads.
    pads = np.full(X.shape, np.nan)
    def pad(x, z, w, d, y, angle=0):
        u = (X-x)*np.cos(angle) - (Z-z)*np.sin(angle)
        v = (X-x)*np.sin(angle) + (Z-z)*np.cos(angle)
        pads[(abs(u) <= w+8) & (abs(v) <= d+8)] = y

    pad(0, 430, 132, 74, -29)               # North gate
    pad(0, 310, 32, 92, -29)
    pad(425, 424, 110, 145, -24)             # Zehu
    pad(218, -517, 99, 130, 0, 2.649)         # Library and fountain
    pad(392, -186, 110, 100, -5.5)              # Auditorium
    for x in (358, 472):
        pad(x, -186, 14, 132, -5.5)
    pad(147, -95, 14, 14, 10)                # Clock tower
    pad(-167, -208, 19, 15, 32)
    pad(-1000, -158, 108, 125, 0)            # Yunhu and natatorium
    pad(-973, -357, 72, 54, 0, .437)
    pad(-1189, -360, 12, 27, 0, .437)
    pad(-1091, -293, 70, 69, 0, .437)
    pad(-898, -185, 77, 106, 0, -.317)
    pad(312, -918, 73, 106, -16, -.317)      # West track and courts
    pad(494, -893, 107, 99, -16, -.317)
    pad(-230, -788, 40, 38, 0)               # Nanhu and Zhiweitang
    pad(-138, -777, 56, 57, 0, -.51)
    pad(530, 130, 54, 46, -14, 2.92)         # Yuweitang and shops
    pad(541, 45, 23, 21, -14, -.14)
    pad(679, 147, 59, 39, -14, -.24)
    pad(-713, -572, 46, 41, 10, 3.25)        # Qiuyuan and residences
    pad(-853, -718, 122, 41, 11.5, -.314)
    pad(-608, -679, 94, 28, 10, .107)
    pad(-884, -531, 71, 29, 8, .196)
    # The existing stairs have three flights, with horizontal landings.
    steps = -np.interp(Z, [43, 89, 108, 158, 172, 222], [0, 11, 11, 20, 20, 29])
    apron = (abs(X) <= np.where(Z <= 108, 87, 49)) & (Z >= -30) & (Z <= 230)
    pads[apron] = steps[apron]
    return pads


def sample(points):
    """Sparse bilinear interpolation weights at road samples in grid units."""
    x, z = (points.T / STEP + HALF)
    i, j = x.astype(int), z.astype(int)
    u, v = x-i, z-j
    weights = np.column_stack(((1-u)*(1-v), u*(1-v), (1-u)*v, u*v))
    indices = (j*N+i)[:, None] + [0, 1, N, N+1]
    return csr_matrix((weights.ravel(), indices.ravel(), np.arange(len(x)+1)*4),
                      shape=(len(x), N*N))


def road_constraints():
    data = (ROOT / 'campus-map.js').read_text(encoding='utf-8')
    roads = json.loads(data.split('const campusRoads=')[1].splitlines()[0])
    points, directions = [], []
    for width, line in roads:
        if width < 7:
            continue
        for a, delta in zip(line, np.diff(line, axis=0)):
            length = np.linalg.norm(delta)
            if length < .1:
                continue
            n = int(np.ceil(length / 6))
            points.extend(a + (np.arange(n)[:, None]+.5) * delta / n)
            directions.extend([delta/length] * n)
    p, t = np.array(points), np.array(directions)
    keep = (abs(p[:, 0]) > 88) | (p[:, 1] < 10) | (p[:, 1] > 224)
    p, t = p[keep], t[keep]
    side = t[:, ::-1] * [1, -1]
    # Fit one shared surface through every junction. Penalise gradients along
    # and across the roadway separately, allowing steeper banks off the road.
    axis = np.vstack([t, side])
    center = np.vstack([p, p])
    diff = sample(center + 5*axis) - sample(center - 5*axis)
    return diff, np.repeat([.71, .16], len(p))


def fit(source):
    base, pads = landscape(source), terraces()
    fixed = np.isfinite(pads)
    diff, limit = road_constraints()
    # Projected gradient descent with diagonal scaling. Balance fidelity to
    # the filtered DSM, smooth changes in grade, and soft 10 m road limits.
    rate = .92 / (1.5 + (abs(diff).T @ np.asarray(abs(diff).sum(1)).ravel()).reshape(X.shape))
    y = np.where(fixed, pads, base)
    trial = y
    for k in range(470):
        grade = diff @ trial.ravel()
        residual = grade - np.clip(grade, -limit, limit)
        force = (diff.T @ residual).reshape(X.shape)
        force += .022 * ndi.laplace(ndi.laplace(trial)) + .00013 * (trial-base)
        updated = np.where(fixed, pads, trial-rate*force)
        trial = updated + k/(k+3) * (updated-y)
        y = updated
    return np.where(fixed, pads, ndi.gaussian_filter(y, .58))


def write(grid):
    # Row delta encoding, 1/32 m quantisation. A reserved byte introduces
    # an absolute signed 16-bit value at row starts or on steep banks.
    data = bytearray()
    for row in np.rint(grid*32).astype(int):
        previous = None
        for value in row:
            if previous is None or abs(value-previous) > 127:
                data.append(128)
                data.extend(int(value).to_bytes(2, 'little', signed=True))
            else:
                data.append((value-previous) & 255)
            previous = value
    encoded = base64.b64encode(data).decode('ascii')
    notice = ('// Generated by tools/fit_terrain.py. Road layout © OpenStreetMap contributors, ODbL 1.0.\n'
              '// produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.\n')
    (ROOT / 'runtime/terrain.js').write_text(notice + f"const terrainBytes='{encoded}'\n", encoding='utf-8')


if __name__ == '__main__':
    write(fit(sys.argv[1]))
