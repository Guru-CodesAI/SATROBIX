"""Bundle the local static site with its fonts, model, photos and on-demand MP4 data."""
from pathlib import Path
import base64, re, sys
from html.parser import HTMLParser

root=Path(__file__).resolve().parents[1]
dist=root/'dist'
src=(dist/'index.html').read_text(encoding='utf-8')
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'SATROBIX.html'

class Markup(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.assets=set()
        self.links=set()
        self.ids=set()
        self.feed(html)
        self.close()
        assert self.links <= self.ids, self.links-self.ids

    def handle_starttag(self, tag, attrs):
        attrs=dict(attrs)
        if 'id' in attrs:
            key=attrs['id']
            assert key not in self.ids, key
            self.ids.add(key)
        for attr in ['href','src']:
            value=attrs.get(attr)
            if not value or value.startswith(('https://','data:','mailto:')):
                continue
            if value.startswith('#'):
                self.links.add(value[1:])
            else:
                self.assets.add(value)

markup=Markup(src)
for rel in markup.assets:
    assert (dist/rel).is_file(), rel

def encode(name):
    return base64.b64encode((dist/name).read_bytes()).decode('ascii')

def uri(name):
    kind={'.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'}[Path(name).suffix]
    return 'data:'+kind+';base64,'+encode(name)

src=re.sub(r'<link rel="preload"[^>]*>\s*','',src)
css=(dist/'style.css').read_text(encoding='utf-8')
for name in ('display.woff2','i.woff2','mono.woff2'):
    css=css.replace('url('+name+')','url('+uri(name)+')')
src=src.replace('<link rel="stylesheet" href="style.css">','<style>\n'+css+'\n</style>')
src=re.sub(r'(src|href)="((?:lab|media)/[^"]+\.(?:png|webp))"',lambda m: m[1]+'="'+uri(m[2])+'"',src)
def inline_script(m):
    code=(dist/m[1]).read_text(encoding='utf-8')
    if m[1]=='model.js':
        code=code.replace('earth.webp',uri('earth.webp'))
    assert '</script' not in code
    return '<script>\n'+code+'\n</script>'

src=re.sub(r'<script defer src="([\w.-]+)"></script>',inline_script,src)
payload=[]
for i in range(4):
    path=f'lab/field-{i+1}.mp4'
    assert src.count(f'href="{path}"')==1
    src=src.replace(f'href="{path}"',f'href="#player" data-packed="{i}"')
    payload.append(f'<script type="application/octet-stream" id="media-{i}">'+encode(path)+'</script>')
licences='\n'.join(p.read_text(encoding='utf-8') for p in sorted(dist.glob('*.txt'))+[root/'tools/three.txt'])
src=src.replace('</body>', '\n'.join(payload)+'\n<!--\n'+licences.replace('--','—')+'\n-->\n</body>')
test=Markup(src)
assert not test.assets, test.assets
assert src.count('type="application/octet-stream"')==4
assert src.count('data:image/webp;base64,')==24
out.write_text(src,encoding='utf-8')
print(out, out.stat().st_size, 'bytes. Checked',len(markup.assets),'asset links and',len(markup.links),'fragment targets.')
