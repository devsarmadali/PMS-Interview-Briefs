const fs = require('fs');
const path = require('path');
const md = require('markdown-it')({
    html: true,
    linkify: true,
    typographer: true
});
const puppeteer = require('puppeteer');

// Paths
const inputFile = path.join(__dirname, '../Tier 7 - Final Conceptual Synthesis.md');
const outputFile = path.join(__dirname, '../Tier_7_Final_Conceptual_Synthesis.pdf');

// CSS Styling (Reusing the professional style)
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
        margin-top: 0;
        page-break-before: always; 
    }
    h1:first-of-type {
        page-break-before: auto;
    }

    h2 {
        font-size: 18pt;
        border-bottom: 1px solid #bdc3c7;
        padding-bottom: 5px;
        margin-top: 2em;
    }
    
    h3 {
        font-size: 14pt;
        color: #34495e;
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
    
    /* Code Blocks */
    code {
        background: #ecf0f1;
        padding: 2px 5px;
        border-radius: 3px;
        font-family: 'Courier New', monospace;
    }
    
    a { color: #2980b9; text-decoration: none; }
</style>
`;

(async () => {
    try {
        console.log('--- STARTING PDF CONVERSION FOR TIER 7 ---');
        console.log(`Input File: ${inputFile}`);
        
        if (!fs.existsSync(inputFile)) {
            throw new Error('Input markdown file not found!');
        }

        const markdown = fs.readFileSync(inputFile, 'utf-8');
        console.log('Rendering HTML...');
        const htmlContent = md.render(markdown);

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

        console.log('Launching Puppeteer...');
        const browser = await puppeteer.launch({ headless: "new" });
        const page = await browser.newPage();
        
        await page.setContent(fullHtml, { waitUntil: 'networkidle0' });

        console.log('Printing to PDF...');
        await page.pdf({
            path: outputFile,
            format: 'A4',
            printBackground: true,
            displayHeaderFooter: true,
            headerTemplate: '<div></div>',
            footerTemplate: `
                <div style="font-size: 8px; font-family: sans-serif; color: #7f8c8d; margin: 0 auto; width: 100%; text-align: center;">
                    Tier 7 - Final Conceptual Synthesis | PMS Interview Prep | Page <span class="pageNumber"></span> of <span class="totalPages"></span>
                </div>
            `,
            margin: { top: '2.5cm', bottom: '2.5cm', left: '2cm', right: '2cm' }
        });

        await browser.close();
        console.log('--- SUCCESS ---');
        console.log(`PDF saved to: ${outputFile}`);

    } catch (e) {
        console.error('CRITICAL ERROR:', e);
        process.exit(1);
    }
})();
