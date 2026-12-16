"""Build step: fetch chosen Rocketbox animations (MIT), convert to GLB, then pack with anim-pack.mjs."""
import subprocess, os, json, sys
RB = '/home/claude/assets_src/rb'; TOOLS = '/home/claude/tools'; WORK = '/home/claude/assets_src/animwork'
S = 'Assets/Animations/all_animations_max_motextr_static/'; XY = 'Assets/Animations/all_animations_max_motextr_xy/'
CLIPS = {
  'idle1': 'idle_neutral_01', 'idle2': 'idle_neutral_03', 'idle3': 'idle_breathe_01',
  'talk1': 'gestic_talk_neutral_01', 'talk2': 'gestic_talk_neutral_02', 'talk3': 'gestic_talk_relaxed_01', 'talk4': {'f': 'gestic_talk_self-assured_01', 'm': 'gestic_talk_neutral_03'},
  'listen1': 'gestic_listen_neutral_01', 'listen2': 'gestic_listen_relaxed_01', 'nod': 'gestic_listen_accept_01', 'deny': 'gestic_listen_deny_01',
  'think': 'gestic_thoughtful_01', 'shrug': 'gestic_shrug_01', 'present': 'gestic_presentation_right_01',
  'sit_idle1': 'sit_chair_idle_neutral_01', 'sit_idle2': 'sit_chair_breathe_01', 'sit_think': 'sit_chair_gestic_thoughtful', 'sit_shrug': 'sit_chair_gestic_shrug_01',
  'sitt_idle1': 'sit_table_idle_neutral_01', 'sitt_idle2': 'sit_table_breathe_01', 'sitt_think': 'sit_table_gestic_thoughtful',
  'walk': ('xy', 'walk_stroll_01')
}
os.makedirs(WORK, exist_ok=True)
manifest = {}
for sex in ('f', 'm'):
    for key, v in CLIPS.items():
        folder = S
        if isinstance(v, dict): v = v[sex]
        if isinstance(v, tuple): folder, v = XY, v[1]
        rel = f'{folder}{sex}_{v}.max.fbx'; out = os.path.join(WORK, f'{sex}_{key}')
        if not os.path.exists(out + '.glb'):
            subprocess.run(['git', 'checkout', 'HEAD', '--', rel], cwd=RB, check=True, capture_output=True)
            subprocess.run([TOOLS + '/FBX2glTF', '-b', '--anim-framerate', 'bake30', '-i', os.path.join(RB, rel), '-o', out], check=True, capture_output=True)
            os.remove(os.path.join(RB, rel))
        manifest[f'{sex}_{key}'] = f'{sex}_{v}'
json.dump(manifest, open(os.path.join(WORK, 'manifest.json'), 'w'), indent=1)
print(len(manifest), 'clips converted')
