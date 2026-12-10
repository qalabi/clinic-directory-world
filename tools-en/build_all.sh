#!/bin/sh
# The whole English tree, in order. Run from /tmp/cw.
set -e
cd /tmp/cw
python3 tools-en/build_en.py
python3 tools-en/add_switch_ar.py
python3 tools-en/build_js3.py
python3 tools-en/fix_rows.py
python3 tools-en/copy_en.py
python3 tools-en/copy2.py
python3 tools-en/fix_extra.py
python3 tools-en/add_sitemap.py 2>/dev/null || true
echo "build_all done"
