const fs = require('fs');
const path = require('path');

const inputFile = path.join(__dirname, '../markdown/Interview_Questions_Formatted.md');

function removeBlankLines() {
    let rawText = fs.readFileSync(inputFile, 'utf-8');

    // Remove the blank line between Q and A, putting them in consecutive lines.
    // By adding two spaces at the end of the Q line, md renderer translates it to a <br> 
    // instead of creating two separate <p> tags with large margins.
    rawText = rawText.replace(/(\*\*Q:[^\n]+)\n\n\*\*A:\*\*/g, '$1  \n**A:**');
    
    // Remove blank lines before and after horizontal rules (---)
    rawText = rawText.replace(/\n\n---\n\n/g, '\n---\n');

    fs.writeFileSync(inputFile, rawText, 'utf-8');
    console.log(`Removed blank spaces and collapsed Q&A lines in ${inputFile}`);
}

removeBlankLines();
