"""Build live/ from the source files: same site, with photos and videos served by Wix."""
import re, shutil
from pathlib import Path
here = Path(__file__).parent
IDS = {'residential': 'c8f4ded13ab14a88a01cf3f5cc6dc765', 'commercial': 'f3f2eceae72049d78aab16d39034a207', 'panel': 'b8c07978c8ff4f59b3117e3d0ef4a701',
       'ev': '853f949069374a3395a0a57da1d9e6cf', 'switchgear': '5482d7cc7286490197f1304e83e0a076', 'lighting': '39915c600fa746b0b90d8ad4dd45b455',
       'roughin': '6e4f9ac27ce24324b3958a9c72e3c8da', 'testing': '2ee1f2978a804877a731a4385249ed38'}
VID = {'band': '626f21323d69499eb51c645cc244c8ad', 'onsite': '305065fbe3d7474b9ffdeffa774fdb5e'}
def img(i, name, w, h, ext='jpg'):
    return f'https://static.wixstatic.com/media/db82bd_{i}~mv2.{ext}/v1/fill/w_{w},h_{h},al_c,q_82,enc_auto/{name}.{ext}'
def swap(s):
    s = s.replace('media/band.jpg', img(IDS['roughin'], 'band', 1600, 900))
    s = s.replace('media/onsite.jpg', img('a5d943c9bb37463a89d78a543b5770cb', 'onsite', 1280, 720, 'jpeg'))
    s = re.sub(r'media/(band|onsite)\.mp4', lambda m: f'https://video.wixstatic.com/video/db82bd_{VID[m[1]]}/file', s)
    s = s.replace('url(media/commercial.jpg)', f"url({img(IDS['commercial'], 'commercial', 1400, 1400)})")
    return re.sub(r'media/([a-z]+)\.jpg', lambda m: img(IDS[m[1]], m[1], 800, 800), s)
out = here / 'live'
out.mkdir(exist_ok=True)
for f in ('index.html', 'site.css'):
    t = swap((here / f).read_text())
    assert 'media/' not in t.replace('.com/media/', ''), f
    (out / f).write_text(t)
for f in ('site.js', 'grid.js', 'logo.png', 'mark.png'):
    shutil.copy(here / f, out / f)
