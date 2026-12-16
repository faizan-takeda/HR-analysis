"""Build step: fetch chosen Microsoft Rocketbox avatars (MIT), convert FBX -> optimized GLB with WebP textures.
Run from a machine with git, FBX2glTF, Pillow, node + gltf-transform.  usage: python3 avatars.py [ids...]"""
import subprocess, sys, os, re, json, shutil, glob
from PIL import Image
import numpy as np
RB = '/home/claude/assets_src/rb'; TOOLS = '/home/claude/tools'; GT = '/home/claude/gt'
OUT = '/home/claude/Takeda-2030-Hirameki/app/public/assets/avatars'; WORK = '/home/claude/assets_src/work'
HERE = os.path.dirname(os.path.abspath(__file__))
CAST = json.load(open(os.path.join(HERE, '..', 'app', 'src', 'cast.json')))

def sh(*a, **k): return subprocess.run(a, check=True, capture_output=True, text=True, **k)

def names_from_fbx(path):
    out = subprocess.run(['strings', '-n', '3', path], capture_output=True, text=True).stdout.split('\n')
    names = []
    for i, l in enumerate(out):
        if l.startswith('SubDeformer') and i > 0 and out[i-1].startswith('blendShape1.'):
            n = out[i-1].split('.', 1)[1]
            if n not in names: names.append(n)
    return names

def build(key, src):
    out = os.path.join(OUT, key + '.glb')
    if os.path.exists(out): print('skip', key); return
    folder = ('Professions/' if re.match(r'(Business|Medical)', src) else 'Adults/') + src
    rel = 'Assets/Avatars/' + folder
    sh('git', 'checkout', 'HEAD', '--', rel, cwd=RB)
    w = os.path.join(WORK, key); os.makedirs(w, exist_ok=True)
    fbx = os.path.join(RB, rel, 'Export', src + '_facial.fbx')
    sh(TOOLS + '/FBX2glTF', '-b', '-i', fbx, '-o', os.path.join(w, 'raw'))
    names = names_from_fbx(fbx); json.dump(names, open(os.path.join(w, 'names.json'), 'w'))
    tdir = os.path.join(RB, rel, 'Textures')
    def find(suffix):
        g = glob.glob(os.path.join(tdir, '*_' + suffix + '.tga')); return g[0] if g else None
    for kind, size in (('body', 1024), ('head', 1024)):
        c = find(kind + '_color'); n = find(kind + '_normal'); s = find(kind + '_specular')
        if c: Image.open(c).convert('RGB').resize((size, size), Image.LANCZOS).save(os.path.join(w, kind + '_color.webp'), quality=86, method=6)
        if n: Image.open(n).convert('RGB').resize((size, size), Image.LANCZOS).save(os.path.join(w, kind + '_normal.webp'), quality=88, method=6)
        if s:
            sp = np.asarray(Image.open(s).convert('L').resize((512, 512), Image.LANCZOS), dtype=np.float32) / 255
            rough = np.clip((0.86 if kind == 'body' else 0.74) - sp * 0.42, 0.28, 1)
            orm = np.zeros((512, 512, 3), np.uint8); orm[..., 0] = 255; orm[..., 1] = (rough * 255).astype(np.uint8)
            Image.fromarray(orm).save(os.path.join(w, kind + '_orm.webp'), quality=82, method=6)
    o = find('opacity_color')
    if o: Image.open(o).convert('RGBA').resize((1024, 1024), Image.LANCZOS).save(os.path.join(w, 'opacity_color.webp'), quality=88, method=6)
    r = subprocess.run(['node', os.path.join(HERE, 'avatar-optimize.mjs'), os.path.join(w, 'raw.glb'), w, out, os.path.join(w, 'names.json')], capture_output=True, text=True, cwd=GT)
    print(key, src, len(names), 'targets;', r.stdout.strip(), r.stderr.strip()[-300:], os.path.getsize(out) // 1024 if os.path.exists(out) else 'FAILED', 'KB')
    prev = os.path.join(RB, rel, src + '.png')
    shutil.rmtree(os.path.join(RB, rel, 'Textures'), ignore_errors=True); shutil.rmtree(w, ignore_errors=True)

if __name__ == '__main__':
    want = sys.argv[1:]
    for key, c in CAST.items():
        if want and key not in want: continue
        build(key, c['avatar'])
