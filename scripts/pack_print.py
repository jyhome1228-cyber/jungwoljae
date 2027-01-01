"""Pack the three licensed font subsets and original brand artwork for client-side PDF export.

Run from this project's root with Python, fonttools and Pillow. Supply the directory
containing sans-400.ttf, sans-650.ttf and hanja-500.ttf (static web font instances).
Compression happens at build time. No names, reports or other personal data go here.
"""
import json, struct, sys, zlib
from pathlib import Path
from xml.etree import ElementTree
from fontTools.pens.basePen import BasePen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont
from PIL import Image
from io import BytesIO

class Logo(BasePen):
    def __init__(self):
        super().__init__(None)
        self.ops = []
    def op(self, name, *points):
        args = [str(round(v, 3)) for point in points for v in point]
        self.ops.append(' '.join(args + [name]))
    def _moveTo(self, p): self.op('m', p)
    def _lineTo(self, p): self.op('l', p)
    def _curveToOne(self, a, b, c): self.op('c', a, b, c)
    def _closePath(self): self.op('h')

def pack(directory):
    parts = []
    def add(data):
        parts.append(struct.pack('>I', len(data)) + data)
    for name in ('sans-400', 'sans-650', 'hanja-500'):
        path = directory / (name + '.ttf')
        f = TTFont(path)
        units = f['head'].unitsPerEm
        pt = lambda value: round(value * 1000 / units)
        head = f['head']
        metrics = dict(name=f['name'].getDebugName(6), size=path.stat().st_size,
                       bbox=[pt(getattr(head, key)) for key in ('xMin','yMin','xMax','yMax')],
                       asc=pt(f['hhea'].ascent), desc=pt(f['hhea'].descent))
        add(json.dumps(metrics).encode())
        add(b''.join(struct.pack('>HHH', cp, f.getGlyphID(g), pt(f['hmtx'][g][0]))
                     for cp,g in f.getBestCmap().items() if 0 < cp < 65536))
        add(zlib.compress(path.read_bytes(),9))
    logo = Logo()
    for e in ElementTree.parse('logo.svg').iter('{http://www.w3.org/2000/svg}path'):
        parse_path(e.attrib['d'], logo)
        logo.op('f')
    add(zlib.compress(('\n'.join(logo.ops)+'\n').encode(),9))
    with Image.open('v2/images/moon.webp') as im:
        art = BytesIO()
        im.convert('RGB').save(art,'JPEG',quality=80,optimize=True)
        assert im.size == (1760,784)
        Path('v2/images/print.jpg').write_bytes(art.getvalue())
    Path('v2/fonts/print.jwf').write_bytes(b'JWP1'+b''.join(parts))

if __name__ == '__main__':
    pack(Path(sys.argv[1]))
