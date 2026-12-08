"""Subsets the embedded fonts to the letters one picture uses. Reads JSON from stdin:
{"jobs": [{"id": "header-light.svg", "text": "...", "fonts": ["display", "body"]}]}
and prints {"header-light.svg": {"display": "<base64>", ...}, "flavor": "woff2" | "woff"}.
Called once per build by src/fonts.mjs; WOFF2 when brotli is installed, WOFF otherwise."""
import base64, io, json, pathlib, sys
from fontTools import subset
from fontTools.ttLib import TTFont

FONTS = pathlib.Path(__file__).resolve().parent.parent / "fonts"
FILES = {"display": "bricolage-800.woff", "body": "geist-400.woff", "mono": "geist-mono-400.woff"}
try:
    import brotli  # noqa: F401
    FLAVOR = "woff2"
except ImportError:
    FLAVOR = "woff"

out = {"flavor": FLAVOR}
for job in json.load(sys.stdin)["jobs"]:
    faces = {}
    for name in job["fonts"]:
        opts = subset.Options()
        opts.flavor = FLAVOR
        opts.layout_features = ["kern", "liga", "calt", "tnum"]
        opts.name_IDs = ["*"]
        font = TTFont(str(FONTS / FILES[name]))
        s = subset.Subsetter(opts)
        s.populate(text=job["text"] + " ")
        s.subset(font)
        buf = io.BytesIO()
        font.flavor = FLAVOR
        font.save(buf)
        faces[name] = base64.b64encode(buf.getvalue()).decode()
    out[job["id"]] = faces
json.dump(out, sys.stdout)
