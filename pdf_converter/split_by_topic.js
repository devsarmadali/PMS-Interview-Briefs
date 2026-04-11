/**
 * Split Markdown by H1 Topics
 * Breaks down consolidated MD file into separate files by H1 headings
 * Keeps original file intact, outputs to subfolder
 */

const fs = require('fs');
const path = require('path');

// Configuration
const BASE_DIR = 'c:\\Users\\SA\\Documents\\PMS- Interview';
const INPUT_FILE = path.join(BASE_DIR, 'PMS_Interview_Final_Consolidated.md');
const OUTPUT_DIR = path.join(BASE_DIR, 'topics_split');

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
        .substring(0, 80)                // Limit length
        .trim();
}

// Extract topic number for ordering
function extractTopicNumber(heading) {
    // Match patterns like "Topic A:", "SECTION A:", "1.", "Part 1", etc.
    const patterns = [
        /Topic\s+([A-Z])/i,
        /SECTION\s+([A-Z])/i,
        /^(\d+)\./,
        /Part\s+(\d+)/i,
        /Tier\s+(\d+)/i
    ];
    
    for (const pattern of patterns) {
        const match = heading.match(pattern);
        if (match) return match[1];
    }
    return null;
}

// Main split function
function splitMarkdownByH1() {
    console.log('=== MARKDOWN SPLITTER BY H1 TOPICS ===\n');
    
    // Read source file
    if (!fs.existsSync(INPUT_FILE)) {
        console.error(`✗ Source file not found: ${INPUT_FILE}`);
        process.exit(1);
    }
    
    const content = fs.readFileSync(INPUT_FILE, 'utf-8');
    console.log(`✓ Read source file: ${INPUT_FILE}`);
    console.log(`  Total size: ${(content.length / 1024).toFixed(1)} KB\n`);
    
    // Ensure output directory
    ensureDir(OUTPUT_DIR);
    
    // Split by H1 headings (lines starting with single #)
    // Regex: Match lines that start with exactly one # followed by space
    const lines = content.split('\n');
    const topics = [];
    let currentTopic = null;
    let currentContent = [];
    let preamble = [];  // Content before first H1
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        // Check if line is an H1 (starts with single # followed by space, not ##)
        if (/^#\s+[^#]/.test(line)) {
            // Save previous topic if exists
            if (currentTopic) {
                topics.push({
                    heading: currentTopic,
                    content: currentContent.join('\n')
                });
            } else if (currentContent.length > 0) {
                // This is preamble content before first H1
                preamble = currentContent;
            }
            
            // Start new topic
            currentTopic = line;
            currentContent = [line];
        } else {
            currentContent.push(line);
        }
    }
    
    // Don't forget the last topic
    if (currentTopic) {
        topics.push({
            heading: currentTopic,
            content: currentContent.join('\n')
        });
    }
    
    console.log(`✓ Found ${topics.length} H1 topics\n`);
    
    // Save preamble if exists
    if (preamble.length > 0) {
        const preambleFile = path.join(OUTPUT_DIR, '00_Preamble.md');
        fs.writeFileSync(preambleFile, preamble.join('\n'), 'utf-8');
        console.log(`  00_Preamble.md (${(preamble.join('\n').length / 1024).toFixed(1)} KB)`);
    }
    
    // Save each topic
    const manifest = [];
    
    topics.forEach((topic, index) => {
        const num = String(index + 1).padStart(2, '0');
        const headingText = topic.heading.replace(/^#\s+/, '').trim();
        const safeFilename = sanitizeFilename(headingText);
        const filename = `${num}_${safeFilename}.md`;
        const filepath = path.join(OUTPUT_DIR, filename);
        
        fs.writeFileSync(filepath, topic.content, 'utf-8');
        
        const sizeKB = (topic.content.length / 1024).toFixed(1);
        const lineCount = topic.content.split('\n').length;
        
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
    const manifestContent = `# Topics Index

Generated from: PMS_Interview_Final_Consolidated.md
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
    
    const indexFile = path.join(OUTPUT_DIR, '_INDEX.md');
    fs.writeFileSync(indexFile, manifestContent, 'utf-8');
    
    // Summary
    console.log('\n=== SUMMARY ===');
    console.log(`✓ Created ${topics.length} topic files`);
    console.log(`✓ Created _INDEX.md manifest`);
    console.log(`✓ Output directory: ${OUTPUT_DIR}`);
    console.log(`✓ Original file preserved: ${INPUT_FILE}`);
    
    return manifest;
}

// Run
splitMarkdownByH1();
