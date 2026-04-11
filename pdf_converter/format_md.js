const fs = require('fs');
const path = require('path');

const markdownDir = path.join(__dirname, '../markdown/');

const filesToFormat = [
    'GD....md',
    'SRT.....md',
    'Speech.md'
];

function formatMarkdown(text) {
    // 1. Remove Page Breaks
    text = text.replace(/_{0,}Page \(\d+\) Break_{0,}/g, '');
    text = text.replace(/-{10,}Page \(\d+\) Break-{10,}/g, '');

    // 2. Format Roman Numeral or Numbered Headers (e.g., "I. PANEL PURPOSE", "1. Core Spine")
    // Needs to be at the start of a line, optionally preceded by spaces.
    text = text.replace(/^(I{1,3}|IV|V|VI{1,3}|IX|X{1,3}|[1-9][0-9]*)\.\s+([A-Z\s\(\)_-]+)$/gm, '\n## $1. $2\n');
    
    // 3. Format Sub-headers (A., B., C.)
    text = text.replace(/^([A-Z])\.\s+([A-Za-z\s\(\)-]+)$/gm, '\n### $1. $2\n');

    // 4. Fix lists (convert literal bullet characters or malformed lists)
    text = text.replace(/^[\u2022\u00B7\u25E6\u2043\u2219]\s*/gm, '- '); // Convert • to -
    
    // Fix broken list lines where dash is stuck to text or has weird spacing
    // e.g., "- Leadership emergence - Authority" -> split them
    text = text.replace(/-\s+([A-Z][^-]+?)(?=\s+-|$)/gm, '- $1\n');

    // 5. Fix bolding cues (e.g., Template: >, Tone: )
    text = text.replace(/^(Template|Tone|Rule|Rules|Mental Cue|Purpose):/gm, '**$1:**');

    // 6. Clean up excessive newlines
    text = text.replace(/\n{3,}/g, '\n\n');
    
    // 7. Clean up leading/trailing spaces on lines
    text = text.split('\n').map(line => line.trimEnd()).join('\n');

    return text.trim() + '\n';
}

function processFiles() {
    console.log('--- STARTING MARKDOWN FORMATTING ---');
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
