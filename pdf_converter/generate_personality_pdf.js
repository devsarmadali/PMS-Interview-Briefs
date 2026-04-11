const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const md = require('markdown-it')({
  html: true,
  linkify: true,
  typographer: true
});

// Input and Output Paths
const inputPath = path.join('c:\\Users\\SA\\Documents\\PMS- Interview', 'markdown', 'Personality_Interview_Briefs.md');
const outputPath = path.join('c:\\Users\\SA\\Documents\\PMS- Interview', 'pdfs', 'Personality_Interview_Briefs.pdf');

(async () => {
    console.log('--- STARTING PERSONALITY DOSSIER PDF CONVERSION ---');
    console.log(`Input File: ${inputPath}`);

    if (!fs.existsSync(inputPath)) {
        console.error(`Error: File not found at ${inputPath}`);
        process.exit(1);
    }

    try {
        console.log('Rendering HTML...');
        const markdownContent = fs.readFileSync(inputPath, 'utf8');
        const htmlBody = md.render(markdownContent);
        
        // CSS Styles refined for Personality Profiles
        const cssStyles = `
            <style>
                body {
                    font-family: 'Georgia', serif;
                    line-height: 1.25;
                    color: #000;
                    background-color: transparent;
                    max-width: 800px;
                    margin: 0 auto;
                    padding: 20px;
                    font-size: 12pt;
                }
                h1 { 
                    text-align: center; 
                    color: #000; 
                    border-bottom: 3px solid #000; 
                    padding-bottom: 10px;
                    margin-top: 0;
                    font-size: 18pt;
                }
                h2 { 
                    color: #000; 
                    border-left: 5px solid #000; 
                    padding-left: 15px; 
                    margin-top: 40px; 
                    background-color: transparent;
                    padding-top: 10px;
                    padding-bottom: 10px;
                    font-size: 15pt;
                }
                h3 { 
                    color: #000; 
                    border-bottom: 1px solid #000; 
                    padding-bottom: 5px;
                    margin-top: 30px;
                    font-size: 11pt;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 20px 0;
                    font-size: 11pt;
                    table-layout: auto;
                }
                th, td {
                    border: 1px solid #000;
                    padding: 12px;
                    text-align: left;
                    vertical-align: top;
                }
                th {
                    background-color: transparent;
                    color: #000;
                }
                td:first-child, th:first-child {
                    white-space: nowrap;
                    width: 1%;
                    font-weight: bold;
                }
                tr:nth-child(even) { background-color: transparent; }
                blockquote {
                    background: #f9f9f9;
                    border-left: 10px solid #000;
                    margin: 1.5em 10px;
                    padding: 0.5em 10px;
                    font-style: italic;
                    color: #000;
                }
                code {
                    background-color: transparent;
                    padding: 2px 5px;
                    border-radius: 3px;
                }
            </style>
        `;

        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Personality Interview Briefs</title>
                ${cssStyles}
            </head>
            <body>
                ${htmlBody}
            </body>
            </html>
        `;

        console.log('Launching Puppeteer (Chrome)...');
        const browser = await puppeteer.launch({ 
            headless: "new",
            args: ['--no-sandbox'] 
        });
        const page = await browser.newPage();

        console.log('Setting content...');
        await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

        console.log('Printing to PDF (A4)...');
        await page.pdf({
            path: outputPath,
            format: 'A4',
            printBackground: false,
            displayHeaderFooter: true,
            headerTemplate: '<div style="font-size:10px; margin-left:40px; color:grey; margin-top:10px;">CSS/PMS Personality Dossier</div>',
            footerTemplate: '<div style="font-size:10px; text-align:center; width:100%; margin-bottom:10px;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
            margin: {
                top: '0.5in',
                bottom: '0.5in',
                left: '0.5in',
                right: '0.5in'
            }
        });

        await browser.close();
        console.log('--- SUCCESS ---');
        console.log(`PDF saved to: ${outputPath}`);

    } catch (error) {
        console.error('--- ERROR ---', error);
        process.exit(1);
    }
})();
