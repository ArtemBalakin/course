#!/usr/bin/env python3
"""Build the standalone Sabina course from the existing static site tree."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import re
import shutil
import sys

ORIGIN = "https://sabina-latina.kz"
OLD_ORIGIN = "https://ab-digital.kz"
ROOTS = ("courses/sabina", "kk/courses/sabina")
SHORT = {"courses/sabina": "", "kk/courses/sabina": "kk/"}
ASSET = re.compile(r"/assets/[A-Za-z0-9_./@-]+")
CANONICAL = re.compile(r'<link\b[^>]*\brel=["\x27]canonical["\x27][^>]*>', re.I)


class LocalLinks(HTMLParser):
    def __init__(self, body):
        super().__init__()
        self.paths = set()
        self.feed(body)

    def handle_starttag(self, tag, attrs):
        for attr, value in attrs:
            if attr in {"src", "href", "action"} and value:
                url = urlsplit(value)
                if (not url.netloc and not url.scheme and url.path.startswith("/")) or url.netloc == "sabina-latina.kz":
                    self.paths.add(url.path)


def transform(text):
    for src, dst in SHORT.items():
        text = text.replace(f"{OLD_ORIGIN}/{src}/", f"{ORIGIN}/{src}/")
        for at in ('"', "'", '#', '?'):
            text = text.replace(f'{ORIGIN}/{src}/{at}', f'{ORIGIN}/{dst}{at}')
            text = text.replace(f'="/{src}/{at}', f'="/{dst}{at}')
    return re.sub(r'\bhref="/"', f'href="{OLD_ORIGIN}/"', text)


def main():
    if len(sys.argv) != 3:
        raise SystemExit("Usage: build_sabina_site.py SOURCE_SITE EMPTY_OUTPUT")
    src, dst = (Path(arg).resolve() for arg in sys.argv[1:])
    if src == dst or src in dst.parents or (dst.exists() and any(dst.iterdir())):
        raise SystemExit("Use a separate empty output directory.")
    sources = [p for root in ROOTS for p in sorted((src / root).rglob("*.html"))]
    if len(sources) < 8:
        raise SystemExit("The source does not contain both language trees.")
    assets = set()
    all_links = set()
    for p in sources:
        rel = p.relative_to(src).as_posix()
        body = transform(p.read_text(encoding="utf-8"))
        target = dst / rel
        for root, short in SHORT.items():
            if rel == root + "/index.html":
                canonical = f'<link rel="canonical" href="{ORIGIN}/{short}">'
                body = CANONICAL.sub("", body).replace("</head>", canonical + "</head>", 1)
                root_html = dst / short / "index.html"
                root_html.parent.mkdir(parents=True, exist_ok=True)
                root_html.write_text(body, encoding="utf-8")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(body, encoding="utf-8")
        assets.update(ASSET.findall(body))
        all_links.update(LocalLinks(body).paths)
    done = set()
    while assets:
        url = assets.pop()
        if url in done:
            continue
        source = src / url.lstrip("/")
        if not source.is_file() or src not in source.resolve().parents:
            raise SystemExit(f"Missing or unsafe dependency: {url}")
        target = dst / url.lstrip("/")
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
        done.add(url)
        if source.suffix in {".css", ".js"}:
            assets.update(set(ASSET.findall(source.read_text(encoding="utf-8")))-done)
    for path in all_links:
        target = dst / path.lstrip("/")
        if not target.is_file() and not (target / "index.html").is_file():
            raise SystemExit(f"Local link does not resolve: {path}")
    print(f"Built {len(sources)} course pages and {len(done)} shared assets.")


if __name__ == "__main__":
    main()
