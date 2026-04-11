  /**
 * Convert Markdown to Audio-Friendly Text for NotebookLM
 * Transforms tables to prose, removes formatting markers
 * Creates clean .txt files suitable for AI audio overview generation
 */ 

const fs = require('fs');
const path = require('path');

const BASE_DIR = 'c:\\Users\\SA\\Documents\\PMS- Interview';

// Source folders and their output folders
const FOLDERS = [
    {
        source: 'topics_split',
        output: 'topics_audio_ready',
        title: 'PMS Interview Topics'
    },
    {
        source: 'pakistan_studies_split',
        output: 'pakistan_studies_audio_ready',
        title: 'Pakistan Studies'
    },
    {
        source: 'islamic_studies_split',
        output: 'islamic_studies_audio_ready',
        title: 'Islamic Studies'
    }
];

function ensureDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}

/**
 * Check if a line is a table separator (contains only |, -, :, spaces)
 */
function isSeparatorLine(line) {
    const cleaned = line.trim();
    // Must start and end with | and contain only |, -, :, spaces
    if (!cleaned.startsWith('|') || !cleaned.endsWith('|')) return false;
    // Remove all allowed chars - if nothing left, it's a separator
    const remaining = cleaned.replace(/[\|\-:\s]/g, '');
    return remaining.length === 0 && cleaned.includes('-');
}

/**
 * Convert markdown table to readable prose
 */
function tableToProase(tableText) {
    const lines = tableText.trim().split('\n').filter(line => line.trim());
    if (lines.length < 3) return '';  // Need at least header, separator, one row
    
    // Find the separator line
    let separatorIdx = -1;
    for (let i = 0; i < lines.length; i++) {
        if (isSeparatorLine(lines[i])) {
            separatorIdx = i;
            break;
        }
    }
    
    if (separatorIdx === -1 || separatorIdx === 0) return '';
    
    // Header is the line before separator
    const headerLine = lines[separatorIdx - 1];
    const headers = headerLine
        .split('|')
        .map(h => h.trim().replace(/\*\*/g, ''))
        .filter(h => h);
    
    if (headers.length === 0) return '';
    
    // Get data lines (after separator)
    const dataLines = lines.slice(separatorIdx + 1);
    
    if (dataLines.length === 0) return '';
    
    const rows = [];
    
    for (const line of dataLines) {
        // Skip separator lines or lines without pipes
        if (isSeparatorLine(line) || !line.includes('|')) continue;
        
        const cells = line
            .split('|')
            .map(c => c.trim().replace(/\*\*/g, ''))
            .filter(c => c && !c.match(/^[-:\s]*$/));
        
        if (cells.length === 0) continue;
        
        // Create prose from row based on column count
        if (cells.length === 1) {
            rows.push(cells[0]);
        } else if (cells.length === 2) {
            // Two columns: "First: Second"
            rows.push(`${cells[0]}: ${cells[1]}`);
        } else if (cells.length === 3) {
            // Three columns: "First, Second: Third"
            rows.push(`${cells[0]}, ${cells[1]}: ${cells[2]}`);
        } else {
            // More columns: combine with semicolons
            rows.push(`${cells[0]}: ${cells.slice(1).join('; ')}`);
        }
    }
    
    return rows.join('\n');
}

/**
 * Extract tables from text using line-by-line approach
 * Returns array of {start, end, text} for each table found
 */
function extractTables(text) {
    const lines = text.split('\n');
    const tables = [];
    let tableStart = -1;
    let tableLines = [];
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();
        
        // Check if line is a table row (starts and ends with |)
        if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
            if (tableStart === -1) {
                tableStart = i;
            }
            tableLines.push(line);
        } else {
            // Not a table line - save any accumulated table
            if (tableStart !== -1 && tableLines.length >= 3) {
                tables.push({
                    start: tableStart,
                    end: i - 1,
                    text: tableLines.join('\n')
                });
            }
            tableStart = -1;
            tableLines = [];
        }
    }
    
    // Check for table at end of file
    if (tableStart !== -1 && tableLines.length >= 3) {
        tables.push({
            start: tableStart,
            end: lines.length - 1,
            text: tableLines.join('\n')
        });
    }
    
    return tables;
}

/**
 * Convert markdown content to clean audio-friendly text
 */
function convertToAudioText(markdown) {
    let lines = markdown.split('\n');
    
    // 1. Find all tables first
    const tables = extractTables(markdown);
    
    // 2. Replace table lines with prose (process in reverse to maintain indices)
    for (let i = tables.length - 1; i >= 0; i--) {
        const table = tables[i];
        const prose = tableToProase(table.text);
        const proseLines = prose ? ['', ...prose.split('\n'), ''] : [''];
        lines.splice(table.start, table.end - table.start + 1, ...proseLines);
    }
    
    let text = lines.join('\n');
    
    // 3. Remove any remaining pipe characters from partial table remnants
    text = text.replace(/^\|.*\|$/gm, '');
    
    // 3. Convert headings to plain text with pause indicators
    text = text.replace(/^#{1,6}\s+(.+)$/gm, (match, heading) => {
        return `\n${heading.toUpperCase()}\n`;
    });
    
    // 4. Remove bold/italic markers
    text = text.replace(/\*\*\*(.+?)\*\*\*/g, '$1');  // Bold+italic
    text = text.replace(/\*\*(.+?)\*\*/g, '$1');       // Bold
    text = text.replace(/\*(.+?)\*/g, '$1');           // Italic
    text = text.replace(/__(.+?)__/g, '$1');           // Underline bold
    text = text.replace(/_(.+?)_/g, '$1');             // Underline italic
    
    // 5. Remove horizontal rules
    text = text.replace(/^-{3,}$/gm, '');
    text = text.replace(/^\*{3,}$/gm, '');
    text = text.replace(/^_{3,}$/gm, '');
    
    // 6. Remove HTML tags
    text = text.replace(/<[^>]+>/g, '');
    
    // 7. Remove emojis
    text = text.replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|📑|✓|✗|→|←|↔|•/gu, '');
    
    // 8. Convert bullet points to readable format
    text = text.replace(/^[\*\-\+]\s+/gm, '• ');
    
    // 9. Remove blockquote markers
    text = text.replace(/^>\s*/gm, '');
    
    // 10. Remove code backticks
    text = text.replace(/`([^`]+)`/g, '$1');
    text = text.replace(/```[\s\S]*?```/g, '');
    
    // 11. Remove link formatting, keep text
    text = text.replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1');
    
    // 12. Remove image references
    text = text.replace(/!\[([^\]]*)\]\([^\)]+\)/g, '');
    
    // 13. Remove lines that are just table separators
    text = text.replace(/^[\|\-\:\s]+$/gm, '');
    
    // 14. Clean up multiple blank lines
    text = text.replace(/\n{3,}/g, '\n\n');
    
    // 15. Clean up leading/trailing whitespace per line
    text = text.split('\n').map(line => line.trim()).join('\n');
    
    // 16. Final cleanup - remove orphaned colons at start of lines
    text = text.replace(/^\:\s*/gm, '');
    
    // 17. Final multiple blank line cleanup
    text = text.replace(/\n{3,}/g, '\n\n');
    text = text.trim();
    
    return text;
}

/**
 * Process a single folder
 */
function processFolder(config) {
    const sourceDir = path.join(BASE_DIR, config.source);
    const outputDir = path.join(BASE_DIR, config.output);
    
    console.log(`\n--- Processing: ${config.title} ---`);
    console.log(`  Source: ${config.source}`);
    console.log(`  Output: ${config.output}`);
    
    if (!fs.existsSync(sourceDir)) {
        console.log(`  ✗ Source folder not found`);
        return null;
    }
    
    ensureDir(outputDir);
    
    const files = fs.readdirSync(sourceDir).filter(f => f.endsWith('.md'));
    let processed = 0;
    let skipped = 0;
    
    for (const file of files) {
        // Skip index and preamble files
        if (file === '_INDEX.md' || file === '00_Preamble.md') {
            skipped++;
            continue;
        }
        
        // Skip TOC files
        if (file.includes('Table_of_Contents') || file.includes('Cross-Reference')) {
            skipped++;
            continue;
        }
        
        const inputPath = path.join(sourceDir, file);
        const outputFile = file.replace('.md', '.txt');
        const outputPath = path.join(outputDir, outputFile);
        
        const markdown = fs.readFileSync(inputPath, 'utf-8');
        const audioText = convertToAudioText(markdown);
        
        fs.writeFileSync(outputPath, audioText, 'utf-8');
        
        const inputSize = (markdown.length / 1024).toFixed(1);
        const outputSize = (audioText.length / 1024).toFixed(1);
        
        console.log(`  ✓ ${outputFile} (${inputSize}KB → ${outputSize}KB)`);
        processed++;
    }
    
    console.log(`  Processed: ${processed} files, Skipped: ${skipped}`);
    
    return { processed, skipped, outputDir };
}

/**
 * Main execution
 */
function main() {
    console.log('=== MARKDOWN TO AUDIO-READY TEXT CONVERTER ===');
    console.log('Optimized for Google NotebookLM Audio Overviews\n');
    
    const results = [];
    
    for (const folder of FOLDERS) {
        const result = processFolder(folder);
        if (result) results.push({ ...folder, ...result });
    }
    
    console.log('\n=== SUMMARY ===');
    let totalProcessed = 0;
    for (const r of results) {
        console.log(`✓ ${r.title}: ${r.processed} files → ${r.output}`);
        totalProcessed += r.processed;
    }
    console.log(`\nTotal: ${totalProcessed} audio-ready text files created`);
    console.log('\nThese .txt files are optimized for:');
    console.log('  • Google NotebookLM Audio Overview');
    console.log('  • Text-to-speech applications');
    console.log('  • AI summarization tools');
}

main();
