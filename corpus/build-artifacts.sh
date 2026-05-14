#!/usr/bin/env bash
# Convert each markdown artifact in corpus/artifacts/ to a PDF that can be
# dropped into the admin Slack channel for ingestion via read_pdf.
#
# Requires pandoc. Install with:
#   brew install pandoc                    # macOS
#   apt install pandoc                     # Debian/Ubuntu
# A LaTeX engine is also needed for PDF output:
#   brew install --cask basictex           # macOS, small
#   apt install texlive-xetex              # Debian/Ubuntu
#
# If you'd rather skip LaTeX, run with FORMAT=html and convert to PDF in
# your browser via Print → Save as PDF.

set -euo pipefail
cd "$(dirname "$0")/artifacts"

if ! command -v pandoc >/dev/null 2>&1; then
  echo "pandoc is required. Install with 'brew install pandoc' or 'apt install pandoc'." >&2
  exit 1
fi

FORMAT="${FORMAT:-pdf}"
shopt -s nullglob

for f in *.md; do
  out="${f%.md}.${FORMAT}"
  echo "Building $out..."
  pandoc "$f" -o "$out" -V geometry:margin=1in
done

echo
echo "Done. Output in $(pwd)"
echo "Drop the .${FORMAT} files into the admin Slack channel and the bot will index them."
