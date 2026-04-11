/**
 * Split Multiple Markdown Files by H1 Topics
 * Breaks down MD files into separate files by H1 headings
 * Keeps original files intact, outputs to dedicated subfolders
 */

const fs = require('fs');
const path = require('path');

// Configuration
const BASE_DIR = 'c:\\Users\\SA\\Documents\\PMS- Interview';

// Files to process
// splitLevel: 1 = H1 (#), 2 = H2 (##)
const FILES_TO_SPLIT = [
    {
        input: 'Pakistan_Studies_Interview_Briefs.md',
        outputDir: 'pakistan_studies_split',
        title: 'Pakistan Studies',
        splitLevel: 2  // Split by H2 (## Topic A, ## Topic B, etc.)
    },
    {
        input: 'Islamic_Studies_Interview_Briefs.md',
        outputDir: 'islamic_studies_split',
        title: 'Islamic Studies',
        splitLevel: 2  // Split by H2 (## 1. Introduction, ## 2. Seerat, etc.)
    }
];

// Create output directory if not exists
function ensureDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`  ✓ Created directory: ${dir}`);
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
        .substring(0, 80)                // Limit length
        .trim();
}

// Split a single markdown file
function splitMarkdownFile(config) {
    const inputPath = path.join(BASE_DIR, config.input);
    const outputDir = path.join(BASE_DIR, config.outputDir);
    const splitLevel = config.splitLevel || 1;  // Default to H1
    
    // Create regex based on split level
    // H1: ^#\s+[^#] (single # followed by space, not ##)
    // H2: ^##\s+[^#] (double ## followed by space, not ###)
    const headingRegex = splitLevel === 2 
        ? /^##\s+[^#]/
        : /^#\s+[^#]/;
    
    const headingMarker = splitLevel === 2 ? '##' : '#';
    
    console.log(`\n--- Processing: ${config.title} ---`);
    console.log(`  Source: ${config.input}`);
    console.log(`  Split Level: H${splitLevel} (${headingMarker})`);
    
    // Check source exists
    if (!fs.existsSync(inputPath)) {
        console.error(`  ✗ File not found: ${inputPath}`);
        return null;
    }
    
    const content = fs.readFileSync(inputPath, 'utf-8');
    console.log(`  ✓ Read file: ${(content.length / 1024).toFixed(1)} KB`);
    
    // Ensure output directory
    ensureDir(outputDir);
    
    // Split by H1 headings
    const lines = content.split('\n');
    const topics = [];
    let currentTopic = null;
    let currentContent = [];
    let preamble = [];
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        // Check if line matches the heading level we're splitting on
        if (headingRegex.test(line)) {
            // Save previous topic if exists
            if (currentTopic) {
                topics.push({
                    heading: currentTopic,
                    content: currentContent.join('\n')
                });
            } else if (currentContent.length > 0) {
                preamble = currentContent;
            }
            
            // Start new topic
            currentTopic = line;
            currentContent = [line];
        } else {
            currentContent.push(line);
        }
    }
    
    // Save last topic
    if (currentTopic) {
        topics.push({
            heading: currentTopic,
            content: currentContent.join('\n')
        });
    }
    
    console.log(`  ✓ Found ${topics.length} H1 topics`);
    
    // Save preamble if exists
    if (preamble.length > 0 && preamble.join('').trim().length > 0) {
        const preambleFile = path.join(outputDir, '00_Preamble.md');
        fs.writeFileSync(preambleFile, preamble.join('\n'), 'utf-8');
        console.log(`    00_Preamble.md`);
    }
    
    // Save each topic
    const manifest = [];
    
    topics.forEach((topic, index) => {
        const num = String(index + 1).padStart(2, '0');
        const headingText = topic.heading.replace(/^#{1,2}\s+/, '').trim();
        const safeFilename = sanitizeFilename(headingText);
        const filename = `${num}_${safeFilename}.md`;
        const filepath = path.join(outputDir, filename);
        
        fs.writeFileSync(filepath, topic.content, 'utf-8');
        
        const sizeKB = (topic.content.length / 1024).toFixed(1);
        const lineCount = topic.content.split('\n').length;
        
        console.log(`    ${filename} (${sizeKB} KB)`);
        
        manifest.push({
            number: num,
            title: headingText,
            filename: filename,
            sizeKB: parseFloat(sizeKB),
            lines: lineCount
        });
    });
    
    // Create manifest/index file
    const manifestContent = `# ${config.title} — Topics Index

Generated from: ${config.input}
Split Date: ${new Date().toISOString().split('T')[0]}
Total Topics: ${topics.length}

---

| # | Topic | File | Size | Lines |
|---|-------|------|------|-------|
${manifest.map(m => `| ${m.number} | ${m.title} | ${m.filename} | ${m.sizeKB} KB | ${m.lines} |`).join('\n')}

---

## Quick Navigation

${manifest.map(m => `- [${m.title}](./${m.filename})`).join('\n')}
`;
    
    const indexFile = path.join(outputDir, '_INDEX.md');
    fs.writeFileSync(indexFile, manifestContent, 'utf-8');
    console.log(`    _INDEX.md (manifest)`);
    
    return {
        title: config.title,
        outputDir: outputDir,
        topicCount: topics.length,
        manifest: manifest
    };
}

// Main execution
function main() {
    console.log('=== MARKDOWN SPLITTER — STUDIES FILES ===');
    console.log(`Base Directory: ${BASE_DIR}`);
    
    const results = [];
    
    for (const fileConfig of FILES_TO_SPLIT) {
        const result = splitMarkdownFile(fileConfig);
        if (result) {
            results.push(result);
        }
    }
    
    // Final summary
    console.log('\n=== FINAL SUMMARY ===');
    results.forEach(r => {
        console.log(`✓ ${r.title}: ${r.topicCount} topics → ${r.outputDir}`);
    });
    console.log('\n✓ All original files preserved.');
}

// Run
main();
