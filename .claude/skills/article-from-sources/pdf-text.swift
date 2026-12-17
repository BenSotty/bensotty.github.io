// Reads the text of PDF files with macOS PDFKit (nothing to install).
//
// Search: pdf-text search <regex> <file.pdf>...
//   Prints "file | p. N | line" for each line that matches. The match ignores case and accents,
//   so write the regex without accents. Use \b for word starts: '\barthros' finds arthrose,
//   arthrosique, but not diarthrose.
// Pages:  pdf-text pages <file.pdf> <first> <last>
//   Prints the text of these pages (numbered from 1), to read a passage found by search.
// Dump:   pdf-text dump <file.pdf>
//   Prints every line as "p. N<TAB>folded line<TAB>line", for the text cache of search.sh.
//   The first line is "#unreadable" or "#scanned" when the PDF cannot be searched.
import Foundation
import PDFKit

let fr = Locale(identifier: "fr_FR")
func fold(_ text: String) -> String { text.folding(options: [.caseInsensitive, .diacriticInsensitive], locale: fr) }

let args = CommandLine.arguments
if args.count == 3 && args[1] == "dump" {
  guard let doc = PDFDocument(url: URL(fileURLWithPath: args[2])) else { print("#unreadable"); exit(0) }
  if doc.page(at: 0)?.string == nil { print("#scanned") }
  for i in 0..<doc.pageCount {
    guard let text = doc.page(at: i)?.string else { continue }
    for line in text.components(separatedBy: .newlines) {
      let clean = line.replacingOccurrences(of: "\t", with: " ")
      print("p. \(i + 1)\t\(fold(clean))\t\(clean.trimmingCharacters(in: .whitespaces).prefix(180))")
    }
  }
  exit(0)
}

guard args.count >= 4 else {
  print("usage: pdf-text search <regex> <file.pdf>... | pdf-text pages <file.pdf> <first> <last> | pdf-text dump <file.pdf>")
  exit(1)
}

if args[1] == "pages" {
  guard let doc = PDFDocument(url: URL(fileURLWithPath: args[2])), let first = Int(args[3]) else { print("unreadable"); exit(1) }
  let last = min(Int(args.count > 4 ? args[4] : args[3]) ?? first, doc.pageCount)
  for n in max(first, 1)...max(last, 1) {
    print("===== page \(n) / \(doc.pageCount) =====")
    print(doc.page(at: n - 1)?.string ?? "")
  }
  exit(0)
}

let regex = try NSRegularExpression(pattern: fold(args[2]), options: [])
for path in args.dropFirst(3) {
  let name = (path as NSString).lastPathComponent
  guard let doc = PDFDocument(url: URL(fileURLWithPath: path)) else { print("\(name) | unreadable"); continue }
  var found = 0
  for i in 0..<doc.pageCount {
    guard let text = doc.page(at: i)?.string else { continue }
    for line in text.components(separatedBy: .newlines) {
      let folded = fold(line)
      if regex.firstMatch(in: folded, range: NSRange(folded.startIndex..., in: folded)) != nil {
        print("\(name) | p. \(i + 1) | \(line.trimmingCharacters(in: .whitespaces).prefix(180))")
        found += 1
      }
    }
  }
  if found == 0 && doc.page(at: 0)?.string == nil { print("\(name) | no text layer (scanned PDF)") }
}
