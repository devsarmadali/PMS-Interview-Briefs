const fs = require('fs');
const path = require('path');

const inputFile = path.join(__dirname, '../markdown/Interview_Questions_Formatted.md');

function cleanQuestions() {
    let rawText = fs.readFileSync(inputFile, 'utf-8');

    // 1. Re-map ambiguity weaknesses to panel-safe ones
    // "Overthinking under ambiguity..." -> "Lower retention of exact statistics..."
    rawText = rawText.replace(/Overthinking under ambiguity, which I manage through structured decision-making\./g, 
                              "Lower retention of exact statistics, which I manage through diligent note-taking.");
    
    // "Excessive caution in ambiguous situations. Lower retention of exact statistics. Dislike for repetitive low-skilled tasks."
    // -> "Lower retention of exact statistics. Dislike for repetitive low-skilled tasks."
    rawText = rawText.replace(/Excessive caution in ambiguous situations\.\s*/g, "");
    
    // "Delay when information is incomplete. I try to get complete information before taking action." -> "Lower retention of exact statistics. I try to compensate this by keeping detailed professional notes."
    rawText = rawText.replace(/Delay when information is incomplete\. I try to get complete information before taking action\./g, 
                              "Dislike for repetitive low-skilled tasks, which I manage by streamlining workflows.");
    
    // "Quick decisions when situation demands so." (Controlled weakness)
    rawText = rawText.replace(/Quick decisions when situation demands so\./g, 
                              "Over-involvement in details, which I have controlled by learning to delegate effectively.");

    // "Quicker Decisions under ambiguity." (needs improvement)
    rawText = rawText.replace(/Quicker Decisions under ambiguity\./g, 
                              "Delegation of minor tasks, which I am actively practicing.");
    
    // 2. Remove unnecessary blank lines (e.g. 3 or more newlines become 2 newlines)
    // We want a standard spacing: one blank line between Q & A, one horizontal rule, etc.
    // The markdown currently has things like `**A:** ...\n\n---\n\n\n\n## Next`
    rawText = rawText.replace(/\n{3,}/g, '\n\n');

    fs.writeFileSync(inputFile, rawText, 'utf-8');
    console.log(`Cleaned up weaknesses and spacing in ${inputFile}`);
}

cleanQuestions();
