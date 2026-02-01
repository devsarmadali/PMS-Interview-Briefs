const fs = require('fs');
const path = require('path');
const md = require('markdown-it')({
    html: true,
    linkify: true,
    typographer: true
});
const puppeteer = require('puppeteer');

// Paths
const inputFile = path.join(__dirname, '../Personality_Interview_Briefs.md');
const outputFile = path.join(__dirname, '../Personality_Interview_Briefs.pdf');

// Professional CSS Styling
const css = `
<style>
    @import url('https://fonts.googleapis.com/css2?family=Merriweather:wght@300;400;700;900&family=Open+Sans:wght@400;600;700&display=swap');

    body {
        font-family: 'Open Sans', sans-serif;
        font-size: 11pt;
        line-height: 1.5;
        color: #000000;
        margin: 0;
        padding: 0;
        background-color: #ffffff;
    }

    /* Headings */
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Merriweather', serif;
        color: #000000;
        margin-top: 1em;
        margin-bottom: 0.4em;
        page-break-after: avoid;
    }

    h1 {
        font-size: 18pt;
        border-bottom: 2px solid #000000;
        padding-bottom: 0.2em;
        margin-top: 1em;
    }
    h1:first-of-type {
        margin-top: 0;
    }

    h2 {
        font-size: 14pt;
        border-bottom: 1px solid #000000;
        padding-bottom: 3px;
        margin-top: 1.2em;
    }

    h3 {
        font-size: 11pt;
        font-weight: 700;
        text-transform: uppercase;
        color: #000000;
        margin-top: 1em;
        letter-spacing: 0.5px;
    }

    /* Body Text */
    p {
        margin-bottom: 0.6em;
        text-align: justify;
    }

    /* Lists */
    ul, ol {
        margin-top: 0.3em;
        margin-bottom: 0.6em;
        padding-left: 1.2em;
    }
    li {
        margin-bottom: 0.2em;
    }

    /* Blockquotes - Clean White Style */
    blockquote {
        font-family: 'Merriweather', serif;
        font-style: italic;
        color: #000000;
        background: #ffffff; /* White background */
        border-left: 3px solid #000000; /* Simple black border */
        margin: 0.8em 0;
        padding: 0.5em 1em;
    }
    
    blockquote p {
        margin: 0;
    }

    strong {
        color: #000000;
        font-weight: 700;
    }

    /* Links */
    a {
        color: #000000;
        text-decoration: underline;
    }
    
    /* Horizontal Rule */
    hr {
        border: 0;
        height: 1px;
        background: #000000;
        margin: 1.5em 0;
    }

    /* Table Styling - Clean White */
    table {
        width: 100%;
        border-collapse: collapse;
        margin: 0.8em 0;
        font-size: 10pt; /* Slightly larger for readability */
        page-break-inside: auto;
        border: 2px solid #000000;
    }
    
    thead {
        display: table-header-group;
    }
    
    tr {
        page-break-inside: avoid;
        page-break-after: auto;
    }
    
    th, td {
        border: 1px solid #000000;
        padding: 8px 10px;
        text-align: left;
        vertical-align: top;
        color: #000000;
        background-color: #ffffff; /* Ensure white background */
    }
    
    th {
        font-family: 'Merriweather', serif;
        font-weight: 900;
        font-size: 10pt;
        text-transform: uppercase;
        border-bottom: 2px solid #000000;
    }
    
    /* Remove Zebra Striping */
    tbody tr:nth-child(even) {
        background-color: #ffffff;
    }
    
    tbody tr:hover {
        background-color: #ffffff;
    }

    td:first-child {
        font-weight: 700;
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
                    Personality Interview Briefs 2026 | PMS Interview Preparation | Page <span class="pageNumber"></span> of <span class="totalPages"></span>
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
