const fs = require('fs');
const path = require('path');

const inputFile = path.join(__dirname, '../markdown/Exhaustive Master Research Report_ Excise, Taxation, and Narcotics Control Department, Punjab.md');

try {
    let content = fs.readFileSync(inputFile, 'utf-8');
    const lines = content.split('\n');
    let newLines = [];
    let toc = ["# Table of Contents\n"];
    
    // We will trust the existing numbering 1, 2, 3... since I just wrote them cleanly in the previous turn.
    // We will just capture the headers for the TOC.
    
    // Regex to match "## [Number]. [Title]" or "## [Title]"
    const headerRegex = /^##\s+(.*)$/;

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        let trimmedLine = line.trim();

        if (trimmedLine === '# Table of Contents') continue;
        if (trimmedLine === "<div style='page-break-after: always;'></div>") continue;

        const match = trimmedLine.match(headerRegex);
        if (match) {
            const title = match[1].trim();
            // Add to TOC
            toc.push(`- **${title}**`);
        }

        newLines.push(line.replace(/\r$/, ''));
    }

    // Combine TOC and content
    // Check if TOC has entries
    if (toc.length > 1) {
         const finalBuffer = toc.join('\n') + "\n\n<div style='page-break-after: always;'></div>\n\n" + newLines.join('\n');
         fs.writeFileSync(inputFile, finalBuffer, 'utf-8');
         console.log(`Successfully added TOC with ${toc.length - 1} entries.`);
    } else {
        console.log("No headers found for TOC.");
    }

} catch (e) {
    console.error("Error:", e);
}
