const fs = require('fs');
const path = require('path');

const inputFile = path.join(__dirname, '../markdown/PMS_Interview_Master_Dossier_Compiled.md');

try {
    let content = fs.readFileSync(inputFile, 'utf-8');
    // Split by newline, but we'll trim each line later to handle \r
    const lines = content.split('\n');
    let newLines = [];
    let toc = ["# Table of Contents\n"];
    let topicCount = 1;

    // Regex to match "## [Number]. [Title]" or "## [Title]"
    // Adjusted to be more robust. matches start of string, ##, space, optional numbers, capture title.
    const headerRegex = /^##\s+(?:(?:\d+\.)+\s*)?(.*)$/;

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        let trimmedLine = line.trim();

        // Skip existing TOC header if present from previous run
        if (trimmedLine === '# Table of Contents') continue;
        // Skip existing TOC entries if they exist (heuristic: starts with - **Number)
        // Actually, safest is just to ignore the old TOC block if we can find it, 
        // but since the previous run produced 0 topics, the TOC block is likely empty or just the header.
        // We'll just rely on skipping the header.

        const match = trimmedLine.match(headerRegex);
        if (match) {
            // It's a header line
            const originalTitle = match[1].trim();
            const newHeader = `## ${topicCount}. ${originalTitle}`;
            
            // Add to lines
            // We push the new header. We preserve the whitespace around it? 
            // Markdown headers usually need empty lines, so we'll ensure breaks.
            newLines.push(newHeader);
            
            // Add to TOC
            toc.push(`- **${topicCount}. ${originalTitle}**`);
            
            topicCount++;
        } else {
            // Push the original line (preserving \r if needed, or we can just join with \n later and use trimmed? 
            // Better to keep original line structure but maybe clean up \r for consistency.)
            // We will push the trimmed line? No, that ruins indentation.
            // We push the original `line` BUT:
            // If the previous run added a TOC page break div, we might want to remove it to avoid duplicates.
            if (trimmedLine === "<div style='page-break-after: always;'></div>") continue;

            newLines.push(line.replace(/\r$/, '')); // remove \r to normalize to \n join
        }
    }

    // Combine TOC and content
    const finalBuffer = toc.join('\n') + "\n\n<div style='page-break-after: always;'></div>\n\n" + newLines.join('\n');

    fs.writeFileSync(inputFile, finalBuffer, 'utf-8');
    console.log(`Successfully renumbered ${topicCount - 1} topics and added TOC.`);

} catch (e) {
    console.error("Error:", e);
}
