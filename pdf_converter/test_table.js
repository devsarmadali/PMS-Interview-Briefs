// Test table parsing
const testTable = `| Event                            | Date                          | Significance                                             |
| -------------------------------- | ----------------------------- | -------------------------------------------------------- |
| Birth of Prophet Muhammad (PBUH) | 571 CE (Year of the Elephant) | Born in Makkah, Banu Hashim clan of Quraish              |
| First Revelation                 | 610 CE, Cave Hira             | Surah Al-Alaq (96:1-5), Jibreel appears                  |
| Hijrah to Madinah                | 622 CE (1 AH)                 | Islamic calendar begins; first Islamic state established |`;

function isSeparatorLine(line) {
    const cleaned = line.trim();
    if (!cleaned.startsWith('|') || !cleaned.endsWith('|')) return false;
    const remaining = cleaned.replace(/[\|\-:\s]/g, '');
    return remaining.length === 0 && cleaned.includes('-');
}

function tableToProase(tableText) {
    const lines = tableText.trim().split('\n').filter(line => line.trim());
    console.log('Total lines:', lines.length);
    
    if (lines.length < 3) return '';
    
    // Find the separator line
    let separatorIdx = -1;
    for (let i = 0; i < lines.length; i++) {
        console.log(`Line ${i}: isSep=${isSeparatorLine(lines[i])}`);
        if (isSeparatorLine(lines[i])) {
            separatorIdx = i;
            break;
        }
    }
    
    console.log('Separator at index:', separatorIdx);
    
    if (separatorIdx === -1 || separatorIdx === 0) return '';
    
    // Header is the line before separator
    const headerLine = lines[separatorIdx - 1];
    const headers = headerLine
        .split('|')
        .map(h => h.trim().replace(/\*\*/g, ''))
        .filter(h => h);
    
    console.log('Headers:', headers);
    
    // Get data lines (after separator)
    const dataLines = lines.slice(separatorIdx + 1);
    console.log('Data lines:', dataLines.length);
    
    const rows = [];
    
    for (const line of dataLines) {
        if (isSeparatorLine(line) || !line.includes('|')) continue;
        
        const cells = line
            .split('|')
            .map(c => c.trim().replace(/\*\*/g, ''))
            .filter(c => c && !c.match(/^[-:\s]*$/));
        
        console.log('Cells:', cells);
        
        if (cells.length === 0) continue;
        
        // Create prose from row based on column count
        if (cells.length === 1) {
            rows.push(cells[0]);
        } else if (cells.length === 2) {
            rows.push(`${cells[0]}: ${cells[1]}`);
        } else if (cells.length === 3) {
            rows.push(`${cells[0]} in ${cells[1]}: ${cells[2]}`);
        } else {
            rows.push(`${cells[0]}: ${cells.slice(1).join('; ')}`);
        }
    }
    
    return rows.join('\n');
}

console.log('\n=== RESULT ===\n');
console.log(tableToProase(testTable));
