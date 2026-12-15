#!/bin/bash
# Finds the passages about a theme in Benjamin's sources (course notes, books, articles).
#
# Usage: search.sh <slug> <regex> <spotlight term>...
#   slug            name of the research folder, e.g. arthrose
#   regex           what to look for in the text, without accents, e.g. '\barthros|coxarthr|gonarthr|osteoarthr'
#   spotlight terms words for Spotlight, to list the files that contain them, e.g. arthrose coxarthrose osteoarthritis
#
# Writes in private/articles-sources/<slug>/:
#   files.txt    the files found by Spotlight
#   passages.txt every matching line: "file | p. N | line" (PDF) or "file | l. N | line" (other files)
# Prints the files ranked by number of passages, to choose which ones to read.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
SOURCES=(
  "$HOME/Documents/travail/ostéopathie/01-Formation-initiale"
  "$HOME/Documents/travail/ostéopathie/03-Ressources/livres"
  "$HOME/Documents/travail/ostéopathie/03-Ressources/articles"
)
PDF_TEXT="$ROOT/private/outils/pdf-text"

slug="$1"; regex="$2"; shift 2
out="$ROOT/private/articles-sources/$slug"
mkdir -p "$out"

# The PDF reader is compiled once, from the Swift source next to this script
if [ ! -x "$PDF_TEXT" ]; then
  mkdir -p "$(dirname "$PDF_TEXT")"
  swiftc -O "$(dirname "$0")/pdf-text.swift" -o "$PDF_TEXT"
fi

# 1. Files that talk about the theme, from the Spotlight index (the admin folder is left out)
for dir in "${SOURCES[@]}"; do
  for term in "$@"; do
    mdfind -onlyin "$dir" "$term" 2>/dev/null || true
  done
done | grep -v "/admin/" | grep -iE '\.(pdf|md|txt|docx|doc|rtf|odt|pptx)$' | sort -u > "$out/files.txt"

# 2. Matching lines in each file. grep -i does not ignore accents: the text is folded first.
# (accents removed, lower case, one output line per input line)
fold() { perl -CSD -MUnicode::Normalize -pe '$_ = lc NFD($_); s/\pM//g'; }
: > "$out/passages.txt"
while IFS= read -r file; do
  name="$(basename "$file")"
  case "${file##*.}" in
    pdf|PDF) "$PDF_TEXT" search "$regex" "$file" 2>/dev/null >> "$out/passages.txt" || true ;;
    md|txt) text="$(cat "$file")" ;;
    docx|doc|rtf|odt) text="$(textutil -convert txt -stdout "$file" 2>/dev/null || true)" ;;
    pptx) text="$(unzip -p "$file" 'ppt/slides/*.xml' 2>/dev/null | sed -e 's/<\/a:p>/\n/g' -e 's/<[^>]*>//g' || true)" ;;
  esac
  if [[ "${file##*.}" != [pP][dD][fF] ]]; then
    paste -d'\t' <(printf '%s\n' "$text" | fold) <(printf '%s\n' "$text") \
      | grep -nE "^[^	]*($regex)" | sed -E "s/^([0-9]+):[^	]*	/$(printf '%s' "$name" | sed 's/[&/\]/\\&/g') | l. \1 | /" \
      | perl -CSD -pe 's/\r//g; $_ = substr($_, 0, 260) . "\n" if length($_) > 261' >> "$out/passages.txt" || true
  fi
done < "$out/files.txt"

echo "$(wc -l < "$out/files.txt" | tr -d ' ') files found by Spotlight, $(wc -l < "$out/passages.txt" | tr -d ' ') passages"
echo "Details: $out/passages.txt"
echo
echo "Files ranked by number of passages:"
cut -d'|' -f1 "$out/passages.txt" | sed 's/ *$//' | sort | uniq -c | sort -rn | head -40
