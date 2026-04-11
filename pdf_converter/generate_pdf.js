const fs = require('fs');
const path = require('path');
const md = require('markdown-it')({
    html: true,
    linkify: true,
    typographer: true
});
const puppeteer = require('puppeteer');

// Paths
const inputFile = path.join(__dirname, '../markdown/PMS_Interview_Master_Dossier_Compiled.md');
const outputFile = path.join(__dirname, '../pdfs/PMS_Interview_Master_Dossier_Final.pdf');

// Professional CSS Styling
const css = `
<style>
    @import url('https://fonts.googleapis.com/css2?family=Merriweather:wght@300;400;700;900&family=Open+Sans:wght@400;600;700&display=swap');

    body {
        font-family: 'Open Sans', sans-serif;
        font-size: 12pt;
        line-height: 1.25;
        color: #000;
        margin: 0;
        padding: 15px;
        background-color: transparent;
    }

    /* Headings */
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Merriweather', serif;
        color: #000;
        margin-top: 0.6em;
        margin-bottom: 0.3em;
        page-break-after: avoid;
    }

    h1 {
        font-size: 18pt;
        border-bottom: 3px solid #000;
        padding-bottom: 6px;
        padding-top: 8px;
        margin-top: 1em;
        margin-bottom: 0.5em;
    }

    h2 {
        font-size: 15pt;
        border-bottom: 1px solid #000;
        padding-bottom: 5px;
        padding-top: 6px;
        margin-top: 0.8em;
        margin-bottom: 0.4em;
    }

    h3 {
        font-size: 11pt;
        font-weight: 700;
        text-transform: uppercase;
        color: #000;
        margin-top: 0.6em;
        margin-bottom: 0.3em;
        padding-top: 4px;
    }

    /* Body Text */
    p {
        margin-bottom: 0.4em;
        text-align: justify;
    }

    /* Lists */
    ul, ol {
        margin-bottom: 0.4em;
        margin-top: 0.2em;
        padding-left: 20px;
    }
    li {
        margin-bottom: 0.2em;
        line-height: 1.25;
    }

    /* Blockquotes/Highlights */
    blockquote {
        font-family: 'Merriweather', serif;
        font-style: italic;
        color: #000;
        background: #f4f6f7;
        border-left: 5px solid #000;
        margin: 0.6em 0;
        padding: 0.6em 1em;
        font-size: 11pt;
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
        padding: 1px 3px;
        border-radius: 3px;
        font-family: 'Courier New', monospace;
    }

    /* Links */
    a {
        color: #000;
        text-decoration: none;
    }
    
    
    /* Horizontal Rule */
    hr {
        border: 0;
        height: 1px;
        background: #bdc3c7;
        margin: 0.8em 0;
        padding: 0;
    }

    /* Table Styling */
    table {
        width: 100%;
        border-collapse: collapse;
        margin: 0.8em 0;
        font-size: 11pt;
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
        border: 1px solid #000;
        padding: 4px 8px;
        text-align: left;
        vertical-align: top;
    }
    
    th {
        background-color: transparent;
        color: #000;
        font-family: 'Merriweather', serif;
        font-weight: 700;
        font-size: 11pt;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        padding: 5px 8px;
    }
    
    tbody tr:nth-child(even) {
        background-color: transparent;
    }
    
    tbody tr:hover {
        background-color: transparent;
    }
    
    td:first-child {
        font-weight: 600;
        color: #000;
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
            printBackground: false,
            displayHeaderFooter: true,
            // Header/Footer Templates (HTML)
            headerTemplate: '<div></div>',
            footerTemplate: `
                <div style="font-size: 9pt; font-family: sans-serif; color: #7f8c8d; margin: 0 auto; width: 100%; text-align: center;">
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
