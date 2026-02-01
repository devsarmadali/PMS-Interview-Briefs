const fs = require('fs');
const path = require('path');
const md = require('markdown-it')({
    html: true,
    linkify: true,
    typographer: true
});
const puppeteer = require('puppeteer');

// Paths
const inputFile = path.join(__dirname, '../PMS_Interview_Master_Dossier_Compiled.md');
const outputFile = path.join(__dirname, '../PMS_Interview_Master_Dossier_Final.pdf');

// Professional CSS Styling
const css = `
<style>
    @import url('https://fonts.googleapis.com/css2?family=Merriweather:wght@300;400;700;900&family=Open+Sans:wght@400;600;700&display=swap');

    body {
        font-family: 'Open Sans', sans-serif;
        font-size: 11pt;
        line-height: 1.6;
        color: #333;
        margin: 0;
        padding: 0;
        background-color: white;
    }

    /* Headings */
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Merriweather', serif;
        color: #2c3e50;
        margin-top: 1.5em;
        margin-bottom: 0.5em;
        page-break-after: avoid;
    }

    h1 {
        font-size: 24pt;
        border-bottom: 3px solid #2c3e50;
        padding-bottom: 0.3em;
        margin-top: 0; /* Clear top margin for first element on page */
        /* Force page break before major Tiers (H1), except the very first one */
        page-break-before: always;
    }
    h1:first-of-type {
        page-break-before: auto;
    }

    h2 {
        font-size: 16pt;
        border-bottom: 1px solid #bdc3c7;
        padding-bottom: 5px;
        margin-top: 2em;
    }

    h3 {
        font-size: 12pt;
        font-weight: 700;
        text-transform: uppercase;
        color: #34495e;
        margin-top: 1.5em;
    }

    /* Body Text */
    p {
        margin-bottom: 1em;
        text-align: justify;
    }

    /* Lists */
    ul, ol {
        margin-bottom: 1em;
        padding-left: 1.5em;
    }
    li {
        margin-bottom: 0.4em;
    }

    /* Blockquotes/Highlights */
    blockquote {
        font-family: 'Merriweather', serif;
        font-style: italic;
        color: #555;
        background: #f4f6f7;
        border-left: 5px solid #3498db;
        margin: 1.5em 0;
        padding: 1em 1.5em;
    }

    /* Interview Hooks Styling */
    blockquote p {
        margin: 0;
    }

    strong {
        color: #000;
        font-weight: 700;
    }

    /* Code Blocks (if any) */
    code {
        background: #ecf0f1;
        padding: 2px 5px;
        border-radius: 3px;
        font-family: 'Courier New', monospace;
    }

    /* Links */
    a {
        color: #2980b9;
        text-decoration: none;
    }
    
    /* Horizontal Rule */
    hr {
        border: 0;
        height: 1px;
        background: #bdc3c7;
        margin: 3em 0;
    }

    /* Table Styling */
    table {
        width: 100%;
        border-collapse: collapse;
        margin: 1.5em 0;
        font-size: 10pt;
        page-break-inside: auto;
    }
    
    thead {
        display: table-header-group;
    }
    
    tr {
        page-break-inside: avoid;
        page-break-after: auto;
    }
    
    th, td {
        border: 1px solid #bdc3c7;
        padding: 8px 12px;
        text-align: left;
        vertical-align: top;
    }
    
    th {
        background-color: #2c3e50;
        color: white;
        font-family: 'Merriweather', serif;
        font-weight: 700;
        font-size: 9pt;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    
    tbody tr:nth-child(even) {
        background-color: #f8f9fa;
    }
    
    tbody tr:hover {
        background-color: #ecf0f1;
    }
    
    td:first-child {
        font-weight: 600;
        color: #34495e;
    }
</style>
`;

(async () => {
    try {
        console.log('--- STARTING PDF CONVERSION ---');
        console.log(`Input File: ${inputFile}`);
        
        if (!fs.existsSync(inputFile)) {
            throw new Error('Input markdown file not found!');
        }

        const markdown = fs.readFileSync(inputFile, 'utf-8');
        
        console.log('Rendering HTML...');
        const htmlContent = md.render(markdown);

        // Wrap in full HTML structure
        const fullHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                ${css}
            </head>
            <body>
                ${htmlContent}
            </body>
            </html>
        `;

        console.log('Launching Puppeteer (Chrome)...');
        const browser = await puppeteer.launch({ 
            headless: "new"
        });
        const page = await browser.newPage();
        
        console.log('Setting content...');
        await page.setContent(fullHtml, { waitUntil: 'networkidle0' });

        console.log('Printing to PDF (A4)...');
        await page.pdf({
            path: outputFile,
            format: 'A4',
            printBackground: true,
            displayHeaderFooter: true,
            // Header/Footer Templates (HTML)
            headerTemplate: '<div></div>',
            footerTemplate: `
                <div style="font-size: 8px; font-family: sans-serif; color: #7f8c8d; margin: 0 auto; width: 100%; text-align: center;">
                    PMS/CSS Interview Dossier 2026 | Compiled by AI Research Agent | Page <span class="pageNumber"></span> of <span class="totalPages"></span>
                </div>
            `,
            margin: {
                top: '0.5in',
                bottom: '0.5in',
                left: '0.5in',
                right: '0.5in'
            }
        });

        await browser.close();
        console.log('--- SUCCESS ---');
        console.log(`PDF saved to: ${outputFile}`);

    } catch (e) {
        console.error('CRITICAL ERROR:', e);
        process.exit(1);
    }
})();
