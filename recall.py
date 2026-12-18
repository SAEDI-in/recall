"""Recall • Search UTF-8 notes locally. Run python3 recall.py search-terms"""
import argparse
from pathlib import Path


def search(folder, query):
    terms = query.casefold().split()
    for path in folder.rglob("*"):
        if path.suffix.lower() not in (".txt", ".md") or path.is_symlink() or not path.is_file():
            continue
        try:
            with path.open(encoding="utf-8", errors="replace") as notes:
                for number, line in enumerate(notes, 1):
                    if all(term in line.casefold() for term in terms):
                        yield path.relative_to(folder), number, line.strip()[:180]
        except OSError:
            continue


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query", nargs="+")
    parser.add_argument("--folder", type=Path, default=Path.cwd())
    args = parser.parse_args()
    for name, line, snippet in search(args.folder, " ".join(args.query)):
        print(f"{name}:{line}  {snippet}")

# MIT License
# 
# Copyright (c) 2026 SAEDI Labs contributors
# 
# Permission is hereby granted, free of charge, to any person obtaining a copy
# of this software and associated documentation files (the "Software"), to deal
# in the Software without restriction, including without limitation the rights
# to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
# copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions:
# 
# The above copyright notice and this permission notice shall be included in all
# copies or substantial portions of the Software.
# 
# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
# IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
# FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
# AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
# LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
# OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
# SOFTWARE.
