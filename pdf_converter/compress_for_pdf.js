/**
 * Compress Markdown for PDF Printing
 * - Removes page break divs
 * - Reduces excessive blank lines
 * - Backs up originals first
 */

const fs = require('fs');
const path = require('path');

const BASE_DIR = 'c:\\Users\\SA\\Documents\\PMS- Interview';
const BACKUP_DIR = path.join(BASE_DIR, '_originals_backup');

// Files to compress
const FILES = [
    'PMS_Interview_Final_Consolidated.md',
    'Pakistan_Studies_Interview_Briefs.md',
    'Islamic_Studies_Interview_Briefs.md',
    'Book_Interview_Briefs.md',
    'Personality_Interview_Briefs.md'
];

function ensureDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}

function compressMarkdown(content) {
    let result = content;
    
    // 1. Remove page break divs (various formats)
    result = result.replace(/<div\s+style\s*=\s*['"]page-break-after:\s*always;?['"]\s*>\s*<\/div>/gi, '');
    result = result.replace(/<div\s+style\s*=\s*['"]page-break-before:\s*always;?['"]\s*>\s*<\/div>/gi, '');
    
    // 2. Remove HTML page break comments
    result = result.replace(/<!--\s*page-?break\s*-->/gi, '');
    
    // 3. Remove standalone <br> tags (multiple)
    result = result.replace(/(<br\s*\/?>[\s\n]*){2,}/gi, '\n');
    
    // 4. Reduce 3+ consecutive blank lines to 2
    result = result.replace(/\n{4,}/g, '\n\n\n');
    
    // 5. Remove blank lines after horizontal rules
    result = result.replace(/^---\n\n+/gm, '---\n\n');
    
    // 6. Remove excessive blank lines before headings
    result = result.replace(/\n{3,}(#{1,6}\s)/g, '\n\n$1');
    
    // 7. Trim trailing whitespace from lines
    result = result.replace(/[ \t]+$/gm, '');
    
    // 8. Remove blank lines at start/end
    result = result.trim();
    
    return result;
}

function processFile(filename) {
    const filePath = path.join(BASE_DIR, filename);
    const backupPath = path.join(BACKUP_DIR, filename);
    
    if (!fs.existsSync(filePath)) {
        console.log(`  ✗ Not found: ${filename}`);
        return null;
    }
    
    // Read original
    const original = fs.readFileSync(filePath, 'utf-8');
    const originalSize = original.length;
    
    // Backup first
    fs.writeFileSync(backupPath, original, 'utf-8');
    
    // Compress
    const compressed = compressMarkdown(original);
    const compressedSize = compressed.length;
    
    // Count removals
    const pageBreaksRemoved = (original.match(/<div\s+style\s*=\s*['"]page-break/gi) || []).length;
    
    // Write compressed
    fs.writeFileSync(filePath, compressed, 'utf-8');
    
    const savedKB = ((originalSize - compressedSize) / 1024).toFixed(1);
    const savedPercent = (((originalSize - compressedSize) / originalSize) * 100).toFixed(1);
    
    console.log(`  ✓ ${filename}`);
    console.log(`    Page breaks removed: ${pageBreaksRemoved}`);
    console.log(`    Size: ${(originalSize/1024).toFixed(1)} KB → ${(compressedSize/1024).toFixed(1)} KB (saved ${savedKB} KB, ${savedPercent}%)`);
    
    return {
        file: filename,
        pageBreaksRemoved,
        originalSize,
        compressedSize,
        saved: originalSize - compressedSize
    };
}

function main() {
    console.log('=== MARKDOWN COMPRESSOR FOR PDF ===\n');
    
    // Create backup directory
    ensureDir(BACKUP_DIR);
    console.log(`Backup directory: ${BACKUP_DIR}\n`);
    
    const results = [];
    
    for (const file of FILES) {
        const result = processFile(file);
        if (result) results.push(result);
    }
    
    // Summary
    console.log('\n=== SUMMARY ===');
    const totalPageBreaks = results.reduce((sum, r) => sum + r.pageBreaksRemoved, 0);
    const totalSaved = results.reduce((sum, r) => sum + r.saved, 0);
    
    console.log(`✓ Files processed: ${results.length}`);
    console.log(`✓ Total page breaks removed: ${totalPageBreaks}`);
    console.log(`✓ Total space saved: ${(totalSaved/1024).toFixed(1)} KB`);
    console.log(`✓ Originals backed up to: ${BACKUP_DIR}`);
}

main();
