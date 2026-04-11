const fs = require('fs');
const path = require('path');

const inputFile = path.join(__dirname, '../markdown/Interview_Questions_Formatted.md');
let text = fs.readFileSync(inputFile, 'utf-8');

let lines = text.split('\n');

for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    // If it's a question line
    if (line.startsWith('**Q:**')) {
        let qText = line.substring(6).trim();
        // Remove trailing <br> spaces if they exist
        qText = qText.replace(/\s{2,}$/, '');
        lines[i] = '\n**Q: ' + qText + '**\n';
    } 
    // If it's an answer line
    else if (line.startsWith('**A:**')) {
        let aText = line.substring(6).trim();
        lines[i] = 'A: ' + aText;
    }
}

// Re-join and clean up multiple consecutive blank lines
let newText = lines.join('\n');
newText = newText.replace(/\n{3,}/g, '\n\n'); 

fs.writeFileSync(inputFile, newText, 'utf-8');
console.log('Successfully distinctly formatted Questions (bolded entirely) and Answers (unbolded).');
