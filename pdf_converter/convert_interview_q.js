const fs = require('fs');
const path = require('path');
const PDFParser = require('pdf2json');

const sourceFile = path.join(__dirname, '../Interview_Questions (1).pdf');
const targetFile = path.join(__dirname, '../markdown/Interview_Questions.md');

function extractTextFromPDF() {
    return new Promise((resolve, reject) => {
        if (!fs.existsSync(sourceFile)) {
            resolve(`[SKIPPED] ${sourceFile} not found`);
            return;
        }

        const pdfParser = new PDFParser(undefined, 1);
        
        pdfParser.on("pdfParser_dataError", errData => reject(errData.parserError));
        pdfParser.on("pdfParser_dataReady", pdfData => {
            const rawText = pdfParser.getRawTextContent();
            
            // Clean up parsed structure slightly before saving
            let text = rawText.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n');
            
            fs.writeFileSync(targetFile, text, 'utf-8');
            resolve(`[SUCCESS] Converted Interview_Questions (1).pdf -> markdown/Interview_Questions.md`);
        });

        pdfParser.loadPDF(sourceFile);
    });
}

async function run() {
    console.log('--- STARTING CONVERSION ---');
    try {
        const msg = await extractTextFromPDF();
        console.log(msg);
    } catch (err) {
        console.error(`[ERROR] Processing file:`, err);
    }
    console.log('--- CONVERSION COMPLETE ---');
}

run();
