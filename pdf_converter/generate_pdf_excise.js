const fs = require('fs');
const path = require('path');
const md = require('markdown-it')({
    html: true,
    linkify: true,
    typographer: true
});
const puppeteer = require('puppeteer');

// Paths
const inputFile = path.join(__dirname, '../markdown/Exhaustive Master Research Report_ Excise, Taxation, and Narcotics Control Department, Punjab.md');
const outputFile = path.join(__dirname, '../pdfs/Excise_Dept_Master_Report_Final.pdf');

// Professional CSS Styling (Same as Dossier)
const css = `
<style>
    @import url('https://fonts.googleapis.com/css2?family=Merriweather:wght@300;400;700;900&family=Open+Sans:wght@400;600;700&display=swap');

    body {
        font-family: 'Open Sans', sans-serif;
        font-size: 12pt;
        line-height: 1.25;
        color: #000;
        margin: 0;
        padding: 0;
        background-color: transparent;
    }

    h1, h2, h3, h4, h5, h6 {
        font-family: 'Merriweather', serif;
        color: #000;
        margin-top: 1.5em;
        margin-bottom: 0.5em;
        page-break-after: avoid;
    }

    h1 {
        font-size: 18pt;
        border-bottom: 3px solid #000;
        padding-bottom: 0.3em;
        text-align: center;
    }

    h2 {
        font-size: 15pt;
        border-bottom: 1px solid #000;
        padding-bottom: 5px;
        margin-top: 2em;
        page-break-before: auto; /* Excise report is shorter, maybe don't force break on every H2? Or yes for clarity? Let's keep auto to assist flow, or always if strict sections. Let's use auto for flow. */
    }

    h3 {
        font-size: 11pt;
        font-weight: 700;
        text-transform: uppercase;
        color: #000;
        margin-top: 1.5em;
    }

    p { margin-bottom: 1em; text-align: justify; }
    ul, ol { margin-bottom: 1em; padding-left: 1.5em; }
    li { margin-bottom: 0.4em; }

    /* Tables */
    table {
        border-collapse: collapse;
        width: 100%;
        margin: 1em 0;
    }
    th, td {
        border: 1px solid #000;
        padding: 8px;
        text-align: left;
    }
    th {
        background-color: transparent;
        color: #000;
    }

    blockquote {
        font-family: 'Merriweather', serif;
        font-style: italic;
        color: #000;
        background: #f4f6f7;
        border-left: 5px solid #000;
        margin: 1.5em 0;
        padding: 1em 1.5em;
    }

    a { color: #000; text-decoration: none; }
    hr { border: 0; height: 1px; background: #bdc3c7; margin: 3em 0; }
</style>
`;

(async () => {
    try {
        console.log('--- STARTING PDF CONVERSION (EXCISE REPORT) ---');
        
        if (!fs.existsSync(inputFile)) throw new Error('Input file not found!');
        const markdown = fs.readFileSync(inputFile, 'utf-8');
        const htmlContent = md.render(markdown);

        const fullHtml = `
            <!DOCTYPE html>
            <html>
            <head><meta charset="UTF-8">${css}</head>
            <body>${htmlContent}</body>
            </html>
        `;

        const browser = await puppeteer.launch({ headless: "new" });
        const page = await browser.newPage();
        await page.setContent(fullHtml, { waitUntil: 'networkidle0' });

        await page.pdf({
            path: outputFile,
            format: 'A4',
            printBackground: false,
            displayHeaderFooter: true,
            headerTemplate: '<div></div>',
            footerTemplate: `
                <div style="font-size: 9pt; font-family: sans-serif; color: #7f8c8d; margin: 0 auto; width: 100%; text-align: center;">
                    Excise Department Master Report (Statutory Edition) | Page <span class="pageNumber"></span> of <span class="totalPages"></span>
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
        console.log(`PDF saved to: ${outputFile}`);

    } catch (e) {
        console.error('ERROR:', e);
        process.exit(1);
    }
})();
