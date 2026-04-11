const fs = require('fs');
const path = require('path');

const markdownDir = path.join(__dirname, '../markdown/');

const filesToFormat = [
    'GD....md',
    'SRT.....md',
    'Speech.md'
];

function formatMarkdown(text) {
    // 1. Remove Any Ghost Page Breaks like "--------------------------------" or "----------------Page (0) Break----------------"
    text = text.replace(/-{10,}(?:Page \(\d+\) Break)?-{10,}/g, '');
    text = text.replace(/_{10,}(?:Page \(\d+\) Break)?_{10,}/g, '');

    // 2. Format Roman Numeral Headers correctly (I. II. III. IV. V. VI. VII. VIII. IX. X. XI. XII. XIII. XIV. XV.)
    text = text.replace(/^(I{1,3}|IV|V|VI{1,3}|IX|X{1,3})\.\s+([A-Z\s\(\)_-]+)$/gm, '\n## $1. $2\n');
    text = text.replace(/^(XI{1,3}|XIV|XV)\.\s+([A-Z\s\(\)_-]+)$/gm, '\n## $1. $2\n'); // Expanded roman numerals
    
    // Format numeric top-level headers (e.g., "1. Core Spine")
    text = text.replace(/^([1-9][0-9]*)\.\s+([A-Za-z\s\(\)_-]+)$/gm, '\n## $1. $2\n');

    // 3. Format Sub-headers (A., B., C.)
    text = text.replace(/^([A-Z])\.\s+([A-Za-z\s\(\)-]+)$/gm, '\n### $1. $2\n');

    // 4. Fix lists (convert literal bullet characters or malformed lists)
    text = text.replace(/^[\u2022\u00B7\u25E6\u2043\u2219\uF0B7]\s*/gm, '- '); // Convert • and Word bullet point to -
    text = text.replace(/^\s*/gm, '- '); // Specific fix for weird word bullet character from PDF
    
    // Fix broken list lines where dash is stuck to text or has weird spacing, and merge them back
    // Convert "- Item 1 - Item 2 - Item 3" into proper bullets
    text = text.replace(/-\s+([A-Z][^-]+?)\s+(?=-\s+[A-Z])/gm, '- $1\n');
    text = text.replace(/\s+-\s+([A-Z])/g, '\n- $1');

    // 5. Fix bolding cues (e.g., Template: >, Tone: )
    text = text.replace(/^(Template|Tone|Rule|Rules|Mental Cue|Purpose):/gm, '**$1:**');

    // 6. Clean up excessive newlines
    text = text.replace(/\n{3,}/g, '\n\n');
    
    // 7. Clean up leading/trailing spaces on lines
    text = text.split('\n').map(line => line.trimEnd()).join('\n');

    // Remove any leading newlines and ensure one trailing newline
    return text.trim() + '\n';
}

function processFiles() {
    console.log('--- STARTING MARKDOWN FORMATTING PASS 2 ---');
    for (const fileName of filesToFormat) {
        const filePath = path.join(markdownDir, fileName);
        if (!fs.existsSync(filePath)) {
            console.log(`[SKIPPED] File not found: ${filePath}`);
            continue;
        }

        const rawText = fs.readFileSync(filePath, 'utf-8');
        const formattedText = formatMarkdown(rawText);
        
        fs.writeFileSync(filePath, formattedText, 'utf-8');
        console.log(`[SUCCESS] Formatted ${fileName}`);
    }
    console.log('--- FORMATTING COMPLETE ---');
}

processFiles();
