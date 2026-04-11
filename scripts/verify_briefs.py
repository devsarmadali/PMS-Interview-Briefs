import re
import os
from collections import Counter

FILE = r"c:\Users\SA\Documents\PMS- Interview\markdown\PMS_CSS_Book_Research_Briefs.md"
BOOKS_MD = r"c:\Users\SA\Documents\PMS- Interview\markdown\books.md"

with open(FILE, "r", encoding="utf-8") as f:
    lines = f.readlines()

total_lines = len(lines)
file_size = os.path.getsize(FILE)

print("=" * 60)
print("  DOCUMENT VERIFICATION REPORT")
print("=" * 60)
print(f"File: {FILE}")
print(f"Total Lines: {total_lines}")
print(f"File Size: {file_size:,} bytes")
print()

# 1. EXTRACT ALL HEADERS
print("--- 1. BOOK HEADER EXTRACTION ---")
headers = []
pattern = re.compile(r"^#\s+(Book\s+\d+|Extra Book[^:]*):(.+)$")
for i, line in enumerate(lines):
    m = pattern.match(line.strip())
    if m:
        headers.append({
            "line": i + 1,
            "number": m.group(1).strip(),
            "title": m.group(2).strip(),
            "full": line.strip()
        })

print(f"Found {len(headers)} book headers.")
for h in headers:
    print(f"  Line {h['line']:>5}: {h['number']}: {h['title']}")
print()

# 2. SEQUENCE CHECK (Books 1-31)
print("--- 2. SEQUENCE CHECK (Books 1-31) ---")
errors = []
warnings = []

core_books = [h for h in headers if re.match(r"^Book \d+$", h["number"])]
found_nums = []
for b in core_books:
    m2 = re.match(r"Book (\d+)", b["number"])
    if m2:
        found_nums.append(int(m2.group(1)))

expected = set(range(1, 32))
found_set = set(found_nums)
missing = sorted(expected - found_set)
extras_in_core = sorted(found_set - expected)

if not missing:
    print("  [PASS] All books 1-31 present.")
else:
    msg = f"  [FAIL] Missing books: {missing}"
    print(msg)
    errors.append(msg)

if extras_in_core:
    msg = f"  [WARN] Unexpected book numbers: {extras_in_core}"
    print(msg)
    warnings.append(msg)

# Check duplicates
num_counts = Counter(found_nums)
dups = {k: v for k, v in num_counts.items() if v > 1}
if not dups:
    print("  [PASS] No duplicate book numbers.")
else:
    for num, count in dups.items():
        msg = f"  [FAIL] Book {num} appears {count} times!"
        print(msg)
        errors.append(msg)

# Check order
out_of_order = False
for i2 in range(1, len(core_books)):
    prev_n = int(re.match(r"Book (\d+)", core_books[i2-1]["number"]).group(1))
    curr_n = int(re.match(r"Book (\d+)", core_books[i2]["number"]).group(1))
    if curr_n <= prev_n:
        msg = f"  [FAIL] Book {curr_n} (line {core_books[i2]['line']}) comes after Book {prev_n} - OUT OF ORDER!"
        print(msg)
        errors.append(msg)
        out_of_order = True

if not out_of_order:
    print("  [PASS] Books are in ascending sequential order.")
print()

# 3. BRIEF SIZE CHECK
print("--- 3. BRIEF SIZE CHECK ---")
for i3 in range(len(headers)):
    start = headers[i3]["line"]
    if i3 < len(headers) - 1:
        end = headers[i3 + 1]["line"] - 1
    else:
        end = total_lines
    size = end - start + 1
    label = f"{headers[i3]['number']}: {headers[i3]['title'][:60]}"

    if size < 100:
        msg = f"  [FAIL] {label} -- Only {size} lines (TRUNCATED?)"
        print(msg)
        errors.append(msg)
    elif size < 250:
        msg = f"  [WARN] {label} -- {size} lines (short)"
        print(msg)
        warnings.append(msg)
    else:
        print(f"  [PASS] {label} -- {size} lines")
print()

# 4. REQUIRED SECTIONS CHECK
print("--- 4. REQUIRED SECTIONS CHECK ---")
required = [
    "## 1. Bibliographic Profile",
    "## 2. Author Dossier",
    "## 4. Central Themes",
    "## 6. Key Concepts",
    "## 7. Excerpts",
    "## 11. PMS/CSS Interview Angles",
    "## 12. Comparative Positioning"
]

for i4 in range(len(headers)):
    start_idx = headers[i4]["line"] - 1
    if i4 < len(headers) - 1:
        end_idx = headers[i4 + 1]["line"] - 2
    else:
        end_idx = total_lines - 1
    content = "".join(lines[start_idx:end_idx + 1])
    label = headers[i4]["number"]
    missing_secs = [s for s in required if s not in content]

    if not missing_secs:
        print(f"  [PASS] {label} -- All 7 required sections present.")
    else:
        msg = f"  [WARN] {label} -- Missing: {'; '.join(missing_secs)}"
        print(msg)
        warnings.append(msg)
print()

# 5. DUPLICATE CONTENT CHECK
print("--- 5. DUPLICATE CONTENT CHECK ---")
full_title_lines = []
for i5, line in enumerate(lines):
    if "**Full Title**" in line:
        full_title_lines.append((i5 + 1, line.strip()))

title_counts = Counter([t[1] for t in full_title_lines])
dup_titles = {k: v for k, v in title_counts.items() if v > 1}

if not dup_titles:
    print("  [PASS] No duplicate Full Title rows found.")
else:
    for title_text, count in dup_titles.items():
        locs = [str(t[0]) for t in full_title_lines if t[1] == title_text]
        msg = f"  [WARN] DUPLICATE ({count}x) at lines {', '.join(locs)}: {title_text[:80]}"
        print(msg)
        warnings.append(msg)

# Also check for duplicate author headers
author_lines = []
for i6, line in enumerate(lines):
    stripped = line.strip()
    if stripped.startswith("## Author") or stripped == "## Author":
        author_lines.append(i6 + 1)

print(f"  Total '## Author' sections: {len(author_lines)} (expected: {len(headers)})")
if len(author_lines) == len(headers):
    print("  [PASS] Author section count matches header count.")
else:
    msg = f"  [WARN] Mismatch: {len(author_lines)} author sections vs {len(headers)} headers."
    print(msg)
    warnings.append(msg)
print()

# 6. QUOTATION COUNT CHECK
print("--- 6. QUOTATION COUNT CHECK (>= 20 per book) ---")
for i7 in range(len(headers)):
    start_idx = headers[i7]["line"] - 1
    if i7 < len(headers) - 1:
        end_idx = headers[i7 + 1]["line"] - 2
    else:
        end_idx = total_lines - 1
    book_lines = lines[start_idx:end_idx + 1]
    quote_count = sum(1 for l in book_lines if l.strip().startswith("> "))
    label = headers[i7]["number"]

    if quote_count >= 20:
        print(f"  [PASS] {label} -- {quote_count} quotations.")
    elif quote_count >= 10:
        msg = f"  [WARN] {label} -- Only {quote_count} quotations (target: 20)."
        print(msg)
        warnings.append(msg)
    else:
        msg = f"  [FAIL] {label} -- Only {quote_count} quotations (minimum: 20)."
        print(msg)
        errors.append(msg)
print()

# 7. CROSS-REFERENCE WITH books.md
print("--- 7. CROSS-REFERENCE WITH books.md ---")
with open(BOOKS_MD, "r", encoding="utf-8") as f2:
    books_md_lines = f2.readlines()

canonical = []
for bml in books_md_lines:
    m3 = re.match(r"^- _(.+?)_", bml.strip())
    if m3:
        canonical.append(m3.group(1))

print(f"  Canonical books from books.md: {len(canonical)}")
full_content = "".join(lines)

for title in canonical:
    search_key = title.split("\u2014")[0].strip()  # split on em dash
    search_key = search_key.split(":")[0].strip() if ":" in search_key else search_key
    if search_key in full_content:
        print(f"  [PASS] Found: {title}")
    else:
        msg = f"  [FAIL] NOT FOUND: {title}"
        print(msg)
        errors.append(msg)
print()

# 8. FORMATTING CHECK
print("--- 8. FORMATTING CHECK ---")
max_consec = 0
max_consec_line = 0
consec = 0
for i8, line in enumerate(lines):
    if line.strip() == "":
        consec += 1
        if consec > max_consec:
            max_consec = consec
            max_consec_line = i8 + 1
    else:
        consec = 0

if max_consec <= 5:
    print(f"  [PASS] No excessive empty line gaps (max consecutive: {max_consec}).")
else:
    msg = f"  [WARN] Max consecutive empty lines: {max_consec} ending at line {max_consec_line}."
    print(msg)
    warnings.append(msg)

# Check for stray "---" separators (more than 3 consecutive)
stray_sep = 0
for i9 in range(len(lines) - 2):
    if lines[i9].strip() == "---" and lines[i9+1].strip() == "" and lines[i9+2].strip() == "---":
        stray_sep += 1

if stray_sep == 0:
    print("  [PASS] No stray consecutive separators.")
else:
    msg = f"  [WARN] Found {stray_sep} locations with consecutive '---' separators."
    print(msg)
    warnings.append(msg)
print()

# 9. ORPHANED CONTENT CHECK
print("--- 9. ORPHANED CONTENT CHECK ---")
if headers:
    first_line = headers[0]["line"]
    if first_line > 1:
        pre_content = [l for l in lines[:first_line-1] if l.strip() and l.strip() != "---"]
        if pre_content:
            msg = f"  [WARN] {len(pre_content)} non-empty lines before first book."
            print(msg)
            warnings.append(msg)
        else:
            print("  [PASS] No orphaned content before first book.")
    else:
        print("  [PASS] First book starts at line 1.")
print()

# SUMMARY
print("=" * 60)
print("  SUMMARY")
print("=" * 60)
extras_count = len(headers) - len(core_books)
print(f"  Total: {len(core_books)} core + {extras_count} extras = {len(headers)} books")
print(f"  Errors:   {len(errors)}")
print(f"  Warnings: {len(warnings)}")

if errors:
    print()
    print("  ERRORS:")
    for e in errors:
        print(f"    {e}")

if warnings:
    print()
    print("  WARNINGS:")
    for w in warnings:
        print(f"    {w}")

print()
print("=" * 60)
