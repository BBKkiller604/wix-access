# wix-access

Website files for Grid Haven Electrical Solutions (www.gridhavenelectricalsolutions.com), hosted on Wix.

| Folder | What it is |
| --- | --- |
| `gridhaven-v3/` | Current 3D design. `live/` holds the exact files on the live site. |
| `gridhaven-redesign/` | The previous design. `live/` holds the files that were on the site until 30 December 2026. |
| `original-site-backup/` | The site as it was before any redesign. |

To view a version, run `python3 -m http.server` inside its folder and open http://localhost:8000.
The 3D version loads three.js 0.170.0 from cdn.jsdelivr.net.

`gridhaven-v3/` uses local photos and videos from `media/`. After changing it, run `python3 gridhaven-v3/build_live.py` to rebuild `live/` with the Wix-hosted ones, then upload the changed files. Raise the `?v=` numbers in `index.html` when a stylesheet or script changes.
