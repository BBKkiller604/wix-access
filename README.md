# wix-access

Website files for Grid Haven Electrical Solutions (www.gridhavenelectricalsolutions.com), hosted on Wix.

| Folder | What it is |
| --- | --- |
| `gridhaven-v3/` | New 3D version. Preview only, not live yet. |
| `gridhaven-redesign/` | Current design. `live/` holds the exact files on the live site. |
| `original-site-backup/` | The site as it was before any redesign. |

To view a version, run `python3 -m http.server` inside its folder and open http://localhost:8000.
The 3D version loads three.js 0.170.0 from cdn.jsdelivr.net.

`gridhaven-v3/` uses local photos and videos from `media/`. Point these at the Wix media addresses before putting it live, as `gridhaven-redesign/live/` does.
