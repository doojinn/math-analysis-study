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
        'exercise-1-1-13': (40, (.651, .073, .886, .262)),
        'exercise-1-1-18': (40, (.226, .504, .729, .645)),
        'exercise-1-1-19': (40, (.084, .782, .513, .918)),
        'exercise-1-1-20': (40, (.565, .771, .881, .916)),
        'appendix-2-1': (344, (0.1800, 0.5696, 0.7733, 0.7452)),
        'appendix-2-2': (344, (0.3160, 0.7809, 0.6227, 0.9348)),
        'appendix-2-3': (345, (0.3800, 0.0965, 0.6600, 0.2574)),
        'appendix-2-4': (345, (0.2693, 0.2939, 0.7680, 0.3826)),
        'appendix-2-5': (345, (0.2747, 0.4191, 0.7680, 0.5087)),
        'appendix-2-6': (345, (0.3600, 0.5661, 0.6800, 0.7435)),
        'appendix-2-7': (345, (0.3280, 0.7783, 0.7133, 0.9522)),
        'appendix-2-8': (346, (0.2627, 0.1200, 0.6733, 0.2922)),
        'appendix-2-9': (346, (0.2427, 0.3757, 0.7067, 0.5591)),
        'appendix-2-10': (346, (0.3880, 0.6157, 0.5640, 0.7713)),
        'appendix-2-11': (346, (0.3400, 0.8478, 0.6107, 0.9470)),
        'appendix-2-12': (347, (0.3360, 0.1026, 0.7080, 0.2313)),
        'appendix-2-13': (347, (0.3920, 0.3087, 0.6493, 0.4678)),
        'appendix-2-14': (347, (0.3507, 0.5496, 0.6933, 0.6600)),
        'appendix-2-15': (347, (0.4400, 0.7174, 0.6040, 0.9043)),
        'appendix-2-16': (348, (0.3253, 0.1243, 0.6107, 0.3009)),
        'appendix-2-17': (348, (0.3133, 0.3704, 0.6267, 0.5696)),
        'appendix-2-18': (348, (0.3067, 0.6330, 0.6347, 0.8609)),
        'appendix-2-19': (349, (0.3947, 0.1113, 0.6600, 0.2713)),
        'appendix-2-20': (349, (0.3653, 0.3287, 0.6867, 0.5400)),
        'appendix-2-21': (349, (0.3947, 0.5983, 0.6640, 0.7357)),
        'appendix-2-22': (349, (0.3813, 0.7896, 0.6787, 0.9130)),
        'appendix-2-23': (350, (0.3120, 0.0948, 0.6280, 0.1922)),
        'appendix-2-24': (350, (0.3467, 0.2470, 0.5893, 0.4122)),
        'appendix-2-25': (350, (0.3320, 0.4687, 0.6147, 0.6443)),
        'appendix-2-26': (350, (0.3320, 0.6983, 0.6107, 0.8783)),
        'appendix-2-27': (351, (0.3627, 0.1000, 0.6827, 0.2948)),
        'appendix-2-28': (351, (0.4067, 0.3374, 0.6440, 0.5043)),
        'appendix-4-1-to-2': (353, (.157, .132, .883, .34)),
        'appendix-4-3-to-4': (353, (.172, .683, .872, .853)),
        'appendix-4-5': (354, (.278, .3, .655, .572)),
        'appendix-5-1': (357, (.659, .078, .931, .221)),
        'appendix-1-1': (341, (.328, .188, .718, .329)),
        'appendix-1-2-to-3': (342, (.135, .795, .805, .945)),
        'appendix-1-4': (343, (.664, .081, .926, .254)),
        'appendix-1-6': (344, (.627, .265, .887, .428)),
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
        '1-13': (46, (.602, .42, .875, .496)),
        '1-16': (61, (.641, .584, .941, .742)),
        '1-17': (63, (.658, .506, .941, .680)),
        '1-15': (51, (.632, .555, .928, .613)),
        '1-14': (49, (.667, .236, .944, .322)),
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
