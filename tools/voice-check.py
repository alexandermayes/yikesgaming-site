#!/usr/bin/env python3
"""Big Yikes voice check: flags site copy that drifts from the voice guide (.claude/skills/big-yikes-voice/SKILL.md).

    python tools/voice-check.py                 # pages changed since the last commit
    python tools/voice-check.py index.html bot/terms.html
    python tools/voice-check.py --rules ../hq/longhouse ../raid/src/web ../addon/BigYikesCore    # the tools' own source

A folder or a source file (.js .ts .tsx .mjs .cjs .lua .py .cs) is read for the words inside its strings, so HQ, the
raid tool, the bot and the addons get the same check as the pages. Tests, vendored code and generated files are skipped.

Two passes over the visible text of each page:
  1. Rules (instant, offline): the guide's banned words, the habits that make copy read as AI-written, "clan" (we're a
     guild), exclamation marks outside quoted game text, full stops on headings, emoji used as icons.
  2. Jev (TypeSafe's System One model) for the judgement calls rules can't make: hype or marketing tone, vague claims where
     the guide wants real numbers, and buttons that don't say what happens. Needs TYPESAFE_API_KEY (env or the Windows user
     environment); skipped without it. One request per page, one Noul question per line, so it costs fractions of a cent.
Exit code 1 when anything is flagged, so it can run as a pre-commit check.
"""
from __future__ import annotations

import html
import json
import os
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BANNED = ["unleash", "elevate", "seamless", "journey", "adventure", "dive in", "embark", "ultimate", "vibrant",
          "next-level", "game-changer", "welcome to the", "whether you're", "it's not just", "easily", "effortless",
          "at its core", "here's the thing", "and so much more", "and that's it", "that's the point", "no fuss",
          "no guesswork", "got you covered", "straight from", "takes it from there", "look no further", "crafted",
          # Retired in December 2026: the site recruits now, so the wipe jokes are gone from the copy.
          "we wipe", "we laugh", "pull again", "wiping together", "this page wiped",
          # Storybook lines and lines written for the picture.
          "by the fire", "awaits", "room in the next", "the longhouse is"]
# Habits that make copy read as AI-written. The voice guide has our own before and after for each.
HABITS = [
    (re.compile(r"\b(?:one|two|three|four|five|six) (?:steps|ways|things|clicks)\.\s+[A-Z]", re.I), "count, full stop, payoff: make it one sentence"),
    (re.compile(r"\bnot (?:just|only)\b[^.]*\bbut\b", re.I), "not X but Y: say the half that matters"),
    (re.compile(r"\bno [\w-]+, no [\w-]+", re.I), "no X, no Y: say what there is"),
    (re.compile(r"^(?:one|two|three) [\w' -]+, one [\w' -]+$", re.I), "two-part slogan heading"),
]
EMOJI = re.compile("[\U0001F300-\U0001FAFF☀-➿]")
JEV_THRESHOLD = 0.7


def typesafe_key() -> str | None:
    key = os.environ.get("TYPESAFE_API_KEY")
    if key or os.name != "nt":
        return key
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
            return str(winreg.QueryValueEx(k, "TYPESAFE_API_KEY")[0]) or None
    except OSError:
        return None


def visible_lines(markup: str) -> list[str]:
    markup = re.sub(r"(?is)<(script|style|template|svg|head)\b.*?</\1>", " ", markup)
    markup = re.sub(r"(?i)<br\s*/?>|</(p|h[1-6]|li|a|button|summary|div|span|td|th|label|figcaption|small|b|strong)>", "\n", markup)
    text = html.unescape(re.sub(r"<[^>]+>", " ", markup))
    lines = [re.sub(r"\s+", " ", l).strip() for l in text.split("\n")]
    seen, out = set(), []
    for l in lines:
        if len(l) >= 3 and re.search(r"[A-Za-z]", l) and l not in seen:
            seen.add(l)
            out.append(l)
    return out


def clipped(line: str) -> bool:
    """True when three sentences in a row have five words or fewer."""
    run = 0
    for s in re.split(r"(?<=[.?])\s+", line):
        run = run + 1 if s.endswith((".", "?")) and len(s.split()) <= 5 else 0
        if run >= 3:
            return True
    return False


SOURCE = {".js", ".mjs", ".cjs", ".ts", ".tsx", ".lua", ".py", ".cs"}
SKIP_DIRS = {"node_modules", "vendor", "tests", "test", "fixtures", "dist", "build", "__pycache__", ".git", "migrations", "sources", "layouts"}
CODE = re.compile(r"^[\w./:#\[\]=,>~+*()|^$\\-]+$|stroke-|viewBox|\b(?:SELECT|UPDATE|INSERT|DELETE FROM|PRAGMA|CREATE TABLE)\b|^\s*[MmLl]\d|\(\?[:<!=]|\bfunction\b|=>|\$\w+:|\breturn\b|\bconst\b|!==?|\]\)")


def strings_in(text: str, ext: str) -> list[str]:
    """Every string literal in a source file, comments left out. Template and f-string holes become a blank."""
    out, i, n = [], 0, len(text)
    line_comment = "--" if ext == ".lua" else "#" if ext == ".py" else "//"

    def quoted(i: int, q: str) -> tuple[str, int]:
        buf, depth = [], 0
        while i < n:
            c = text[i]
            if c == "\\" and i + 1 < n:
                buf.append({"n": "\n", "t": " "}.get(text[i + 1], text[i + 1])); i += 2; continue
            if q == "`" and text.startswith("${", i):
                depth, j = 1, i + 2
                while j < n and depth:
                    if text[j] in "'\"`":                       # a string inside the hole is read on its own
                        inner, j = quoted(j + 1, text[j]); out.append(inner); continue
                    depth += (text[j] == "{") - (text[j] == "}"); j += 1
                buf.append(" \u2026 "); i = j; continue
            if text.startswith(q, i):
                return "".join(buf), i + len(q)
            if c == "\n" and len(q) == 1 and q != "`":
                return "".join(buf), i
            buf.append(c); i += 1
        return "".join(buf), i

    while i < n:
        if text.startswith(line_comment, i) and not (ext == ".lua" and text.startswith("--[[", i)):
            i = text.find("\n", i) if "\n" in text[i:] else n; continue
        if ext == ".lua" and text.startswith("--[[", i):
            i = (text.find("]]", i) + 2) or n; continue
        if ext not in (".lua", ".py") and text.startswith("/*", i):
            i = (text.find("*/", i) + 2) or n; continue
        if ext == ".py" and (text.startswith('"""', i) or text.startswith("'''", i)):
            body, i = quoted(i + 3, text[i:i + 3])
            if "<" in body and ">" in body:                       # a page kept in a triple-quoted string; docstrings are not copy
                out.append(body)
            continue
        if ext == ".lua" and text.startswith("[[", i):
            body, i = quoted(i + 2, "]]"); out.append(body); continue
        if text[i] in "'\"" or (text[i] == "`" and ext not in (".lua", ".py", ".cs")):
            body, i = quoted(i + 1, text[i]); out.append(body); continue
        i += 1
    return out


def source_lines(text: str, ext: str) -> list[str]:
    """The lines a person could read: strings with a few words in them. Markup inside a string is read as a page."""
    seen, out = set(), []
    for s in strings_in(text, ext):
        s = re.sub(r"\|c[0-9a-fA-F]{8}|\|r|\|T[^|]*\|t|%[-0-9.]*[sdif]|\{[a-zA-Z_.\[\]'\" ]{1,40}\}", " \u2026 ", s)   # WoW colour codes, format slots, f-string holes
        if ext == ".py":
            s = re.sub(r"\{[^{}]*\}", " \u2026 ", s)                                             # any other f-string hole
        parts = visible_lines(s) if re.search(r"<[a-zA-Z/][^>]*>", s) else [re.sub(r"\s+", " ", s).strip()]
        for line in parts:
            if line in seen or len(line.split()) < 3 or not re.search(r"[a-z]{3,} [a-z]", line) or CODE.search(line):
                continue
            seen.add(line)
            out.append(line)
    return out


def source_files(folder: Path) -> list[Path]:
    return sorted(p for p in folder.rglob("*") if p.suffix in SOURCE | {".html"} and p.is_file() and not SKIP_DIRS & set(p.relative_to(folder).parts))


def heading_stops(markup: str) -> list[str]:
    """Headings and buttons that end in a full stop. Wait for the tag, because the plain text can't tell them apart."""
    out = []
    for body in re.findall(r"(?is)<(?:h[1-6]|button)\b[^>]*>(.*?)</(?:h[1-6]|button)>", re.sub(r"(?is)<(script|style|template)\b.*?</\1>", " ", markup)):
        body = body if isinstance(body, str) else body[-1]
        text = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", body))).strip()
        if text.endswith(".") and not text.endswith("..."):
            out.append(text)
    return out


def rule_flags(line: str) -> list[str]:
    low = line.lower()
    flags = [f'banned: "{w}"' for w in BANNED if re.search(r"\b" + re.escape(w) + r"\b", low)]
    if re.search(r"\bclans?\b", low):
        flags.append('say "guild", not "clan"')
    if "!" in re.sub(r'"[^"]*"|“[^”]*”', "", line) and not line.strip().endswith("Yikes!"):
        flags.append("exclamation mark outside quoted game text")
    if "—" in line:
        flags.append("em dash: use a full stop or a comma")
    if re.search(r"\bsign-ups?\b", low):
        flags.append('say "signup" (noun) or "sign up" (verb)')
    flags += [why for rx, why in HABITS if rx.search(line)]
    if clipped(line):
        flags.append("three or more very short sentences in a row: join them the way you'd say it")
    if EMOJI.search(line):
        flags.append("emoji used as an icon")
    if low.strip(" .") in ("submit", "get started", "learn more", "click here", "read more"):
        flags.append("generic button: say what happens (e.g. \"Join the Discord\")")
    return flags


def jev_flags(lines: list[str], key: str) -> dict[int, list[str]]:
    questions = {}
    for i, line in enumerate(lines[:60]):
        questions[f"hype{i}"] = {"type": "noul", "instructions": f"Is `lines[{i}]` hype or marketing-speak (sales tone, superlatives, empty excitement) instead of plain, warm guild talk?"}
        questions[f"vague{i}"] = {"type": "noul", "instructions": f"Does `lines[{i}]` make a vague claim (\"tons\", \"lots\", \"amazing\") where a real number or a specific fact would be clearer? Answer no for headings and button labels."}
    body = json.dumps({"model": "jev-latest", "state": {"site": "Big Yikes, a WoW and Valheim gaming guild", "lines": lines[:60]}, "questions": questions}).encode()
    req = urllib.request.Request("https://api.typesafe.ai/v1/systemone", data=body, method="POST",
                                 headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        answers = json.load(r)["answers"]
    out: dict[int, list[str]] = {}
    for qid, a in answers.items():
        kind, i = re.match(r"([a-z]+)(\d+)", qid).groups()
        p = float(a.get("noul", 0))
        if p >= JEV_THRESHOLD:
            out.setdefault(int(i), []).append(f"Jev: {'reads like hype' if kind == 'hype' else 'vague where a number would help'} ({p:.2f})")
    return out


def changed_pages() -> list[Path]:
    try:
        names = subprocess.run(["git", "diff", "--name-only", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.split()
        names += subprocess.run(["git", "diff", "--name-only", "--cached"], cwd=ROOT, capture_output=True, text=True).stdout.split()
    except OSError:
        names = []
    return sorted({ROOT / n for n in names if n.endswith(".html") and not n.startswith("tools/")})


def main() -> int:
    # A Windows console can't print an emoji from a flagged line; show a ? instead of stopping.
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="replace")
    rules_only = "--rules" in sys.argv
    pages = [Path(a) for a in sys.argv[1:] if a != "--rules"] or changed_pages()
    pages = [f for p in pages for f in (source_files(p) if p.is_dir() else [p])]
    if not pages:
        print("No changed pages. Pass files to check, e.g. python tools/voice-check.py index.html")
        return 0
    key = None if rules_only else typesafe_key()
    total = 0
    for page in pages:
        page = page if page.is_absolute() else ROOT / page
        markup = page.read_text(encoding="utf-8", errors="replace")
        source = page.suffix in SOURCE
        lines = source_lines(markup, page.suffix) if source else visible_lines(markup)
        flags = {i: rule_flags(l) for i, l in enumerate(lines)}
        for text in [] if source else heading_stops(markup):
            lines.append(text)
            flags[len(lines) - 1] = ["full stop on a heading or button"]
        if key and not rules_only:
            try:
                for i, f in jev_flags(lines, key).items():
                    flags[i] = flags.get(i, []) + f
            except Exception as e:
                print(f"  (Jev skipped for {page.name}: {e})")
        hits = [(lines[i], f) for i, f in flags.items() if f]
        name = page.relative_to(ROOT) if page.is_relative_to(ROOT) else page.name
        if source and not hits:
            continue                                              # a folder has many files with nothing to say
        print(f"{name}: {len(lines)} lines, {len(hits)} flagged" + (" (rules only)" if rules_only else "" if key else " (rules only; no TypeSafe key)"))
        for line, f in hits:
            print(f"  - {line[:110]}\n      {'; '.join(f)}")
        total += len(hits)
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
