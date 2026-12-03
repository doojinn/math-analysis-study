from pathlib import Path
import argparse, json, shutil
import re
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
catalog['sourceQuestions'] = [] if args.public else [
    ['3.5.3','下列反常积分收敛的是哪一个？',
     ['∫₀^∞ dx/√(x²+1)','∫₁^∞ (ln x)/x² dx','∫₀¹ dx/x','∫₀^∞ x/(1+x²) dx'],
     1,'第二项分部积分后收敛。第一、四项在无穷远处与 1/x 同阶，第三项在 0 处发散。',
     'practice','冯建轩《考研数学66000》· PDF 第 2039 页 · 原题 1201'],
    ['3.5.4','下列广义积分发散的是哪一个？',
     ['∫₀¹ x^(−0.5) dx','∫₁^∞ x^(−1.5) dx','∫₀¹ dx/x','∫₁^∞ x^(−1.1) dx'],
     2,'第三项的截断积分是 −ln ε，ε 趋于 0 时趋于正无穷。',
     'practice','冯建轩《考研数学66000》· PDF 第 2039 页 · 原题 1203'],
]
catalog['pages'] = [] if args.public else [
    {'pdf_page': row['pdf_page'], 'text': row['text']}
    for row in map(json.loads, (source/'pages.jsonl').read_text(encoding='utf-8').splitlines())
]
(dist/'data.json').write_text(json.dumps(catalog,ensure_ascii=False),encoding='utf-8')
def reading_blocks(text):
    blocks = []
    paragraph = []
    def flush():
        if paragraph:
            blocks.append({'kind':'text','text':' '.join(paragraph)})
            paragraph.clear()
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            flush()
        elif re.match(r'^(第[一二三四五六七八九十]+[章节]|定义\s*\d|定理\s*\d|例\s*\d|习题|附录|部分习题答案|参考文献)',line):
            flush()
            blocks.append({'kind':'heading','text':line})
        elif len(line) < 20 or re.search(r'[=∫∑→√∞]',line):
            flush()
            blocks.append({'kind':'source-line','text':line})
        else:
            paragraph.append(line)
            if line.endswith(('。','？','！','：')):
                flush()
    flush()
    return blocks

drafts = [{'page':p['pdf_page'],'blocks':reading_blocks(p['text'])} for p in catalog['pages']]
(dist/'drafts.json').write_text(json.dumps(drafts,ensure_ascii=False),encoding='utf-8')
if not args.public:
    import pypdfium2
    images = dist / 'book'
    images.mkdir(exist_ok=True)
    with pypdfium2.PdfDocument(str(root/'数分上教材.pdf')) as book:
        for index, page in enumerate(book, 1):
            target = images / f'{index}.jpg'
            if not target.exists():
                bitmap = page.render(scale=2)
                bitmap.to_pil().convert('RGB').save(target, quality=89, optimize=True)
                bitmap.close()
            page.close()
    # Each rectangle uses fractions of the rendered source page.
    figures = {
        'appendix-4-1-to-2': (353, (.157, .132, .883, .34)),
        'appendix-4-3-to-4': (353, (.172, .683, .872, .853)),
        'appendix-4-5': (354, (.278, .3, .655, .572)),
        'appendix-5-1': (357, (.659, .078, .931, .221)),
        'appendix-1-1': (341, (.328, .188, .718, .329)),
        'appendix-1-4': (343, (.664, .081, .926, .254)),
        'appendix-1-5': (343, (.662, .787, .924, .941)),
        '1-1': (26, (.19, .069, .747, .212)),
        '1-2': (27, (.77, .08, .94, .236)),
        '1-3': (27, (.67, .781, .944, .889)),
        '1-4': (31, (.25, .062, .81, .343)),
        '1-5-to-7': (32, (.04, .738, .92, .969)),
        '1-8': (33, (.654, .746, .943, .948)),
        '1-9': (35, (.298, .33, .79, .451)),
        '1-10': (37, (.67, .077, .94, .27)),
        '1-11': (38, (.175, .098, .757, .303)),
        '1-12': (45, (.55, .86, .95, .95)),
        '3-1-to-2': (190, (.175, .231, .783, .409)),
        '3-3': (191, (.598, .732, .931, .802)),
        '3-4': (194, (.053, .575, .911, .741)),
        '3-5': (195, (.591, .64, .924, .844)),
        '3-6': (200, (.592, .25, .88, .406)),
        '3-12-to-13': (236, (.116, .65, .83, .842)),
        '3-14': (237, (.613, .374, .938, .602)),
        '3-15': (238, (.12, .145, .815, .55)),
        '3-16': (239, (.677, .591, .94, .781)),
        '3-17': (240, (.577, .516, .864, .669)),
        '3-18': (241, (.591, .369, .941, .428)),
        '3-19': (241, (.641, .687, .943, .894)),
        '2-1': (109, (.63, .258, .94, .315)),
        '2-2': (110, (.58, .087, .88, .254)),
        '2-3': (114, (.62, .077, .875, .224)),
        '2-4-to-5': (114, (.138, .399, .816, .579)),
        '2-6': (115, (.212, .147, .844, .417)),
        '2-11': (142, (.608, .574, .877, .746)),
        'exercise-2-1-6': (119, (.248, .738, .834, .884)),
        'answer-2-1-6': (370, (.072, .647, .557, .78)),
    }
    from PIL import Image
    for name, (page_number, rectangle) in figures.items():
        with Image.open(images / f'{page_number}.jpg') as page_image:
            width, height = page_image.size
            box = tuple(round(value * size) for value, size in zip(rectangle, (width, height, width, height)))
            page_image.crop(box).save(images / f'figure-{name}.jpg', quality=95)
elif (dist/'book').exists():
    shutil.rmtree(dist/'book')
