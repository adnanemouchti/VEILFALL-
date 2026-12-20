"""Joins src/ and assets/ into one self-contained veilfall.html. Run: python build.py"""
import base64, pathlib, re
root = pathlib.Path(__file__).resolve().parent
js = '\n'.join(p.read_text() for p in sorted((root/'src/js').glob('*.js')))
def data(kind, path):
    return f'data:{kind};base64,' + base64.b64encode((root/'assets'/path).read_bytes()).decode()
js = re.sub(r'\{\{audio/(\w+)\}\}', lambda m: data('audio/wav', f'audio/{m[1]}.wav'), js)
js = re.sub(r'\{\{(\w+/\w+)\}\}', lambda m: data('image/png', f'{m[1]}.png'), js)
html = (root/'src/index.html').read_text().replace('/*JS*/', js)
(root/'veilfall.html').write_text(html)
print('built veilfall.html', len(html)//1024, 'KB')
