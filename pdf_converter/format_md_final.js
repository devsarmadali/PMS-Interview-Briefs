const fs = require('fs');
const path = require('path');

const markdownDir = path.join(__dirname, '../markdown/');

const filesToFormat = [
    'GD....md',
    'SRT.....md',
    'Speech.md'
];

function finalPolish(text) {
    // 1. Ensure all Roman Numeral Sections are ## Headers
    text = text.replace(/^(I{1,3}|IV|V|VI{1,3}|IX|X{1,3}|XI{1,3}|XIV|XV)\.\s+([A-Z\s\(\)_-]+)$/gm, '\n## $1. $2\n');
    
    // 2. Ensure all Numbered Sections are ## Headers (if they look like main sections)
    text = text.replace(/^([1-9][0-9]*)\.\s+([A-Za-z\s\(\)_-]+)$/gm, '\n## $1. $2\n');

    // 3. Fix random broken lines inside lists (e.g. "- Emotional \n\n regulation")
    text = text.replace(/-\s+([A-Z][A-Za-z]+)\n+([a-z]+)/g, '- $1 $2');
    
    // 4. Clean up any accidental ## on normal numbers (like "## 3. Safeguards" inside a list)
    text = text.replace(/^## ([1-9])\.\s+([A-Z][a-z])/gm, '$1. $2'); 

    // 5. Final spacing cleanup
    text = text.replace(/\n{3,}/g, '\n\n');
    return text.trim() + '\n';
}

function processFiles() {
    console.log('--- STARTING FINAL POLISH ---');
    for (const fileName of filesToFormat) {
        const filePath = path.join(markdownDir, fileName);
        if (!fs.existsSync(filePath)) continue;

        const rawText = fs.readFileSync(filePath, 'utf-8');
        const formattedText = finalPolish(rawText);
        
        fs.writeFileSync(filePath, formattedText, 'utf-8');
        console.log(`[SUCCESS] Polished ${fileName}`);
    }
}

processFiles();
