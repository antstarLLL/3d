"""Bake the near model on a CUDA device and write a portable glTF snapshot."""
import base64
import json
import struct
import sys
from pathlib import Path

import cupy as cp
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SAMPLES = 256


def decode(data, dtype='<f4', width=3):
    return np.frombuffer(base64.b64decode(data), dtype).reshape(-1, width)


def unpack(mesh, rotation):
    """Expand the few remaining instanced meshes into local, Y-up metres."""
    if mesh['name'] == 'Lettering':
        p = np.array(mesh['positions'], np.float32).reshape(-1, 3)
        n = np.array(mesh['normals'], np.float32).reshape(-1, 3)
        uv = np.array(mesh['uv'], np.float32).reshape(-1, 2)
        uv[:, 1] = 1 - uv[:, 1]
        mesh.update(p=(p - np.array([-973, 0, -357], np.float32)) @ rotation, n=n @ rotation,
                    uv=uv, c=np.tile(np.array(mesh['tint'], np.float32), (len(p), 1)),
                    f=np.array(mesh['indices'], np.uint32).reshape(-1, 3))
        return
    p, n = decode(mesh['position']), decode(mesh['normal'])
    faces = (decode(mesh['index'], '<u4') if mesh.get('index')
             else np.arange(len(p), dtype=np.uint32).reshape(-1, 3))
    if mesh.get('matrices'):
        frame = decode(mesh['matrices'], width=16).reshape(-1, 4, 4)
        linear = frame[:, :3, :3]
        c = np.repeat(decode(mesh['colors']), len(p), axis=0)
        offsets = np.arange(len(frame), dtype=np.uint32) * len(p)
        faces = (faces[None] + offsets[:, None, None]).reshape(-1, 3)
        p = (p @ linear + frame[:, 3:4, :3]).reshape(-1, 3)
        n = (n @ np.linalg.inv(linear).transpose(0, 2, 1)).reshape(-1, 3)
    else:
        c = decode(mesh['color'])
    pos = (p - np.array([-973, 0, -357], np.float32)) @ rotation
    normal = n @ rotation
    normal /= np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), 1e-8)
    if mesh['name'] == 'Brick':
        u = np.where(np.abs(normal[:, 0]) > np.abs(normal[:, 2]), pos[:, 2], pos[:, 0])
        mesh['uv'] = np.column_stack((u/(16*.43), -pos[:, 1]/(32*.19))).astype('<f4')
    mesh.update(p=pos, n=normal, c=c * np.array(mesh['tint'], np.float32), f=faces)


def acceleration(triangles):
    """Median split along the widest centroid axis. Eight faces per leaf."""
    leaves = 1 << ((len(triangles) - 1) // 8).bit_length()
    order = np.arange(leaves * 8) % len(triangles)
    centers = triangles.mean(axis=1)
    while order.shape[-1] > 8:
        order = order.reshape(-1, order.shape[-1])
        p = centers[order]
        axis = np.ptp(p, axis=1).argmax(axis=1)
        keys = np.take_along_axis(p, axis[:, None, None], axis=2)[..., 0]
        half = order.shape[1] // 2
        order = np.take_along_axis(order, np.argpartition(keys, half, axis=1), axis=1)
        order = order.reshape(-1, half)
    faces = triangles[order.ravel()]
    vertices = faces.reshape(leaves, 24, 3)
    bounds = np.zeros((2 * leaves, 2, 3), np.float32)
    bounds[leaves:, 0] = vertices.min(axis=1)
    bounds[leaves:, 1] = vertices.max(axis=1)
    level = leaves
    while level > 1:
        children = bounds[level:2*level].reshape(-1, 2, 2, 3)
        bounds[level//2:level, 0] = children[:, :, 0].min(axis=1)
        bounds[level//2:level, 1] = children[:, :, 1].max(axis=1)
        level //= 2
    faces[:, 1:] -= faces[:, :1]
    return bounds, faces, leaves


def bake(meshes, layers):
    device = cp.cuda.runtime.getDeviceProperties(cp.cuda.Device().id)['name']
    print(device, flush=True)
    # The glass and the luminous inserts are kept out of the occluder mesh.
    triangles = np.concatenate([m['p'][m['f']] for m in meshes if m['name'] not in ('Glass', 'Lights', 'Lettering')])
    bounds, faces, leaves = acceleration(triangles)
    p, n = [np.concatenate([m[k] for m in meshes[:layers]]) for k in ('p', 'n')]
    print(f'{len(p):,} vertices, {len(p)*SAMPLES:,} rays', flush=True)
    kernel = cp.RawKernel((ROOT / 'tools/visibility.cu').read_text(), 'visibility')
    result = cp.empty(len(p), cp.uint8)
    kernel(((len(p)+127)//128,), (128,), (
        cp.asarray(p), cp.asarray(n), cp.asarray(bounds), cp.asarray(faces),
        np.int32(leaves), np.int32(len(p)), np.int32(SAMPLES), result))
    values = result.get()
    print('Visibility percentiles', np.percentile(values, [0, 10, 50, 90, 100]))
    if np.ptp(values) < 20:
        raise ValueError('Unexpectedly uniform visibility')
    split = np.cumsum([len(m['p']) for m in meshes[:layers-1]])
    return np.split(values, split)


def write_glb(meshes, visibility):
    """Static PBR snapshot. Store the baked shading in linear vertex colours."""
    blob = bytearray()
    views, accessors, materials, parts, nodes = [], [], [], [], []

    images, textures = [], []

    def attribute(data, kind, component, position=False):
        a = {'bufferView': len(views), 'componentType': component, 'count': len(data), 'type': kind}
        if position:
            a.update(min=data.min(axis=0).tolist(), max=data.max(axis=0).tolist())
        if component == 5121:
            a['normalized'] = True
        views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': data.nbytes})
        blob.extend(data.tobytes())
        blob.extend(bytes(-len(blob) % 4))
        accessors.append(a)
        return len(accessors) - 1

    for i, m in enumerate(meshes):
        name = m['name']
        color = m['c']
        if i < len(visibility):
            # Viewers multiply both direct and indirect light by COLOR_0.
            # Bake a weaker factor here than the indirect-only WebGL shader.
            color = color * (.46 + .54 * visibility[i][:, None] / 255)
        rgba = np.full((len(color), 4), 255, np.uint8)
        rgba[:, :3] = np.rint(255*np.clip(color, 0, 1))
        pbr = {'metallicFactor': m['metallic'], 'roughnessFactor': m['roughness']}
        materials.append({'name': name, 'doubleSided': name in ('Arches', 'Glass'),
                          'pbrMetallicRoughness': pbr})
        attrs = {'POSITION': attribute(m['p'], 'VEC3', 5126, True),
                 'NORMAL': attribute(m['n'], 'VEC3', 5126),
                 'COLOR_0': attribute(rgba, 'VEC4', 5121)}
        if 'image' in m:
            png = base64.b64decode(m['image'])
            pbr['baseColorTexture'] = {'index': len(textures)}
            textures.append({'source': len(images)})
            images.append({'bufferView': len(views), 'mimeType': 'image/png'})
            views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(png)})
            blob.extend(png)
            blob.extend(bytes(-len(blob) % 4))
            attrs['TEXCOORD_0'] = attribute(m['uv'], 'VEC2', 5126)
            if name == 'Lettering':
                materials[-1].update(alphaMode='MASK', alphaCutoff=.23)
        component, dtype = (5123, '<u2') if len(color) <= 65535 else (5125, '<u4')
        indices = attribute(m['f'].ravel().astype(dtype), 'SCALAR', component)
        parts.append({'name': name, 'primitives': [{'attributes': attrs, 'indices': indices, 'material': i}]})
        nodes.append({'name': name, 'mesh': i})
    doc = {'asset': {'version': '2.0', 'generator': 'YNU Campus'}, 'scene': 0,
           'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': parts,
           'materials': materials, 'buffers': [{'byteLength': len(blob)}],
           'bufferViews': views, 'accessors': accessors, 'textures': textures, 'images': images}
    header = json.dumps(doc, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    target = ROOT / '模型/东门体育馆-精修.glb'
    target.parent.mkdir(exist_ok=True)
    with target.with_suffix('.tmp').open('wb') as out:
        out.write(struct.pack('<4sIII4s', b'glTF', 2, 28+len(header)+len(blob), len(header), b'JSON'))
        out.write(header)
        out.write(struct.pack('<I4s', len(blob), b'BIN\0'))
        out.write(blob)
    target.with_suffix('.tmp').replace(target)
    print(target, sum(len(m['f']) for m in meshes), 'triangles')


def main(source):
    data = json.loads(Path(source).read_text())
    c, s = np.cos(data['angle']), np.sin(data['angle'])
    rotation = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], np.float32)
    meshes = data['meshes']
    for mesh in meshes:
        unpack(mesh, rotation)
    visibility = bake(meshes, data['layers'])
    write_glb(meshes, visibility)
    payload = dict(stamp=data['stamp'], samples=SAMPLES,
                   layers=[base64.b64encode(v).decode() for v in visibility])
    target = ROOT / 'runtime/hall-ao.js'
    target.with_suffix('.tmp').write_text('const hallBake=' + json.dumps(payload) + '\n')
    target.with_suffix('.tmp').replace(target)


if __name__ == '__main__':
    main(sys.argv[1])
