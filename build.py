from pathlib import Path
import argparse, json, shutil
root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('--public', action='store_true')
args = parser.parse_args()
dist = root / 'dist'
dist.mkdir(exist_ok=True)
for file in (root / 'web').iterdir():
    shutil.copyfile(file, dist / file.name)
source = root / 'output' / 'textbook_scan'
catalog = json.loads((root / 'catalog.json').read_text(encoding='utf-8'))
catalog['pages'] = [] if args.public else [
    {'pdf_page': row['pdf_page'], 'text': row['text']}
    for row in map(json.loads, (source/'pages.jsonl').read_text(encoding='utf-8').splitlines())
]
(dist/'data.json').write_text(json.dumps(catalog,ensure_ascii=False),encoding='utf-8')
