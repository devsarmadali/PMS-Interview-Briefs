/**
 * Generate All PDFs - Unified Script
 * Compiles all active markdown files to fresh PDFs
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const md = require('markdown-it')({
    html: true,
    linkify: true,
    typographer: true
});

const BASE_DIR = 'c:\\Users\\SA\\Documents\\PMS- Interview';

// Files to convert
const FILES = [
    {
        input: 'PMS_Interview_Final_Consolidated.md',
        output: 'PMS_Interview_Final_Consolidated.pdf',
        title: 'PMS Interview Final Consolidated Dossier'
    },
    {
        input: 'Pakistan_Studies_Interview_Briefs.md',
        output: 'Pakistan_Studies_Interview_Briefs.pdf',
        title: 'Pakistan Studies Interview Briefs'
    },
    {
        input: 'Islamic_Studies_Interview_Briefs.md',
        output: 'Islamic_Studies_Interview_Briefs.pdf',
        title: 'Islamic Studies Interview Briefs'
    },
    {
        input: 'Book_Interview_Briefs.md',
        output: 'Book_Interview_Briefs.pdf',
        title: 'Book Interview Briefs'
    },
    {
        input: 'Personality_Interview_Briefs.md',
        output: 'Personality_Interview_Briefs.pdf',
        title: 'Personality Interview Briefs'
    },
    {
        input: 'interview_question_kinds_psychological_assessment_conditioning (1).md',
        output: 'interview_question_kinds_psychological_assessment_conditioning.pdf',
        title: 'Psychological Assessment & Conditioning Guide'
    }
];

// Professional CSS — Optimized for Compact Printing
const CSS = `
    body {
        font-family: 'Georgia', 'Cambria', 'Times New Roman', serif;
        font-size: 12pt;
        line-height: 1.25;
        color: #333;
        max-width: 800px;
        margin: 0 auto;
        padding: 15px;
    }
    
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Segoe UI', 'Tahoma', 'Geneva', 'Verdana', sans-serif;
        color: #2c3e50;
        margin-top: 0.6em;
        margin-bottom: 0.3em;
        page-break-after: avoid;
    }
    
    h1 { 
        border-bottom: 3px solid #2c3e50; 
        padding-bottom: 6px;
        padding-top: 8px;
        font-weight: 700;
        font-size: 22pt;
        margin-top: 1em;
        margin-bottom: 0.5em;
    }
    
    h2 { 
        border-bottom: 1px solid #7f8c8d; 
        padding-bottom: 5px;
        padding-top: 6px;
        margin-top: 0.8em;
        margin-bottom: 0.4em;
        font-weight: 600;
        font-size: 16pt;
    }
    
    h3 { 
        color: #34495e; 
        margin-top: 0.6em;
        margin-bottom: 0.3em;
        font-weight: 600; 
        font-size: 13pt;
        padding-top: 4px;
    }
    
    h4 { 
        color: #555; 
        font-size: 12pt;
        margin-top: 0.5em;
        margin-bottom: 0.2em;
        font-weight: 600;
    }
    
    h5, h6 {
        margin-top: 0.4em;
        margin-bottom: 0.2em;
        font-size: 11pt;
    }
    
    p {
        margin: 0.4em 0;
    }
    
    table { 
        border-collapse: collapse; 
        width: 100%; 
        margin: 0.8em 0;
        font-family: 'Segoe UI', sans-serif; 
        font-size: 12pt;
        page-break-inside: avoid;
    }
    
    th, td { 
        border: 1px solid #bdc3c7; 
        padding: 4px 8px;
        text-align: left; 
    }
    
    th { 
        background-color: #2c3e50; 
        color: white; 
        font-weight: 600;
        padding: 5px 8px;
    }
    
    tr:nth-child(even) { background-color: #f9f9f9; }
    
    blockquote {
        border-left: 4px solid #3498db;
        margin: 0.6em 0;
        padding: 6px 12px;
        color: #555;
        background-color: #f4f8fb;
        font-style: italic;
        page-break-inside: avoid;
        font-size: 12pt;
    }
    
    code {
        background-color: #f4f4f4;
        padding: 1px 3px;
        border-radius: 2px;
        font-family: 'Consolas', 'Monaco', monospace;
        font-size: 12pt;
    }
    
    ul, ol {
        margin: 0.4em 0;
        padding-left: 20px;
    }
    
    li { 
        margin: 0.2em 0;
        line-height: 1.25;
    }
    
    strong { color: #2c3e50; }
    em { color: #555; }
    
    hr {
        border: none;
        border-top: 1px solid #ddd;
        margin: 0.8em 0;
        padding: 0;
    }
    
    /* Reduced spacing for definition lists */
    dt {
        font-weight: 600;
        margin-top: 0.3em;
    }
    
    dd {
        margin-left: 1.5em;
        margin-bottom: 0.3em;
    }
    
    /* Page break handling */
    .page-break { page-break-after: always; }
    
    /* Header/Footer styling for print */
    @page {
        margin: 0.6in 0.5in;
        @bottom-right {
            content: counter(page);
        }
    }
`;

async function generatePDF(file, browser) {
    const inputPath = path.join(BASE_DIR, 'markdown', file.input);
    const outputPath = path.join(BASE_DIR, 'pdfs', file.output);
    
    if (!fs.existsSync(inputPath)) {
        console.log(`  ✗ File not found: ${file.input}`);
        return false;
    }
    
    try {
        const markdownContent = fs.readFileSync(inputPath, 'utf-8');
        const htmlContent = md.render(markdownContent);
        
        const finalHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>${file.title}</title>
                <style>${CSS}</style>
            </head>
            <body>
                ${htmlContent}
            </body>
            </html>
        `;
        
        const page = await browser.newPage();
        await page.setContent(finalHtml, { waitUntil: 'networkidle0', timeout: 60000 });
        
        await page.pdf({
            path: outputPath,
            format: 'A4',
            printBackground: false,
            displayHeaderFooter: true,
            headerTemplate: '<div></div>',
            footerTemplate: `
                <div style="font-size: 9pt; color: #000; width: 100%; text-align: center; padding: 5px 0;">
                    <span class="pageNumber"></span> / <span class="totalPages"></span>
                </div>
            `,
            margin: {
                top: '0.5in',
                bottom: '0.5in',
                left: '0.5in',
                right: '0.5in'
            }
        });
        
        await page.close();
        
        const stats = fs.statSync(outputPath);
        const sizeKB = (stats.size / 1024).toFixed(0);
        console.log(`  ✓ ${file.output} (${sizeKB} KB)`);
        return true;
        
    } catch (err) {
        console.log(`  ✗ Error: ${file.input} - ${err.message}`);
        return false;
    }
}

async function main() {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║           GENERATING ALL PDFs                              ║');
    console.log('╠════════════════════════════════════════════════════════════╣');
    
    const startTime = Date.now();
    
    console.log('║ Launching browser...                                        ║');
    const browser = await puppeteer.launch({ 
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    console.log('╠════════════════════════════════════════════════════════════╣');
    console.log('║ Processing files:                                          ║');
    
    let success = 0;
    let failed = 0;
    
    for (const file of FILES) {
        const result = await generatePDF(file, browser);
        if (result) success++;
        else failed++;
    }
    
    await browser.close();
    
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    
    console.log('╠════════════════════════════════════════════════════════════╣');
    console.log(`║ ✓ COMPLETE: ${success}/${FILES.length} PDFs generated (${elapsed}s)${' '.repeat(20)}║`);
    if (failed > 0) {
        console.log(`║ ✗ FAILED: ${failed} files${' '.repeat(43)}║`);
    }
    console.log('╚════════════════════════════════════════════════════════════╝');
}

main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
