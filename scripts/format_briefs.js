const fs = require('fs');
const path = require('path');

// Configuration
const TARGET_DIR = path.join(__dirname, '..'); // Assuming script is in /scripts, go up one level
const PAGE_BREAK = "<div style='page-break-after: always;'></div>";
const PAGE_BREAK_REGEX = /<div style='page-break-after: always;'><\/div>/;

// Files that require deeper formatting (H3)
const DEEP_FORMAT_FILES = [
    'Personality_Interview_Briefs.md',
    'Islamic_Studies_Interview_Briefs.md',
    'Subject_Conceptual_Briefs.md',
    'Pakistan_Studies_Expanded.md' // Often structured similarly
];

const isHeader = (line) => {
    return /^#{1,4}\s/.test(line);
};

const isMajorHeader = (line, fileName) => {
    const isMd = line.startsWith('# ') || line.startsWith('## ');
    if (isMd) return true;
    
    // Check for H3 if file needs deep formatting
    if (DEEP_FORMAT_FILES.some(f => fileName.endsWith(f))) {
        return line.startsWith('### ');
    }
    
    return false;
};

const isExempted = (line) => {
    const lower = line.toLowerCase();
    return lower.includes('table of contents') || 
           lower.includes('tabe of contents') || 
           lower.includes('toc');
};

const processFile = (filePath) => {
    const fileName = path.basename(filePath);
    console.log(`Processing: ${fileName}`);
    
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    let newLines = [];
    let modified = false;
    let firstHeaderFound = false;
    let lastNonEmptyLineWasHeader = false;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmedLine = line.trim();
        
        // Track previous non-empty line status to prevent orphans
        // logic: if we are about to insert a break, check if last non-empty was a header
        
        const currentIsMajor = isMajorHeader(line, fileName);
        const currentIsHeader = isHeader(line);

        if (currentIsMajor && !isExempted(line)) {
            if (!firstHeaderFound) {
                firstHeaderFound = true;
                newLines.push(line);
                lastNonEmptyLineWasHeader = true; // Title is a header
                continue;
            }

            // Check for existing page break in previous 5 lines
            let hasExistingBreak = false;
            for (let j = 1; j <= 5; j++) {
                if (newLines.length - j >= 0) {
                     if (PAGE_BREAK_REGEX.test(newLines[newLines.length - j])) {
                         hasExistingBreak = true;
                         break;
                     }
                }
            }
            
            // ORPHAN PROTECTION:
            // If the last non-empty line was ALSO a header, DO NOT insert a break.
            // This keeps "## Part 1" and "### 1. Quaid-e-Azam" together.
            if (!hasExistingBreak && !lastNonEmptyLineWasHeader) {
                console.log(`  Adding page break before: ${line.substring(0, 20)}...`);
                newLines.push(''); // Add blank line for readability
                newLines.push(PAGE_BREAK);
                newLines.push(''); // Add blank line
                modified = true;
            }
        }
        
        newLines.push(line);
        
        if (trimmedLine.length > 0) {
            lastNonEmptyLineWasHeader = currentIsHeader;
        }
    }

    if (modified) {
        fs.writeFileSync(filePath, newLines.join('\n'), 'utf8');
        console.log(`  Saved changes to ${fileName}`);
    } else {
        console.log(`  No changes needed for ${fileName}`);
    }
};

// Helper to get all files recursively
const getAllFiles = (dirPath, arrayOfFiles) => {
    arrayOfFiles = arrayOfFiles || [];

    const files = fs.readdirSync(dirPath);

    files.forEach(function(file) {
        const fullPath = path.join(dirPath, file);
        try {
            if (fs.statSync(fullPath).isDirectory()) {
                if (file !== 'node_modules' && file !== '.git' && file !== '.agent') {
                     // console.log(`Entering: ${file}`);
                     arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
                }
            } else {
                arrayOfFiles.push(fullPath);
            }
        } catch (e) {
            console.error(`Error accessing ${fullPath}: ${e.message}`);
        }
    });

    return arrayOfFiles;
};

// Main function
const main = () => {
    console.log(`Scanning directory: ${TARGET_DIR}`);
    
    try {
        const allFiles = getAllFiles(TARGET_DIR);
        
        const mdFiles = allFiles.filter(file => {
            const fileName = path.basename(file).toLowerCase();
            const fullPathLower = file.toLowerCase();
            
            // Check extension
            const isMd = fullPathLower.endsWith('.md') || fullPathLower.endsWith('.mmd');
            if (!isMd) return false;
            
            // Check exclusions
            if (fileName.includes('node_modules')) return false;
            if (fullPathLower.includes('\\.git\\')) return false;
            if (fullPathLower.includes('/.git/')) return false;
            
            return true;
        });

        if (mdFiles.length === 0) {
            console.log('No markdown files found to process.');
            return;
        }

        console.log(`Found ${mdFiles.length} markdown/mmd files.`);
        
        mdFiles.forEach(file => {
            processFile(file);
        });
        
        console.log('Done.');
        
    } catch (err) {
        console.error('Error scanning files:', err);
    }
};

main();
