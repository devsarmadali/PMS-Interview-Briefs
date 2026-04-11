/**
 * Convert Split Book Research Briefs to Audio-Ready Text
 * Reads .md files from books_split/ and outputs .txt files to books_audio_ready/
 * Strips markdown syntax for TTS-friendly plain text
 */

const fs = require('fs');
const path = require('path');

// Configuration
const BASE_DIR = 'c:\\Users\\SA\\Documents\\PMS- Interview';
const INPUT_DIR = path.join(BASE_DIR, 'books_split');
const OUTPUT_DIR = path.join(BASE_DIR, 'books_audio_ready');

// Create output directory if not exists
function ensureDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`✓ Created directory: ${dir}`);
    }
}

/**
 * Convert markdown content to audio-ready plain text
 */
function convertToAudioReady(content) {
    const lines = content.split(/\r?\n/);
    const output = [];
    let inTable = false;
    let tableHeaders = [];
    let prevLineEmpty = false;

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        const trimmed = line.trim();

        // Skip horizontal rules (--- or ___ or ***)
        if (/^[-_*]{3,}\s*$/.test(trimmed)) {
            continue;
        }

        // Skip table separator rows (|---|---|)
        if (/^\|[\s\-:|]+\|$/.test(trimmed)) {
            continue;
        }

        // Detect table header row
        if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
            // Check if next line is a separator (this is a header row)
            const nextLine = (i + 1 < lines.length) ? lines[i + 1].trim() : '';
            if (/^\|[\s\-:|]+\|$/.test(nextLine)) {
                // Parse header columns
                tableHeaders = trimmed
                    .split('|')
                    .filter(c => c.trim().length > 0)
                    .map(c => stripMarkdownInline(c.trim()));
                inTable = true;
                continue;
            }

            // This is a table data row
            if (inTable) {
                const cells = trimmed
                    .split('|')
                    .filter(c => c.trim().length > 0)
                    .map(c => stripMarkdownInline(c.trim()));

                // Format as "Header: Value" pairs or "Col1, Col2, Col3"
                if (tableHeaders.length > 0 && cells.length >= 2) {
                    // For bibliographic tables (Field | Details), use "Field: Details"
                    if (tableHeaders.length === 2) {
                        const key = cells[0] || '';
                        const value = cells[1] || '';
                        if (key && value) {
                            pushLine(output, `${key}: ${value}`, prevLineEmpty);
                            prevLineEmpty = false;
                        }
                    }
                    // For comparison tables (3+ columns), use "Col1; Col2; Col3"
                    else {
                        const formatted = cells.join('; ');
                        pushLine(output, formatted, prevLineEmpty);
                        prevLineEmpty = false;
                    }
                }
                continue;
            }
        } else {
            // End of table
            if (inTable) {
                inTable = false;
                tableHeaders = [];
            }
        }

        // H1 heading → UPPERCASE
        if (/^#\s+(.+)/.test(trimmed)) {
            const heading = trimmed.replace(/^#\s+/, '');
            const cleaned = stripMarkdownInline(heading).toUpperCase();
            pushLine(output, cleaned, prevLineEmpty);
            pushLine(output, '', false);
            prevLineEmpty = true;
            continue;
        }

        // H2 heading → UPPERCASE section
        if (/^##\s+(.+)/.test(trimmed)) {
            const heading = trimmed.replace(/^##\s+/, '');
            const cleaned = stripMarkdownInline(heading).toUpperCase();
            pushLine(output, cleaned, prevLineEmpty);
            pushLine(output, '', false);
            prevLineEmpty = true;
            continue;
        }

        // H3 heading → Title case label with colon
        if (/^###\s+(.+)/.test(trimmed)) {
            const heading = trimmed.replace(/^###\s+/, '');
            const cleaned = stripMarkdownInline(heading);
            pushLine(output, `${cleaned}:`, prevLineEmpty);
            prevLineEmpty = false;
            continue;
        }

        // H4 heading → plain label
        if (/^####\s+(.+)/.test(trimmed)) {
            const heading = trimmed.replace(/^####\s+/, '');
            const cleaned = stripMarkdownInline(heading);
            pushLine(output, cleaned, prevLineEmpty);
            prevLineEmpty = false;
            continue;
        }

        // Blockquotes → plain text (strip > prefix)
        if (trimmed.startsWith('>')) {
            let quoteText = trimmed.replace(/^>\s*/, '');
            quoteText = stripMarkdownInline(quoteText);
            if (quoteText.length > 0) {
                pushLine(output, quoteText, prevLineEmpty);
                prevLineEmpty = false;
            }
            continue;
        }

        // Bullet points: - or * → •
        if (/^[-*]\s+(.+)/.test(trimmed)) {
            const bulletContent = trimmed.replace(/^[-*]\s+/, '');
            const cleaned = stripMarkdownInline(bulletContent);
            pushLine(output, `• ${cleaned}`, prevLineEmpty);
            prevLineEmpty = false;
            continue;
        }

        // Numbered lists → preserve
        if (/^\d+\.\s+(.+)/.test(trimmed)) {
            const cleaned = stripMarkdownInline(trimmed);
            pushLine(output, cleaned, prevLineEmpty);
            prevLineEmpty = false;
            continue;
        }

        // Empty lines → collapse to single
        if (trimmed.length === 0) {
            if (!prevLineEmpty) {
                output.push('');
                prevLineEmpty = true;
            }
            continue;
        }

        // Regular text → strip inline markdown
        const cleaned = stripMarkdownInline(trimmed);
        if (cleaned.length > 0) {
            pushLine(output, cleaned, prevLineEmpty);
            prevLineEmpty = false;
        }
    }

    // Trim trailing empty lines
    while (output.length > 0 && output[output.length - 1].trim() === '') {
        output.pop();
    }

    return output.join('\n');
}

/**
 * Strip inline markdown formatting: bold, italic, code, links
 */
function stripMarkdownInline(text) {
    return text
        .replace(/\*\*(.+?)\*\*/g, '$1')       // Remove bold **text**
        .replace(/__(.+?)__/g, '$1')            // Remove bold __text__
        .replace(/\*(.+?)\*/g, '$1')            // Remove italic *text*
        .replace(/_([^_\s][^_]*[^_\s])_/g, '$1') // Remove italic _text_ (careful with underscores in names)
        .replace(/`([^`]+)`/g, '$1')            // Remove inline code `text`
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Links [text](url) → text
        .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1') // Images ![alt](url) → alt
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .trim();
}

/**
 * Push a line to output, preventing excessive consecutive empty lines
 */
function pushLine(output, line, prevWasEmpty) {
    output.push(line);
}

// Main conversion function
function convertBooksToAudioReady() {
    console.log('=== BOOK BRIEFS → AUDIO-READY CONVERTER ===\n');

    // Check input directory
    if (!fs.existsSync(INPUT_DIR)) {
        console.error(`✗ Input directory not found: ${INPUT_DIR}`);
        console.error('  Run split_by_book.js first to create the split files.');
        process.exit(1);
    }

    // Get all .md files from input directory (skip _INDEX.md)
    const files = fs.readdirSync(INPUT_DIR)
        .filter(f => f.endsWith('.md') && f !== '_INDEX.md' && f !== '00_Preamble.md')
        .sort();

    console.log(`✓ Found ${files.length} book files in: ${INPUT_DIR}\n`);

    // Ensure output directory
    ensureDir(OUTPUT_DIR);

    const manifest = [];

    files.forEach((file, index) => {
        const inputPath = path.join(INPUT_DIR, file);
        const content = fs.readFileSync(inputPath, 'utf-8');

        // Convert to audio-ready
        const audioReady = convertToAudioReady(content);

        // Output filename: same name but .txt
        const outputFilename = file.replace(/\.md$/, '.txt');
        const outputPath = path.join(OUTPUT_DIR, outputFilename);

        fs.writeFileSync(outputPath, audioReady, 'utf-8');

        const inputKB = (content.length / 1024).toFixed(1);
        const outputKB = (audioReady.length / 1024).toFixed(1);
        const lineCount = audioReady.split('\n').length;

        console.log(`  ${outputFilename} (${inputKB} KB → ${outputKB} KB, ${lineCount} lines)`);

        manifest.push({
            filename: outputFilename,
            inputKB: parseFloat(inputKB),
            outputKB: parseFloat(outputKB),
            lines: lineCount
        });
    });

    // Summary
    const totalInputKB = manifest.reduce((sum, m) => sum + m.inputKB, 0).toFixed(1);
    const totalOutputKB = manifest.reduce((sum, m) => sum + m.outputKB, 0).toFixed(1);

    console.log('\n=== SUMMARY ===');
    console.log(`✓ Converted ${files.length} book files`);
    console.log(`✓ Total input: ${totalInputKB} KB → output: ${totalOutputKB} KB`);
    console.log(`✓ Output directory: ${OUTPUT_DIR}`);
    console.log(`✓ Format: plain text (.txt), TTS-friendly`);

    return manifest;
}

// Run
convertBooksToAudioReady();
