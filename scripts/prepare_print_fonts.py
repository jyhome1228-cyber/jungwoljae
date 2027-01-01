"""Build local web and PDF fonts. No network access or reports are needed here.

From the repository root with Python 3.11+ and npm:

    python -m pip install fonttools==4.61.1 brotli==1.2.1
    assets=$(mktemp -d)
    npm install --prefix "$assets" --ignore-scripts --no-save pretendard@1.3.9
    curl -fL -o "$assets/NotoSansKR.ttf" https://raw.githubusercontent.com/google/fonts/4efc2774c63917927efe769ca845def6bd6debae/ofl/notosanskr/NotoSansKR%5Bwght%5D.ttf
    python scripts/prepare_print_fonts.py "$assets/out" --sources "$assets"

The source fonts are distributed under the SIL Open Font License 1.1.
Keep v2/fonts/OFL-Pretendard.txt and v2/fonts/OFL-NotoSansKR.txt with the
derivatives. Only the Wol family names identify these subset fonts.
To publish a new set, copy the two generated WOFF2 files into v2/fonts and
run python scripts/pack_print.py "$assets/out" with Pillow installed.
"""
import argparse
import hashlib
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


PRETENDARD = 'node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2'
SOURCES = {
    'Sans': (PRETENDARD, '9599f12fd42fc0bce1cd50b47a0c022e108d7aa64dd0d1bb0ed44f3282d900b4', (400, 650)),
    'Hanja': ('NotoSansKR.ttf', '194018e6b2b293a7964f037b25c0249ce1418bc9ab3c971060a03aa57861e252', (500,)),
}
STYLES = {400: 'Regular', 500: 'Medium', 650: 'DemiBold', (400, 700): 'Variable'}


def authored_characters(root):
    # Only read published source. Never include test profiles or private reports.
    patterns = ('*.html', '*.js', 'v2/*.js', 'v2/*.css', 'v2/*.html', 'v2/**/*.mjs')
    chars = set(map(chr, range(32, 127)))
    chars.update('\u00a0°‐⁄₩℃←↑↓↔↗↘①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳■□△▶◀◆◇○✓〈〉《》「」ㆍ＋．：；')
    chars.update('丁未年正月齋新年運勢節氣一二三四五六七八九十글꼴셋')
    for pattern in patterns:
        for file in root.glob(pattern):
            chars.update(c for c in file.read_text(encoding='utf-8') if ord(c) >= 32)
    return chars


def rename(font, family, style):
    name = 'Wol ' + family
    prefix = 'Wol' + family
    post = prefix + '-' + style
    names = {1: name, 2: style, 3: post, 4: name + ' ' + style, 6: post,
             16: name, 17: style, 21: name, 22: style, 25: prefix}
    for record in font['name'].names:
        if record.nameID in names:
            record.string = names[record.nameID].encode(record.getEncoding())


def build(source, output, family, chars):
    path, expected, weights = SOURCES[family]
    path = source / path
    if hashlib.sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError(f'Unexpected source version for {path}')
    font = TTFont(path, recalcTimestamp=False)
    missing = chars.difference(map(chr, font.getBestCmap()))
    if missing:
        raise ValueError(f'{family} has no glyph for {"".join(sorted(missing))!r}')

    options = subset.Options()
    options.hinting = False
    options.name_IDs = ['*']
    options.name_languages = ['*']
    options.notdef_outline = True
    sub = subset.Subsetter(options)
    sub.populate(text=''.join(sorted(chars)))
    sub.subset(font)

    for weight in (*weights, (400, 700)):
        result = instantiateVariableFont(font, {'wght': weight}, inplace=False)
        rename(result, family, STYLES[weight])
        if isinstance(weight, tuple):
            filename = output / f'{family.lower()}.woff2'
            result.flavor = 'woff2'
        else:
            filename = output / f'{family.lower()}-{weight}.ttf'
            result.flavor = None
            # The PDF writer positions Unicode glyphs individually.
            for tag in ('STAT', 'GSUB', 'GPOS', 'GDEF', 'gasp', 'BASE', 'vmtx', 'vhea', 'VORG', 'prep'):
                if tag in result:
                    del result[tag]
        result.save(filename)
        print(f'{filename}  {len(chars)} characters  {filename.stat().st_size:,} bytes')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--sources', type=Path, required=True,
                        help='Parent folder containing node_modules/pretendard and NotoSansKR.ttf')
    args = parser.parse_args()
    chars = authored_characters(Path(__file__).resolve().parents[1])
    hanja = {c for c in chars if '一' <= c <= '鿿'}
    args.output.mkdir(parents=True, exist_ok=True)
    build(args.sources, args.output, 'Sans', chars - hanja)
    build(args.sources, args.output, 'Hanja', hanja)


if __name__ == '__main__':
    main()
