const fs = require('fs');
const path = require('path');

const inputFile = path.join(__dirname, '../markdown/Interview_Questions_Formatted.md');
let text = fs.readFileSync(inputFile, 'utf-8');

// The issue was that text directly above --- turns into an H2 (which is bold and large).
// Also if there's no blank line or double-space, markdown merges lines.

let outLines = [];
let lines = text.split('\n');

for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    
    // Skip empty lines that are just whitespace to clean up
    if (line === '') {
        continue;
    }

    // Keep headers and rules with blank lines around them
    if (line.startsWith('#')) {
        outLines.push('');
        outLines.push(line);
        outLines.push('');
    } else if (line === '---') {
        outLines.push('');
        outLines.push(line);
        outLines.push('');
    } else if (line.startsWith('**Q:')) {
        // Entire Q line is bolded. We need 2 spaces at the end for line break in markdown without paragraph margin.
        let qText = line.replace(/\*+/g, '').replace(/^Q:\s*/, '').trim();
        outLines.push(`**Q: ${qText}**  `); // Two spaces at end!
    } else if (line.startsWith('A:')) {
        let aText = line.substring(2).trim();
        outLines.push(`A: ${aText}`);
    } else if (line.startsWith('**Q:**')) {
        let qText = line.substring(6).trim();
        outLines.push(`**Q: ${qText}**  `);
    } else if (line.startsWith('**A:**')) {
        let aText = line.substring(6).trim();
        outLines.push(`A: ${aText}`);
    } else {
        // any other text (like lists)
        outLines.push(line);
    }
}

// Clean up multiple newlines safely
let cleanText = outLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();

fs.writeFileSync(inputFile, cleanText, 'utf-8');
console.log('Fixed markdown H2 conflicts and restored formatting.');
