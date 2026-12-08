# Extra CC0 Poly Haven assets for the prison film. python3 dl_assets3.py  (into assets3/)
import json, os, urllib.request
op = urllib.request.build_opener(); op.addheaders = [('User-Agent', 'Mozilla/5.0 (asset-fetch)')]; urllib.request.install_opener(op)
A = 'assets3'
MODELS = ['street_rat', 'old_bed_frame', 'WetFloorSign_01', 'caged_hanging_light', 'vintage_flashlight', 'cross_pein_hammer', 'large_iron_gate',
          'security_camera_02', 'cardboard_box_01', 'hand_truck', 'industrial_wall_lamp', 'security_light', 'Barrel_01', 'trashbag', 'wooden_bucket_01',
          'vintage_radio_transceiver', 'SchoolChair_01', 'mounted_fluorescent_lights', 'modular_chainlink_fence', 'metal_toolbox', 'binder_notebook', 'plastic_broom', 'wooden_spoon']
TEXTURES = ['concrete_block_wall', 'concrete_floor_02', 'plastered_wall', 'marble_tiles', 'dark_paneled_wood', 'old_wooden_floor_01', 'excavated_soil_wall',
            'dirty_tiles', 'grey_plaster', 'brick_wall_006', 'concrete_pavement', 'metal_plate_02', 'floor_tiles_06', 'rusty_metal_02', 'concrete_wall_008']
def get(u, p):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    if not os.path.exists(p): urllib.request.urlretrieve(u, p)
def files(i): return json.load(urllib.request.urlopen('https://api.polyhaven.com/files/' + i))
for m in MODELS:
    try:
        g = files(m)['gltf']['1k']['gltf']; d = f'{A}/models/{m}'; get(g['url'], f'{d}/{m}.gltf')
        for k, v in g['include'].items(): get(v['url'], f'{d}/{k}')
        print('ok', m, flush=True)
    except Exception as e: print('FAIL model', m, e, flush=True)
for t in TEXTURES:
    try:
        f = files(t)
        for key, nm in [('Diffuse', 'diff'), ('nor_gl', 'nor'), ('arm', 'arm')]: get(f[key]['1k']['jpg']['url'], f'{A}/tex/{t}_{nm}.jpg')
        print('ok', t, flush=True)
    except Exception as e: print('FAIL texture', t, e, flush=True)
