const fs = require('fs');
const path = require('path');
const md = require('markdown-it')({
    html: true,
    linkify: true,
    typographer: true
});
const puppeteer = require('puppeteer');

// Paths
const inputFile = path.join(__dirname, '../markdown/Tier 7 - Final Conceptual Synthesis.md');
const outputFile = path.join(__dirname, '../pdfs/Tier_7_Final_Conceptual_Synthesis.pdf');

// CSS Styling (Reusing the professional style)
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
        color: #000;
        margin-top: 0.6em;
        margin-bottom: 0.3em;
        font-weight: 600;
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
    
    /* Code Blocks */
    code {
        background: #ecf0f1;
        padding: 1px 3px;
        border-radius: 3px;
        font-family: 'Courier New', monospace;
    }
    
    a { color: #000; text-decoration: none; }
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
            printBackground: false,
            displayHeaderFooter: true,
            headerTemplate: '<div></div>',
            footerTemplate: `
                <div style="font-size: 9pt; font-family: sans-serif; color: #7f8c8d; margin: 0 auto; width: 100%; text-align: center;">
                    Tier 7 - Final Conceptual Synthesis | PMS Interview Prep | Page <span class="pageNumber"></span> of <span class="totalPages"></span>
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
