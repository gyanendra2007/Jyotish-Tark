"""Write <page>.en.json from {index: English} (other entries null) and merge. usage: python3 put.py PAGE < map.json"""
import json, sys, os, subprocess
H = os.path.dirname(os.path.abspath(__file__)); page = sys.argv[1]
keys = json.load(open(os.path.join(H, page + '.keys.json'), encoding='utf-8'))
m = {int(k): v for k, v in json.load(sys.stdin).items()}
json.dump([m.get(i) for i in range(len(keys))], open(os.path.join(H, page + '.en.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
subprocess.run([sys.executable, os.path.join(H, 'merge.py'), page])
