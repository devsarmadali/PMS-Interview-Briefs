const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, '../markdown/PMS_CSS_Book_Research_Briefs.md');
const BOOKS_MD = path.join(__dirname, '../markdown/books.md');

const content = fs.readFileSync(FILE, "utf-8");
const lines = content.split(/\r?\n/);
const totalLines = lines.length;
const fileSize = fs.statSync(FILE).size;

const errors = [];
const warnings = [];

console.log("=".repeat(60));
console.log("  DOCUMENT VERIFICATION REPORT");
console.log("=".repeat(60));
console.log(`File: ${FILE}`);
console.log(`Total Lines: ${totalLines}`);
console.log(`File Size: ${fileSize.toLocaleString()} bytes`);
console.log();

// 1. EXTRACT ALL HEADERS
console.log("--- 1. BOOK HEADER EXTRACTION ---");
const headers = [];
const headerPattern = /^#\s+(Book\s+\d+|Extra Book[^:]*):(.+)$/;

for (let i = 0; i < totalLines; i++) {
  const m = lines[i].trim().match(headerPattern);
  if (m) {
    headers.push({
      line: i + 1,
      number: m[1].trim(),
      title: m[2].trim(),
      full: lines[i].trim(),
    });
  }
}

console.log(`Found ${headers.length} book headers.`);
for (const h of headers) {
  console.log(`  Line ${String(h.line).padStart(5)}: ${h.number}: ${h.title}`);
}
console.log();

// 2. SEQUENCE CHECK (Books 1-31)
console.log("--- 2. SEQUENCE CHECK (Books 1-31) ---");
const coreBooks = headers.filter((h) => /^Book \d+$/.test(h.number));
const foundNums = coreBooks.map((b) => {
  const m2 = b.number.match(/Book (\d+)/);
  return m2 ? parseInt(m2[1]) : 0;
});

const expected = new Set(Array.from({ length: 31 }, (_, i) => i + 1));
const foundSet = new Set(foundNums);
const missing = [...expected]
  .filter((n) => !foundSet.has(n))
  .sort((a, b) => a - b);

if (missing.length === 0) {
  console.log("  [PASS] All books 1-31 present.");
} else {
  const msg = `  [FAIL] Missing books: ${missing.join(", ")}`;
  console.log(msg);
  errors.push(msg);
}

// Duplicate check
const numCounts = {};
foundNums.forEach((n) => {
  numCounts[n] = (numCounts[n] || 0) + 1;
});
const dups = Object.entries(numCounts).filter(([_, c]) => c > 1);
if (dups.length === 0) {
  console.log("  [PASS] No duplicate book numbers.");
} else {
  for (const [num, count] of dups) {
    const msg = `  [FAIL] Book ${num} appears ${count} times!`;
    console.log(msg);
    errors.push(msg);
  }
}

// Order check
let outOfOrder = false;
for (let i = 1; i < coreBooks.length; i++) {
  const prev = parseInt(coreBooks[i - 1].number.match(/Book (\d+)/)[1]);
  const curr = parseInt(coreBooks[i].number.match(/Book (\d+)/)[1]);
  if (curr <= prev) {
    const msg = `  [FAIL] Book ${curr} (line ${coreBooks[i].line}) comes after Book ${prev} - OUT OF ORDER!`;
    console.log(msg);
    errors.push(msg);
    outOfOrder = true;
  }
}
if (!outOfOrder) {
  console.log("  [PASS] Books in ascending sequential order.");
}
console.log();

// 3. BRIEF SIZE CHECK
console.log("--- 3. BRIEF SIZE CHECK ---");
const sortedHeaders = [...headers].sort((a, b) => a.line - b.line);

for (let i = 0; i < sortedHeaders.length; i++) {
  const start = sortedHeaders[i].line;
  const end =
    i < sortedHeaders.length - 1 ? sortedHeaders[i + 1].line - 1 : totalLines;
  const size = end - start + 1;
  const label = `${sortedHeaders[i].number}: ${sortedHeaders[i].title.substring(0, 60)}`;

  if (size < 100) {
    const msg = `  [FAIL] ${label} -- Only ${size} lines (TRUNCATED?)`;
    console.log(msg);
    errors.push(msg);
  } else if (size < 250) {
    const msg = `  [WARN] ${label} -- ${size} lines (short)`;
    console.log(msg);
    warnings.push(msg);
  } else {
    console.log(`  [PASS] ${label} -- ${size} lines`);
  }
}
console.log();

// 4. REQUIRED SECTIONS CHECK
console.log("--- 4. REQUIRED SECTIONS CHECK ---");
const requiredSections = [
  "## 1. Bibliographic Profile",
  "## 2. Author Dossier",
  "## 4. Central Themes",
  "## 6. Key Concepts",
  "## 7. Excerpts",
  "## 11. PMS/CSS Interview Angles",
  "## 12. Comparative Positioning",
];

for (let i = 0; i < sortedHeaders.length; i++) {
  const startIdx = sortedHeaders[i].line - 1;
  const endIdx =
    i < sortedHeaders.length - 1
      ? sortedHeaders[i + 1].line - 2
      : totalLines - 1;
  const bookContent = lines.slice(startIdx, endIdx + 1).join("\n");
  const label = sortedHeaders[i].number;
  const missingSecs = requiredSections.filter((s) => !bookContent.includes(s));

  if (missingSecs.length === 0) {
    console.log(`  [PASS] ${label} -- All 7 required sections present.`);
  } else {
    const msg = `  [WARN] ${label} -- Missing: ${missingSecs.join("; ")}`;
    console.log(msg);
    warnings.push(msg);
  }
}
console.log();

// 5. DUPLICATE CONTENT CHECK
console.log("--- 5. DUPLICATE CONTENT CHECK ---");
const fullTitleLines = [];
for (let i = 0; i < totalLines; i++) {
  if (lines[i].includes("**Full Title**")) {
    fullTitleLines.push({ line: i + 1, content: lines[i].trim() });
  }
}

const titleCounts = {};
fullTitleLines.forEach((t) => {
  titleCounts[t.content] = titleCounts[t.content] || [];
  titleCounts[t.content].push(t.line);
});

const dupTitles = Object.entries(titleCounts).filter(
  ([_, locs]) => locs.length > 1,
);
if (dupTitles.length === 0) {
  console.log("  [PASS] No duplicate Full Title rows found.");
} else {
  for (const [title, locs] of dupTitles) {
    const msg = `  [WARN] DUPLICATE (${locs.length}x) at lines ${locs.join(", ")}: ${title.substring(0, 80)}...`;
    console.log(msg);
    warnings.push(msg);
  }
}

// Author section count
const authorCount = lines.filter((l) => l.trim() === "## Author").length;
console.log(
  `  Total '## Author' sections: ${authorCount} (expected: ${headers.length})`,
);
if (authorCount === headers.length) {
  console.log("  [PASS] Author section count matches header count.");
} else {
  const msg = `  [WARN] Mismatch: ${authorCount} author sections vs ${headers.length} headers.`;
  console.log(msg);
  warnings.push(msg);
}
console.log();

// 6. QUOTATION COUNT CHECK
console.log("--- 6. QUOTATION COUNT CHECK (>= 20 per book) ---");
for (let i = 0; i < sortedHeaders.length; i++) {
  const startIdx = sortedHeaders[i].line - 1;
  const endIdx =
    i < sortedHeaders.length - 1
      ? sortedHeaders[i + 1].line - 2
      : totalLines - 1;
  const bookLines = lines.slice(startIdx, endIdx + 1);
  const quoteCount = bookLines.filter((l) => l.trim().startsWith("> ")).length;
  const label = sortedHeaders[i].number;

  if (quoteCount >= 20) {
    console.log(`  [PASS] ${label} -- ${quoteCount} quotations.`);
  } else if (quoteCount >= 10) {
    const msg = `  [WARN] ${label} -- Only ${quoteCount} quotations (target: 20).`;
    console.log(msg);
    warnings.push(msg);
  } else {
    const msg = `  [FAIL] ${label} -- Only ${quoteCount} quotations (minimum: 20).`;
    console.log(msg);
    errors.push(msg);
  }
}
console.log();

// 7. CROSS-REFERENCE WITH books.md
console.log("--- 7. CROSS-REFERENCE WITH books.md ---");
const booksMdContent = fs.readFileSync(BOOKS_MD, "utf-8");
const booksMdLines = booksMdContent.split(/\r?\n/);

const canonical = [];
for (const bml of booksMdLines) {
  const m3 = bml.trim().match(/^- _(.+?)_/);
  if (m3) canonical.push(m3[1]);
}

console.log(`  Canonical books from books.md: ${canonical.length}`);
const fullContent = content;

for (const title of canonical) {
  // Extract the main keyword before any dash or colon
  let searchKey = title.split("\u2014")[0].trim(); // em dash
  searchKey = searchKey.split("--")[0].trim(); // double dash
  const firstWord = searchKey.split(":")[0].trim();
  // Use the shorter key
  const key = firstWord.length > 5 ? firstWord : searchKey;

  if (fullContent.includes(key)) {
    console.log(`  [PASS] Found: ${title}`);
  } else {
    const msg = `  [FAIL] NOT FOUND: ${title}`;
    console.log(msg);
    errors.push(msg);
  }
}
console.log();

// 8. FORMATTING CHECK
console.log("--- 8. FORMATTING CHECK ---");
let maxConsec = 0,
  maxConsecLine = 0,
  consec = 0;
for (let i = 0; i < totalLines; i++) {
  if (lines[i].trim() === "") {
    consec++;
    if (consec > maxConsec) {
      maxConsec = consec;
      maxConsecLine = i + 1;
    }
  } else {
    consec = 0;
  }
}

if (maxConsec <= 5) {
  console.log(
    `  [PASS] No excessive empty line gaps (max consecutive: ${maxConsec}).`,
  );
} else {
  const msg = `  [WARN] Max consecutive empty lines: ${maxConsec} ending at line ${maxConsecLine}.`;
  console.log(msg);
  warnings.push(msg);
}

// Check for stray consecutive separators
let straySep = 0;
for (let i = 0; i < totalLines - 2; i++) {
  if (
    lines[i].trim() === "---" &&
    lines[i + 1].trim() === "" &&
    lines[i + 2].trim() === "---"
  ) {
    straySep++;
  }
}
if (straySep === 0) {
  console.log("  [PASS] No stray consecutive separators.");
} else {
  const msg = `  [WARN] Found ${straySep} locations with consecutive --- separators.`;
  console.log(msg);
  warnings.push(msg);
}

// Check for "Verified" tags misplaced or orphaned
let verifiedCount = 0;
for (const line of lines) {
  if (line.trim() === "**Verified**") verifiedCount++;
}
console.log(`  Verified tags found: ${verifiedCount}`);
console.log();

// 9. ORPHANED CONTENT CHECK
console.log("--- 9. ORPHANED CONTENT CHECK ---");
if (sortedHeaders.length > 0) {
  const firstLine = sortedHeaders[0].line;
  if (firstLine > 1) {
    const pre = lines
      .slice(0, firstLine - 1)
      .filter((l) => l.trim() && l.trim() !== "---");
    if (pre.length > 0) {
      const msg = `  [WARN] ${pre.length} non-empty lines before first book.`;
      console.log(msg);
      warnings.push(msg);
    } else {
      console.log("  [PASS] No orphaned content before first book.");
    }
  } else {
    console.log("  [PASS] First book starts at line 1.");
  }
}
console.log();

// SUMMARY
console.log("=".repeat(60));
console.log("  SUMMARY");
console.log("=".repeat(60));
const extrasCount = headers.length - coreBooks.length;
console.log(
  `  Total: ${coreBooks.length} core + ${extrasCount} extras = ${headers.length} books`,
);
console.log(`  Errors:   ${errors.length}`);
console.log(`  Warnings: ${warnings.length}`);

if (errors.length > 0) {
  console.log();
  console.log("  ERRORS:");
  for (const e of errors) console.log(`    ${e}`);
}

if (warnings.length > 0) {
  console.log();
  console.log("  WARNINGS:");
  for (const w of warnings) console.log(`    ${w}`);
}

console.log();
console.log("=".repeat(60));
