const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../markdown/PMS_CSS_Conceptual_Interview_Briefs.md');
const backupPath = path.join(__dirname, '../markdown/PMS_CSS_Conceptual_Interview_Briefs.md.bak');

try {
    if (!fs.existsSync(filePath)) {
        console.error('File not found:', filePath);
        process.exit(1);
    }

    // Create backup
    fs.copyFileSync(filePath, backupPath);
    console.log(`Backup created at ${backupPath}`);

    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split(/\r?\n/);
    const newLines = [];

    let isPanelSafeSection = false;
    let isQuestionNext = false;
    let skipBlankLines = false;

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim(); // trim for check, but use original for preserving indentation if needed? Markdown usually 0 indent for top level.

        // Detect Sub-headers to remove
        if (line === '**Core Concept**' || line === '**Administrative Meaning**') {
            skipBlankLines = true; // Skip following blank lines to tighten spacing
            continue;
        }

        if (line === '**Interview Angle**') {
            isQuestionNext = true;
            skipBlankLines = true;
            continue;
        }

        if (line === '**Panel-Safe Answer**') {
            isPanelSafeSection = true;
            skipBlankLines = true;
            continue;
        }

        // Reset section flags on separator or new topic
        if (line.startsWith('---') || line.startsWith('####')) {
            isPanelSafeSection = false;
            isQuestionNext = false;
            skipBlankLines = false;
        }

        // Handle Sections
        if (isQuestionNext) {
            if (line === '') {
                if (skipBlankLines) continue; // Skip initial blanks
                newLines.push(line);
                continue;
            }
            // Found the question line
            if (line.startsWith('- "') || line.startsWith('- "')) {
                // remove bullet, add underline
                const qText = line.replace(/^- /, '');
                newLines.push(`<u>${qText}</u>`);
                isQuestionNext = false; // Done finding question
                skipBlankLines = false;
                continue;
            } else {
                 // Might be a weird formatted question, keep as is but assume end of wait
                 // But strictly, if it's text, it's likely the question.
                 // safe fallback: just keep it
                 newLines.push(line);
                 isQuestionNext = false;
                 skipBlankLines = false;
                 continue;
            }
        }

        if (isPanelSafeSection) {
            if (line === '') {
                if (skipBlankLines) continue;
                newLines.push(line);
                continue;
            }
            if (line.startsWith('- ')) {
                // Italicize answer bullets
                const aText = line.replace(/^- /, '');
                newLines.push(`- *${aText}*`);
                skipBlankLines = false;
                continue;
            }
             // If section ended (e.g. text not starting with bullet?), usually answers are bullets.
             // Just keep line.
        }

        // Normal Lines (Core Concept, Admin Meaning content)
        if (line === '') {
            if (skipBlankLines) continue;
            newLines.push(lines[i]); // Keep original logical blank line
        } else {
            skipBlankLines = false;
            newLines.push(lines[i]);
        }
    }

    // Join and write
    const newContent = newLines.join('\r\n'); // Use CRLF for Windows compatibility
    fs.writeFileSync(filePath, newContent, 'utf-8');
    console.log('File reformatted successfully.');

} catch (err) {
    console.error('Error:', err);
}
