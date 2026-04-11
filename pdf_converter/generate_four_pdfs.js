const fs = require('fs');
const path = require('path');
const md = require('markdown-it')({
    html: true,
    linkify: true,
    typographer: true
});
const puppeteer = require('puppeteer');

const filesToConvert = [
    { in: 'GD....md', out: 'GD_Conditioning_Guide.pdf' },
    { in: 'Speech.md', out: 'Speech_Conditioning_Guide.pdf' },
    { in: 'SRT.....md', out: 'SRT_Conditioning_Guide.pdf' },
    { in: 'psychological_interview_memorization_canvas.md', out: 'Psychological_Interview_Memorization_Canvas.pdf' },
    { in: 'Interview_Questions_Formatted.md', out: 'Interview_Questions_Formatted.pdf' }
];

const inputDir = path.join(__dirname, '../markdown/');
const outputDir = path.join(__dirname, '../pdfs/');

const css = `
<style>
    @import url('https://fonts.googleapis.com/css2?family=Merriweather:wght@300;400;700;900&family=Open+Sans:wght@400;600;700&display=swap');

    body {
        font-family: 'Open Sans', sans-serif;
        font-size: 12pt;
        line-height: 1.25;
        color: #000;
        margin: 0;
        padding: 20px;
        background-color: transparent;
    }

    h1, h2, h3, h4, h5, h6 {
        font-family: 'Merriweather', serif;
        color: #000;
        margin-top: 1.2em;
        margin-bottom: 0.6em;
        page-break-after: avoid;
    }

    h1 {
        font-size: 18pt;
        border-bottom: 3px solid #000;
        padding-bottom: 8px;
        margin-top: 1em;
        margin-bottom: 1em;
    }

    h2 {
        font-size: 15pt;
        border-bottom: 1px solid #000;
        padding-bottom: 6px;
        margin-top: 1.2em;
        margin-bottom: 0.8em;
    }

    h3 {
        font-size: 11pt;
        font-weight: 700;
        text-transform: uppercase;
        color: #000;
        margin-top: 1em;
        margin-bottom: 0.5em;
    }

    p {
        margin: 0.3em 0;
        text-align: justify;
    }

    ul, ol {
        margin-bottom: 1em;
        margin-top: 0.5em;
        padding-left: 25px;
    }
    li {
        margin-bottom: 0.4em;
        line-height: 1.4;
    }

    blockquote {
        font-family: 'Merriweather', serif;
        font-style: italic;
        color: #000;
        background: #f4f6f7;
        border-left: 5px solid #000;
        margin: 1.2em 0;
        padding: 0.8em 1.2em;
        font-size: 11pt;
        font-weight: 500;
    }

    blockquote p {
        margin: 0;
    }

    strong {
        color: #000;
        font-weight: 700;
    }

    table {
        width: 100%;
        border-collapse: collapse;
        margin: 1.2em 0;
        font-size: 11pt;
        page-break-inside: auto;
    }
    
    thead { display: table-header-group; }
    tr { page-break-inside: avoid; page-break-after: auto; }
    
    th, td {
        border: 1px solid #000;
        padding: 8px 12px;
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
    }
    
    tbody tr:nth-child(even) { background-color: transparent; }
    
    hr {
        border: 0;
        height: 1px;
        background: #000;
        margin: 0.6em 0;
    }
</style>
`;

(async () => {
    try {
        console.log('--- STARTING BULK PDF CONVERSION ---');
        const browser = await puppeteer.launch({ headless: "new" });

        for (const fileObj of filesToConvert) {
            const inputFile = path.join(inputDir, fileObj.in);
            const outputFile = path.join(outputDir, fileObj.out);

            if (!fs.existsSync(inputFile)) {
                console.log(`[SKIPPED] Input file not found: ${inputFile}`);
                continue;
            }

            console.log(`Processing: ${fileObj.in}...`);
            const markdown = fs.readFileSync(inputFile, 'utf-8');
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

            const page = await browser.newPage();
            await page.setContent(fullHtml, { waitUntil: 'networkidle0' });

            await page.pdf({
                path: outputFile,
                format: 'A4',
                printBackground: false,
                displayHeaderFooter: true,
                headerTemplate: '<div></div>',
                footerTemplate: `
                    <div style="font-size: 9pt; font-family: sans-serif; color: #7f8c8d; margin: 0 auto; width: 100%; text-align: center; padding-bottom: 5px;">
                        PMS Psychological Assessment Framework | Page <span class="pageNumber"></span> of <span class="totalPages"></span>
                    </div>
                `,
                margin: {
                    top: '0.6in',
                    bottom: '0.6in',
                    left: '0.6in',
                    right: '0.6in'
                }
            });

            await page.close();
            console.log(`[SUCCESS] Saved as ${fileObj.out}`);
        }

        await browser.close();
        console.log('--- ALL PDFs GENERATED SUCCESSFULLY ---');

    } catch (e) {
        console.error('CRITICAL ERROR:', e);
        process.exit(1);
    }
})();
