/**
 * Split PMS_CSS_Book_Research_Briefs.md by Book H1 Headings
 * Creates one file per book, outputs to books_split/ subfolder
 * Keeps original file intact
 */

const fs = require('fs');
const path = require('path');

// Configuration
const BASE_DIR = 'c:\\Users\\SA\\Documents\\PMS- Interview';
const INPUT_FILE = path.join(BASE_DIR, 'PMS_CSS_Book_Research_Briefs.md');
const OUTPUT_DIR = path.join(BASE_DIR, 'books_split');

// Create output directory if not exists
function ensureDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`✓ Created directory: ${dir}`);
    }
}

// Sanitize filename from heading text
function sanitizeFilename(heading) {
    return heading
        .replace(/^#+\s*/, '')           // Remove markdown heading markers
        .replace(/[<>:"/\\|?*]/g, '')    // Remove invalid filename chars
        .replace(/\s+/g, '_')            // Replace spaces with underscores
        .replace(/_+/g, '_')             // Collapse multiple underscores
        .replace(/^_|_$/g, '')           // Trim leading/trailing underscores
        .substring(0, 100)               // Limit length (slightly longer for book titles)
        .trim();
}

// Extract book number for ordering
function extractBookNumber(heading) {
    // Match "Book 1:", "Book 10:", "Extra Book 2:", etc.
    const mainBookMatch = heading.match(/^#\s+Book\s+(\d+):/i);
    if (mainBookMatch) return parseInt(mainBookMatch[1], 10);

    const extraBookMatch = heading.match(/^#\s+Extra\s+Book\s+(\d+)?:?/i);
    if (extraBookMatch) {
        // Extra books get numbered 100+ to sort after main books
        const num = extraBookMatch[1] ? parseInt(extraBookMatch[1], 10) : 99;
        return 100 + num;
    }

    // Fallback for "Extra Book:" without number
    if (/^#\s+Extra\s+Book:/i.test(heading)) return 200;

    return null;
}

// Main split function
function splitMarkdownByBook() {
    console.log('=== BOOK RESEARCH BRIEFS SPLITTER ===\n');

    // Read source file
    if (!fs.existsSync(INPUT_FILE)) {
        console.error(`✗ Source file not found: ${INPUT_FILE}`);
        process.exit(1);
    }

    let content = fs.readFileSync(INPUT_FILE, 'utf-8');
    // Strip UTF-8 BOM if present
    if (content.charCodeAt(0) === 0xFEFF) {
        content = content.substring(1);
    }
    console.log(`✓ Read source file: ${INPUT_FILE}`);
    console.log(`  Total size: ${(content.length / 1024).toFixed(1)} KB\n`);

    // Ensure output directory
    ensureDir(OUTPUT_DIR);

    // Split by H1 headings (lines starting with single # followed by space)
    const lines = content.split(/\r?\n/);
    const books = [];
    let currentHeading = null;
    let currentContent = [];
    let preamble = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // Check if line is an H1 (starts with single # followed by space, not ##)
        if (/^#\s+[^#]/.test(line)) {
            // Save previous book if exists
            if (currentHeading) {
                books.push({
                    heading: currentHeading,
                    content: currentContent.join('\n')
                });
            } else if (currentContent.length > 0) {
                preamble = currentContent;
            }

            // Start new book
            currentHeading = line;
            currentContent = [line];
        } else {
            currentContent.push(line);
        }
    }

    // Don't forget the last book
    if (currentHeading) {
        books.push({
            heading: currentHeading,
            content: currentContent.join('\n')
        });
    }

    console.log(`✓ Found ${books.length} books\n`);

    // Save preamble if exists
    if (preamble.length > 0) {
        const preambleFile = path.join(OUTPUT_DIR, '00_Preamble.md');
        fs.writeFileSync(preambleFile, preamble.join('\n'), 'utf-8');
        console.log(`  00_Preamble.md (${(preamble.join('\n').length / 1024).toFixed(1)} KB)`);
    }

    // Save each book
    const manifest = [];

    books.forEach((book, index) => {
        const num = String(index + 1).padStart(2, '0');
        const headingText = book.heading.replace(/^#\s+/, '').trim();
        const safeFilename = sanitizeFilename(headingText);
        const filename = `${num}_${safeFilename}.md`;
        const filepath = path.join(OUTPUT_DIR, filename);

        fs.writeFileSync(filepath, book.content, 'utf-8');

        const sizeKB = (book.content.length / 1024).toFixed(1);
        const lineCount = book.content.split('\n').length;

        console.log(`  ${filename} (${sizeKB} KB, ${lineCount} lines)`);

        manifest.push({
            number: num,
            title: headingText,
            filename: filename,
            sizeKB: parseFloat(sizeKB),
            lines: lineCount
        });
    });

    // Create manifest/index file
    const manifestContent = `# Book Research Briefs — Split Index

Generated from: PMS_CSS_Book_Research_Briefs.md
Split Date: ${new Date().toISOString().split('T')[0]}
Total Books: ${books.length}

---

| # | Book | File | Size | Lines |
|---|------|------|------|-------|
${manifest.map(m => `| ${m.number} | ${m.title} | ${m.filename} | ${m.sizeKB} KB | ${m.lines} |`).join('\n')}

---

## Quick Navigation

${manifest.map(m => `- [${m.title}](./${m.filename})`).join('\n')}
`;

    const indexFile = path.join(OUTPUT_DIR, '_INDEX.md');
    fs.writeFileSync(indexFile, manifestContent, 'utf-8');

    // Summary
    console.log('\n=== SUMMARY ===');
    console.log(`✓ Created ${books.length} book files`);
    console.log(`✓ Created _INDEX.md manifest`);
    console.log(`✓ Output directory: ${OUTPUT_DIR}`);
    console.log(`✓ Original file preserved: ${INPUT_FILE}`);

    return manifest;
}

// Run
splitMarkdownByBook();
