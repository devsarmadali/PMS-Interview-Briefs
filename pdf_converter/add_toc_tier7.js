const fs = require('fs');
const path = require('path');

const inputFile = path.join(__dirname, '../markdown/Tier 7 - Final Conceptual Synthesis.md');

try {
    let content = fs.readFileSync(inputFile, 'utf-8');
    const lines = content.split('\n');
    let toc = ["# Table of Contents\n"];
    
    // Regex for H1 and H2
    // H1: # I. Islam...
    // H2: ## 1. Ideology...
    const h1Regex = /^#\s+(.+)$/;
    const h2Regex = /^##\s+(.+)$/;

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        
        if (line === '# Table of Contents') continue; // Skip existing TOC header

        const matchH1 = line.match(h1Regex);
        if (matchH1) {
            toc.push(`- **${matchH1[1]}**`);
            continue;
        }

        const matchH2 = line.match(h2Regex);
        if (matchH2) {
             toc.push(`  - [${matchH2[1]}](#${matchH2[1].toLowerCase().replace(/[^\w]+/g, '-')})`);
        }
    }

    // Check if TOC already exists to avoid duplication (simple check)
    if (content.includes('# Table of Contents')) {
        console.log('TOC already exists. Skipping TOC addition to avoid duplication, or file needs manual cleanup.');
        // For now, simpler to just NOT write if it looks like it has one, or we could strip it. 
        // Given I just wrote the file, it doesn't have one.
    } else {
        const finalBuffer = toc.join('\n') + "\n\n<div style='page-break-after: always;'></div>\n\n" + content;
        fs.writeFileSync(inputFile, finalBuffer, 'utf-8');
        console.log('Successfully added TOC to Tier 7.');
    }

} catch (e) {
    console.error("Error:", e);
}
