#!/bin/bash
# Finds the passages about a theme in Benjamin's sources (course notes, books, articles).
#
# Usage: search.sh <slug> <regex> <spotlight term>...
#   slug            name of the research folder, e.g. arthrose
#   regex           what to look for in the text, without accents, e.g. '\barthros|coxarthr|gonarthr|osteoarthr'
#   spotlight terms words for Spotlight, to list the files that contain them, e.g. arthrose coxarthrose osteoarthritis
#        search.sh --warm
#   Fills the text cache for every document of the sources, to make the first search fast too.
#
# Writes in private/articles-sources/<slug>/:
#   files.txt    the files found by Spotlight
#   passages.txt every matching line: "file | p. N | line" (PDF) or "file | l. N | line" (other files)
# Prints the files ranked by number of passages, to choose which ones to read.
#
# The text of each document is read once and kept in private/cache/textes/ (one line per line of
# the document: "p. N" or "l. N", the line without accents and in lower case, the line itself).
# A cached text is read again only when the document is newer than it.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
SOURCES=(
  "$HOME/Documents/travail/ostéopathie/01-Formation-initiale"
  "$HOME/Documents/travail/ostéopathie/03-Ressources/livres"
  "$HOME/Documents/travail/ostéopathie/03-Ressources/articles"
)
PDF_TEXT="$ROOT/private/outils/pdf-text"
CACHE="$ROOT/private/cache/textes"
EXTENSIONS='\.(pdf|md|txt|docx|doc|rtf|odt|pptx)$'

# Accents removed, lower case, one output line per input line
fold() { perl -CSD -MUnicode::Normalize -pe '$_ = lc NFD($_); s/\pM//g'; }
# Paths in one Unicode form (Spotlight writes "é" as "e" + accent, find as "é"), so a document has a single cache entry
nfc() { perl -CSD -MUnicode::Normalize -pe '$_ = NFC($_)'; }
cache_of() { printf '%s/%s.tsv' "$CACHE" "$(md5 -q -s "$1")"; }

# Called by xargs, in parallel: writes the cached text of one document
if [ "${1:-}" = "--extract" ]; then
  file="$2"; target="$(cache_of "$file")"
  case "${file##*.}" in
    pdf|PDF) "$PDF_TEXT" dump "$file" > "$target.$$.tmp" 2>/dev/null || echo "#unreadable" > "$target.$$.tmp" ;;
    *)
      case "${file##*.}" in
        md|txt) text="$(cat "$file")" ;;
        docx|doc|rtf|odt) text="$(textutil -convert txt -stdout "$file" 2>/dev/null || true)" ;;
        pptx) text="$(unzip -p "$file" 'ppt/slides/*.xml' 2>/dev/null | sed -e 's/<\/a:p>/\n/g' -e 's/<[^>]*>//g' || true)" ;;
        *) text="" ;;
      esac
      paste -d'\t' <(printf '%s\n' "$text" | fold) <(printf '%s\n' "$text") | awk '{print "l. " NR "\t" $0}' > "$target.$$.tmp"
      ;;
  esac
  mv "$target.$$.tmp" "$target"
  exit 0
fi

# The PDF reader is compiled once, from the Swift source next to this script
if [ ! -x "$PDF_TEXT" ] || [ "$(dirname "$0")/pdf-text.swift" -nt "$PDF_TEXT" ]; then
  mkdir -p "$(dirname "$PDF_TEXT")"
  swiftc -O "$(dirname "$0")/pdf-text.swift" -o "$PDF_TEXT"
fi
mkdir -p "$CACHE"

# Reads, 8 at a time, the documents of the list (one path per line) that are not cached yet
fill_cache() {
  while IFS= read -r file; do
    target="$(cache_of "$file")"
    [ "$target" -nt "$file" ] || printf '%s\0' "$file"
  done < "$1" | xargs -0 -n 1 -P 8 "$0" --extract
}

if [ "${1:-}" = "--warm" ]; then
  list="$(mktemp)"
  find "${SOURCES[@]}" -type f 2>/dev/null | grep -v "/admin/" | grep -iE "$EXTENSIONS" | nfc > "$list" || true
  echo "$(wc -l < "$list" | tr -d ' ') documents, reading those not cached yet…"
  fill_cache "$list"
  rm -f "$list"
  echo "Cache ready: $CACHE"
  exit 0
fi

slug="$1"; regex="$2"; shift 2
out="$ROOT/private/articles-sources/$slug"
mkdir -p "$out"

# 1. Files that talk about the theme, from the Spotlight index (the admin folder is left out)
for dir in "${SOURCES[@]}"; do
  for term in "$@"; do
    mdfind -onlyin "$dir" "$term" 2>/dev/null || true
  done
done | grep -v "/admin/" | grep -iE "$EXTENSIONS" | nfc | sort -u > "$out/files.txt"

# 2. Text of each file, read only if it is not cached yet
fill_cache "$out/files.txt"

# 3. Matching lines, searched in the folded text (2nd column) of each cached file.
# The regex is folded the same way, except escapes such as \S or \W, which must keep their case.
folded_regex="$(printf '%s\n' "$regex" | perl -CSD -MUnicode::Normalize -pe '$_ = NFD($_); s/\pM//g; s/(\\.)|(\p{Lu})/defined $1 ? $1 : lc $2/ge')"
: > "$out/passages.txt"
while IFS= read -r file; do
  name="$(basename "$file")"
  target="$(cache_of "$file")"
  [ -f "$target" ] || continue
  escaped="$(printf '%s' "$name" | sed 's/[&/\]/\\&/g')"
  case "${file##*.}" in
    pdf|PDF)
      first="$(head -n 1 "$target")"
      if [ "$first" = "#unreadable" ]; then echo "$name | unreadable" >> "$out/passages.txt"; continue; fi
      matches="$(grep -aE "^p\. [0-9]+	[^	]*($folded_regex)" "$target" || true)"
      if [ -n "$matches" ]; then
        printf '%s\n' "$matches" | sed -E "s/^(p\. [0-9]+)	[^	]*	/$escaped | \1 | /" >> "$out/passages.txt"
      elif [ "$first" = "#scanned" ]; then
        echo "$name | no text layer (scanned PDF)" >> "$out/passages.txt"
      fi
      ;;
    *)
      grep -aE "^l\. [0-9]+	[^	]*($folded_regex)" "$target" \
        | sed -E "s/^(l\. [0-9]+)	[^	]*	/$escaped | \1 | /" \
        | perl -CSD -pe 's/\r//g; $_ = substr($_, 0, 260) . "\n" if length($_) > 261' >> "$out/passages.txt" || true
      ;;
  esac
done < "$out/files.txt"

echo "$(wc -l < "$out/files.txt" | tr -d ' ') files found by Spotlight, $(wc -l < "$out/passages.txt" | tr -d ' ') passages"
echo "Details: $out/passages.txt"
echo
echo "Files ranked by number of passages:"
cut -d'|' -f1 "$out/passages.txt" | sed 's/ *$//' | sort | uniq -c | sort -rn | head -40
