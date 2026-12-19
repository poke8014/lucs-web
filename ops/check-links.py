#!/usr/bin/env python3
"""List every relative link and input path that does not resolve. Exit 1 if there are any.

From the ICM architect skill's links.py, kept in ops/ for this repo. Run from anywhere:
    python3 -I ops/check-links.py [ROOT] [--skip FOLDER ...] [--graph FILE]
ROOT defaults to the repo root (the folder that holds ops/). Standard library only.

Checks every .md file outside dot-folders (except .claude/skills/, whose skills link into the
repo), node_modules/, archive/ and _archive/ (retired projects may link to code that is gone),
_templates/, raw/ and any folder named with --skip.
A missing link target that git ignores (a fetched image, local scratch) is skipped, not
broken: it exists only on machines that generated it, so CI can't see it either.
File names must match in letter case, as on CI's case-sensitive filesystem, even on a Mac.
  - markdown links [text](path), .md paths in consumes: / produces: frontmatter, and import
    lines such as @AGENTS.md (the one-line pointers CLAUDE.md and GEMINI.md hold).
    Web links, #anchors, {placeholders} and [[wikilinks]] are not checked.
  - backticked paths in list items under an Inputs heading, relative to the file or to ROOT.
    A reference (every-run) input must exist; any other input passes if its folder exists,
    since this run's output may not be made yet.
Fenced code blocks and inline `code` spans are not read as links.

--graph FILE also writes the graph it walked, one JSON object per line: first the root (relative
to FILE), then each file (path, type, title, description, tags) and each link between .md files.
"""
import json
import os
import re
import subprocess
import sys
import urllib.parse
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

SKIP = {"node_modules", "archive", "_archive", "_templates", "raw"}
LINK = re.compile(r"\[[^\]]*\]\((<[^>]+>|[^)\s]+)\)")
CODE_SPAN = re.compile(r"`[^`]*`")
TICK = re.compile(r"`([^`\s]+)`")
HEADING = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")
LINK_KEYS = re.compile(r"^(?:consumes|produces):\s*(.+)$", re.M)
IMPORT = re.compile(r"^@(\S+\.md)\s*$")


def front_matter(text):
    if text.startswith("---"):
        end = text.find("\n---", 3)
        if end != -1:
            return text[3:end], text[end + 4:]
    return "", text


def field(front, name):
    m = re.search(rf"^{name}:\s*(.+)$", front, re.M)
    if not m:
        return ""
    v = m.group(1).strip()
    if v[:1] not in "\"'":
        v = re.split(r"\s+#", v, maxsplit=1)[0]  # drop a YAML comment
    if len(v) > 1 and v[0] == v[-1] == '"':
        try:
            return json.loads(v)  # YAML double quotes allow \u escapes
        except ValueError:
            return v[1:-1]
    return v[1:-1] if len(v) > 1 and v[0] == v[-1] == "'" else v


def lines_outside_fences(body):
    fence = None
    for line in body.splitlines():
        s = line.lstrip()
        if s.startswith("```") or s.startswith("~~~"):
            mark = s[:3]
            fence = None if fence == mark else (fence or mark)
            continue
        if fence is None:
            yield line


def looks_like_path(s):
    if any(c in s for c in "{}<>*?|") or re.match(r"^[a-z]+:", s):
        return False
    return "/" in s or bool(re.search(r"\.\w{1,5}$", s))


def main():
    args, skip, graph_out = sys.argv[1:], set(SKIP), None
    for flag in ("--skip", "--graph"):
        if flag in args and args.index(flag) == len(args) - 1:
            sys.exit(f"{flag} needs a value\nusage: python3 -I ops/check-links.py [ROOT] [--skip FOLDER ...] [--graph FILE]")
    while "--skip" in args:
        i = args.index("--skip")
        skip.add(args[i + 1])
        del args[i:i + 2]
    if "--graph" in args:
        i = args.index("--graph")
        graph_out = Path(args[i + 1]).resolve()
        del args[i:i + 2]
    root = Path(args[0]).resolve() if args else Path(__file__).resolve().parent.parent

    def skipped(parts):
        if parts[:2] == (".claude", "skills"):
            parts = parts[2:]
        return any(p.startswith(".") or p in skip for p in parts)

    files = sorted(f for f in root.rglob("*.md") if not skipped(f.relative_to(root).parts[:-1]))
    broken, nodes, edges, checked, ignored = [], [], [], 0, 0

    def git_ignores(path):
        try:
            return subprocess.run(["git", "-C", str(root), "check-ignore", "-q", str(path)],
                                  capture_output=True).returncode == 0
        except OSError:  # no git
            return False

    listings = {}

    def exists(path):
        """path.exists(), but letter case must match too, inside the tree (CI's filesystem is case-sensitive)."""
        if not path.exists():
            return False
        try:
            parts = path.relative_to(root).parts
        except ValueError:  # outside the tree
            return True
        cur = root
        for part in parts:
            if cur not in listings:
                listings[cur] = set(os.listdir(cur))
            if part not in listings[cur]:
                return False
            cur = cur / part
        return True

    def link(f, rel, target):
        nonlocal checked, ignored
        if re.match(r"^[a-z]+:", target) or target.startswith("#") or "{" in target:
            return  # web link, anchor, or a template's {placeholder}
        checked += 1
        path = (f.parent / urllib.parse.unquote(target.split("#")[0])).resolve()
        if not exists(path):
            if git_ignores(path):
                ignored += 1
            else:
                broken.append(f"{rel}: {target}")
        elif path.suffix == ".md" and path != f.resolve():
            try:
                edges.append((rel, Path(os.path.relpath(path, root)).as_posix()))
            except ValueError:  # another drive
                pass

    for f in files:
        rel = f.relative_to(root).as_posix()
        front, body = front_matter(f.read_text(encoding="utf-8-sig", errors="replace"))
        for m in LINK_KEYS.finditer(front):
            for target in re.findall(r"[^\s\[\],\"']+\.md\b", m.group(1)):
                link(f, rel, target)
        title = field(front, "title")
        in_inputs = False
        for line in lines_outside_fences(body):
            h = HEADING.match(line)
            if h:
                in_inputs = h.group(2).strip().lower() == "inputs"
                title = title or (h.group(2) if h.group(1) == "#" else "")
                continue
            imp = IMPORT.match(line.strip())
            if imp and not re.match(r"^(~|/|[A-Za-z]:)", imp.group(1)):  # home or absolute paths aren't the tree's
                link(f, rel, imp.group(1))
            for m in LINK.finditer(CODE_SPAN.sub("", line)):
                link(f, rel, m.group(1)[1:-1] if m.group(1).startswith("<") else m.group(1))
            if in_inputs and re.match(r"\s*[-*]\s", line):
                strict = "reference" in line.lower()  # every-run inputs must already exist
                for m in TICK.finditer(line):
                    p = m.group(1)
                    if not looks_like_path(p):
                        continue
                    checked += 1
                    hits = [(f.parent / p).resolve(), (root / p).resolve()]
                    if not any(exists(h) or (not strict and h.parent.is_dir()) for h in hits):
                        broken.append(f"{rel}: input `{p}`")
        nodes.append({"node": rel, "type": field(front, "type"), "title": title or f.stem,
                      "description": field(front, "description"), "tags": field(front, "tags")})

    if graph_out:
        try:
            where = Path(os.path.relpath(root, graph_out.parent)).as_posix()
        except ValueError:  # another drive
            where = root.as_posix()
        with graph_out.open("w", encoding="utf-8", newline="\n") as out:
            out.write(json.dumps({"root": where}) + "\n")
            for n in nodes:
                out.write(json.dumps(n, ensure_ascii=False) + "\n")
            for a, b in dict.fromkeys(edges):
                out.write(json.dumps({"edge": [a, b]}, ensure_ascii=False) + "\n")

    for b in broken:
        print(b)
    note = f" ({ignored} gitignored targets skipped)" if ignored else ""
    print(f"{len(files)} files, {checked} links and inputs checked, {len(broken)} broken{note}")
    sys.exit(1 if broken else 0)


if __name__ == "__main__":
    main()
