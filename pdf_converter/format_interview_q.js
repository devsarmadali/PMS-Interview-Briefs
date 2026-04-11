const fs = require('fs');
const path = require('path');

const inputFile = path.join(__dirname, '../markdown/Interview_Questions.md');
const outputFile = path.join(__dirname, '../markdown/Interview_Questions_Formatted.md');

function formatQuestions() {
    let rawText = fs.readFileSync(inputFile, 'utf-8');

    // 1. Remove Page Breaks
    rawText = rawText.replace(/----------------Page \(\d+\) Break----------------/g, '');

    const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    let formattedText = '# Interview Questions: Psychological Assessment & Conditioning\n\n';
    
    const isHeader = (line) => {
        if (line.includes('?')) return false;
        if (line.startsWith('Tell ') || line.startsWith('Describe ') || line.startsWith('Mention ')) return false;
        if (line.match(/^[0-9]\./)) return false; 
        if (line.match(/^[A-Z][a-z]/) && !line.endsWith('.') && line.length < 60) {
            if (line.includes('Interview Questions') || line.includes('Assessment & Cond')) return false;
            return true;
        }
        return false;
    };

    const isQuestionLine = (line) => {
        return line.includes('?') || line.includes('Tell ') || line.includes('Describe ') || line.includes('Mention ');
    }

    const getSplitPoint = (line) => {
        let qIndex = line.indexOf('?');
        if (qIndex !== -1) return qIndex;

        // For imperatives, assume the first sentence is the question
        let dotIndex = line.indexOf('. ');
        if (dotIndex !== -1 && (line.startsWith('Tell ') || line.startsWith('Describe ') || line.startsWith('Mention '))) {
            return dotIndex; // returns index of '.'
        }
        
        return -1;
    }

    let i = 2; // Skip first two lines which are the main title
    
    while (i < lines.length) {
        let line = lines[i];
        
        if (isHeader(line)) {
            formattedText += `\n## ${line}\n\n`;
            i++;
            continue;
        }

        let splitIndex = getSplitPoint(line);
        if (splitIndex !== -1 && splitIndex < line.length - 1) {
            // Q and A on same line
            let question = line.substring(0, splitIndex + 1).trim();
            let answer = line.substring(splitIndex + 1).trim();
            
            let j = i + 1;
            while (j < lines.length && !isHeader(lines[j]) && !isQuestionLine(lines[j]) && !lines[j].match(/^[0-9]\./)) {
                answer += ' ' + lines[j].trim();
                j++;
            }
            
            formattedText += `**Q:** ${question}\n\n**A:** ${answer}\n\n---\n\n`;
            i = j;
        } 
        else if (splitIndex !== -1 && splitIndex === line.length - 1) {
            // Question on its own line
            let question = line;
            let answer = '';
            
            let j = i + 1;
            // Collect answer lines until next header or question
            while (j < lines.length && !isHeader(lines[j]) && !isQuestionLine(lines[j]) && !lines[j].match(/^[0-9]\./)) {
                answer += ' ' + lines[j].trim();
                j++;
            }
            
            formattedText += `**Q:** ${question}\n\n**A:** ${answer.trim()}\n\n---\n\n`;
            i = j;
        }
        else {
            // For leftover lines like enumerated lists under questions.
            formattedText += `${line}\n`;
            if (line.match(/^[0-9]\./)) {
                formattedText += '\n';
            }
            i++;
        }
    }

    // Clean up double spaces
    formattedText = formattedText.replace(/  +/g, ' ');

    fs.writeFileSync(outputFile, formattedText, 'utf-8');
    console.log(`Formatted saved to ${outputFile}`);
}

formatQuestions();
