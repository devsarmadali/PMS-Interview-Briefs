const fs = require('fs');
const path = require('path');
const PDFParser = require('pdf2json');

const filesToConvert = [
    'GD....pdf',
    'SRT.....pdf',
    'Speech.pdf'
];

const sourceDir = path.join(__dirname, '../');
const targetDir = path.join(__dirname, '../markdown/');

function extractTextFromPDF(fileName) {
    return new Promise((resolve, reject) => {
        const sourceFile = path.join(sourceDir, fileName);
        if (!fs.existsSync(sourceFile)) {
            resolve(`[SKIPPED] ${fileName} not found`);
            return;
        }

        const pdfParser = new PDFParser(this, 1);
        
        pdfParser.on("pdfParser_dataError", errData => reject(errData.parserError));
        pdfParser.on("pdfParser_dataReady", pdfData => {
            const rawText = pdfParser.getRawTextContent();
            
            // Clean up parsed structure slightly
            let text = rawText.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n');
            
            const targetFileName = fileName.replace('.pdf', '.md');
            const targetFile = path.join(targetDir, targetFileName);
            
            fs.writeFileSync(targetFile, text, 'utf-8');
            resolve(`[SUCCESS] Converted ${fileName} -> markdown/${targetFileName}`);
        });

        pdfParser.loadPDF(sourceFile);
    });
}

async function convertAll() {
    console.log('--- STARTING PDF TO MD CONVERSION ---');
    for (const file of filesToConvert) {
        try {
            const msg = await extractTextFromPDF(file);
            console.log(msg);
        } catch (err) {
            console.error(`[ERROR] Processing ${file}:`, err);
        }
    }
    console.log('--- CONVERSION COMPLETE ---');
}

convertAll();
