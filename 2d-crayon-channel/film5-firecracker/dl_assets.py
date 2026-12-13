# Download every CC0 Poly Haven asset the film uses (1k). Run from the project root:  python3 dl_assets.py
# A custom User-Agent is mandatory: Poly Haven answers 403 to Python's default one.
# Never download Poly Haven trees (hundreds of MB each); trees are procedural (town.js trees()).
import json, os, urllib.request
op = urllib.request.build_opener(); op.addheaders = [('User-Agent', 'Mozilla/5.0 (asset-fetch)')]; urllib.request.install_opener(op)
A = 'assets'
MODELS = ['street_lamp_02', 'painted_wooden_bench', 'planter_box_01', 'metal_trash_can', 'outdoor_table_chair_set_01', 'security_camera_01',
          'concrete_road_barrier', 'flood_lights', 'WoodenTable_02', 'WoodenChair_01', 'desk_lamp_arm_01', 'vintage_cabinet_01', 'potted_plant_01',
          'wall_clock', 'metal_office_desk', 'ArmChair_01']
TEXTURES = ['asphalt_02', 'clay_roof_tiles_02', 'cobblestone_floor_01', 'grey_roof_tiles', 'herringbone_brick', 'herringbone_parquet', 'painted_plaster_wall',
            'red_brick_03', 'red_brick_pavers', 'sparse_grass', 'wood_floor', 'cliff_side', 'forest_ground_04', 'red_sand', 'square_pavers']
HDRIS = ['alps_field']
def get(u, p):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    if not os.path.exists(p): urllib.request.urlretrieve(u, p)
def files(i): return json.load(urllib.request.urlopen('https://api.polyhaven.com/files/' + i))
for m in MODELS:
    try:
        g = files(m)['gltf']['1k']['gltf']; d = f'{A}/models/{m}'; get(g['url'], f'{d}/{m}.gltf')
        for k, v in g['include'].items(): get(v['url'], f'{d}/{k}')
        print('ok', m)
    except Exception as e: print('FAIL model', m, e, '-> the scene still loads (placeIn has .catch for optional props); pick another Poly Haven model')
for t in TEXTURES:
    try:
        f = files(t)
        for key, nm in [('Diffuse', 'diff'), ('nor_gl', 'nor'), ('arm', 'arm')]: get(f[key]['1k']['jpg']['url'], f'{A}/tex/{t}_{nm}.jpg')
        print('ok', t)
    except Exception as e: print('FAIL texture', t, e, '-> pick a similar Poly Haven texture and change the name in town.js')
for h in HDRIS:
    try: get(files(h)['hdri']['1k']['hdr']['url'], f'{A}/hdri/{h}.hdr'); print('ok', h)
    except Exception as e: print('FAIL hdri', h, e)
