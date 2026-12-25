"""Bundle local assets for offline use after compiling the TypeScript files."""
import base64
import re
from pathlib import Path

root = Path(__file__).parent
# A file:// page cannot fetch a sibling WAV in many browsers. Use the same
# local script in the split and standalone editions, decoded on first use.
bird = base64.b64encode((root / "音效/林间鸟鸣.wav").read_bytes()).decode("ascii")
(root / "runtime/bird-call.js").write_text(f"const birdCallWav='{bird}'\n", encoding="ascii")
page = (root / "index.html").read_text(encoding="utf-8")
css = (root / "style.css").read_text(encoding="utf-8")
page = page.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}\n</style>")


def inline(match):
    path = match.group(1)
    body = (root / path).read_text(encoding="utf-8")
    if "</script" in body.lower():
        raise ValueError(f"Unexpected closing script tag in {path}")
    if path == "vendor/three.min.js":
        license_text = (root / "vendor/three.LICENSE").read_text(encoding="utf-8")
        body = f"/*\n{license_text}*/\n{body}"
    return f"<script>\n{body}\n</script>"


page = re.sub(r'<script src="([^"]+)"></script>', inline, page)
if "<script src=" in page or '<link rel="stylesheet"' in page:
    raise ValueError("Unbundled dependency")
out = root / "云南大学呈贡校区.html"
out.with_suffix(".tmp").write_text(page, encoding="utf-8")
out.with_suffix(".tmp").replace(out)
