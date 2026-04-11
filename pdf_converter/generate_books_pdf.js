const fs = require('fs');
const path = require('path');
const md = require('markdown-it')({
    html: true,
    linkify: true,
    typographer: true
});
const puppeteer = require('puppeteer');

// Paths
const inputFile = path.join(__dirname, '../markdown/PMS_CSS_Book_Research_Briefs.md');
const outputFile = path.join(__dirname, '../pdfs/PMS_CSS_Book_Research_Briefs.pdf');

// Professional CSS Styling — Pure white, min 11pt, fully opaque, high readability
const css = `
<style>
    @import url('https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700;900&family=Source+Sans+3:wght@400;600;700&display=swap');

    * {
        background-color: transparent !important;
        -webkit-print-color-adjust: exact;
    }

    body {
        font-family: 'Source Sans 3', 'Open Sans', sans-serif;
        font-size: 12pt;
        line-height: 1.25;
        color: #000;
        margin: 0;
        padding: 0;
        background-color: transparent !important;
    }

    /* ── Headings ── */
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Merriweather', serif;
        color: #000;
        margin-top: 1.4em;
        margin-bottom: 0.6em;
        page-break-after: avoid;
        line-height: 1.25;
    }

    h1 {
        font-size: 18pt;
        font-weight: 900;
        border-bottom: 2.5pt solid #000;
        padding-bottom: 0.3em;
        page-break-before: always;
        letter-spacing: -0.3px;
    }
    h1:first-of-type {
        page-break-before: avoid;
        margin-top: 0;
    }

    h2 {
        font-size: 15pt;
        font-weight: 700;
        border-bottom: 1pt solid #000;
        padding-bottom: 0.2em;
        margin-top: 1.8em;
    }

    h3 {
        font-size: 11pt;
        font-weight: 700;
        color: #000;
        margin-top: 1.4em;
    }

    h4 {
        font-size: 12pt;
        font-weight: 700;
        color: #000;
    }

    /* ── Body Text ── */
    p {
        margin-bottom: 0.9em;
        text-align: justify;
        color: #000;
        font-size: 11pt;
        orphans: 3;
        widows: 3;
    }

    /* ── Lists ── */
    ul, ol {
        margin-top: 0.3em;
        margin-bottom: 1em;
        padding-left: 1.6em;
        color: #000;
        font-size: 11pt;
    }
    li {
        margin-bottom: 0.4em;
        line-height: 1.25;
    }
    li > ul, li > ol {
        margin-top: 0.3em;
        margin-bottom: 0.3em;
    }

    /* ── Blockquotes ── */
    blockquote {
        font-family: 'Merriweather', serif;
        font-style: italic;
        color: #000;
        background: #ffffff !important;
        border-left: 3pt solid #000;
        margin: 1.2em 0;
        padding: 0.6em 1.2em;
        font-size: 11pt;
        line-height: 1.25;
    }

    blockquote p {
        margin: 0.3em 0;
        color: #000;
    }

    /* ── Inline ── */
    strong {
        color: #000;
        font-weight: 700;
    }

    em {
        color: #000;
    }

    code {
        background: #ffffff !important;
        border: 1px solid #000;
        padding: 1px 5px;
        border-radius: 2px;
        font-family: 'Courier New', monospace;
        font-size: 11pt;
        color: #000;
    }

    a {
        color: #000;
        text-decoration: underline;
    }

    /* ── Horizontal Rule ── */
    hr {
        border: 0;
        height: 1px;
        background: #000;
        margin: 2em 0;
    }

    /* ── Tables ── */
    table {
        width: 100%;
        border-collapse: collapse;
        margin: 1.2em 0;
        font-size: 11pt;
        page-break-inside: auto;
        color: #000;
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
        padding: 8px 12px;
        text-align: left;
        vertical-align: top;
        background: #ffffff !important;
        color: #000;
        font-size: 11pt;
        line-height: 1.25;
    }
    
    th {
        font-family: 'Merriweather', serif;
        font-weight: 900;
        font-size: 11pt;
        text-transform: uppercase;
        border-bottom: 2px solid #000;
        color: #000;
        background: #ffffff !important;
    }
    
    tbody tr:nth-child(even) {
        background-color: transparent !important;
    }
    
    tbody tr:hover {
        background-color: transparent !important;
    }
    
    td:first-child {
        font-weight: 700;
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

        let markdown = fs.readFileSync(inputFile, 'utf-8');
        // Strip BOM if present
        if (markdown.charCodeAt(0) === 0xFEFF) {
            markdown = markdown.substring(1);
        }
        
        const fileSizeKB = (markdown.length / 1024).toFixed(1);
        console.log(`File size: ${fileSizeKB} KB`);
        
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
            headerTemplate: '<div></div>',
            footerTemplate: `
                <div style="font-size: 9pt; font-family: sans-serif; color: #7f8c8d; margin: 0 auto; width: 100%; text-align: center;">
                    PMS/CSS Book Research Briefs 2026 | Page <span class="pageNumber"></span> of <span class="totalPages"></span>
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
