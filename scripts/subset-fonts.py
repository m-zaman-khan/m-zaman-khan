"""Subset the portfolio's three fonts to the characters the README images use, as WOFF.
Run once: python scripts/subset-fonts.py <portfolio assets/fonts dir>"""
import sys, pathlib
from fontTools import subset

if len(sys.argv) < 2:
    sys.exit("usage: python scripts/subset-fonts.py <portfolio assets/fonts dir>")
SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path(__file__).resolve().parent.parent / "fonts"
UNICODES = list(range(0x20, 0x7F)) + [0xA0, 0xA3, 0xD7, 0x2019, 0x2026]
for name in ["bricolage-800", "geist-400", "geist-mono-400"]:
    opts = subset.Options()
    opts.flavor = "woff"
    opts.layout_features = ["kern", "liga", "calt", "tnum"]
    opts.name_IDs = ["*"]
    font = subset.load_font(str(SRC / f"{name}.ttf"), opts)
    s = subset.Subsetter(opts)
    s.populate(unicodes=UNICODES)
    s.subset(font)
    out = OUT / f"{name}.woff"
    subset.save_font(font, str(out), opts)
    print(f"{out.name}: {out.stat().st_size // 1024} KB")
