#!/usr/bin/env python3
"""bump.py — alza la versione dell'app in js/version.js e sw.js insieme.
Uso: python3 tools/bump.py 2.4.0 "Capitolo II: Atto IV"   (le note sono facoltative)"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
ver = sys.argv[1]; notes = sys.argv[2] if len(sys.argv) > 2 else None
v = root / 'js/version.js'; s = v.read_text()
s = re.sub(r"GAME_VERSION = '[^']*'", f"GAME_VERSION = '{ver}'", s)
if notes: s = re.sub(r"GAME_NOTES = '[^']*'", "GAME_NOTES = '" + notes.replace("'", "\\'") + "'", s)
v.write_text(s)
w = root / 'sw.js'; t = w.read_text()
w.write_text(re.sub(r"const VERSION = '[^']*'", f"const VERSION = '{ver}'", t))
print('versione', ver)
