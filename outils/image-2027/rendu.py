from playwright.sync_api import sync_playwright
import base64
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':2400,'height':1120}); g.on('pageerror',lambda e:print('ERR',e)); g.goto('file:///home/claude/refonte/oiseau.html'); g.wait_for_timeout(500)
    d=g.evaluate("document.getElementById('c').toDataURL('image/png')"); open('oiseau.png','wb').write(base64.b64decode(d.split(',')[1])); b.close()
from PIL import Image
i=Image.open('oiseau.png').convert('RGB'); i.save('oiseau.webp',quality=82); i.resize((1500,700)).save('/tmp/oiseau.png')
import os; print(os.path.getsize('oiseau.webp'))
