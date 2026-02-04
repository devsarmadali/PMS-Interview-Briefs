const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const md = require('markdown-it')({
  html: true,
  linkify: true,
  typographer: true
});

// Input and Output Paths
const inputPath = path.join('c:\\Users\\SA\\Documents\\PMS- Interview', 'Personality_Interview_Briefs.md');
const outputPath = path.join('c:\\Users\\SA\\Documents\\PMS- Interview', 'Personality_Interview_Briefs.pdf');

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
                    line-height: 1.6;
                    color: #333;
                    max-width: 800px;
                    margin: 0 auto;
                    padding: 40px;
                }
                h1 { 
                    text-align: center; 
                    color: #004080; 
                    border-bottom: 3px solid #004080; 
                    padding-bottom: 10px;
                    margin-top: 0;
                    font-size: 28px;
                }
                h2 { 
                    color: #004080; 
                    border-left: 5px solid #005090; 
                    padding-left: 15px; 
                    margin-top: 40px; 
                    background-color: #f4f6f9;
                    padding-top: 10px;
                    padding-bottom: 10px;
                    font-size: 22px;
                }
                h3 { 
                    color: #2c3e50; 
                    border-bottom: 1px solid #ddd; 
                    padding-bottom: 5px;
                    margin-top: 30px;
                    font-size: 18px;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 20px 0;
                    font-size: 0.95em;
                }
                th, td {
                    border: 1px solid #ddd;
                    padding: 12px;
                    text-align: left;
                    vertical-align: top;
                }
                th {
                    background-color: #004080;
                    color: white;
                    width: 25%;
                }
                tr:nth-child(even) { background-color: #f9f9f9; }
                blockquote {
                    background: #f9f9f9;
                    border-left: 10px solid #ccc;
                    margin: 1.5em 10px;
                    padding: 0.5em 10px;
                    font-style: italic;
                    color: #555;
                }
                code {
                    background-color: #f4f4f4;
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
            printBackground: true,
            displayHeaderFooter: true,
            headerTemplate: '<div style="font-size:10px; margin-left:40px; color:grey; margin-top:10px;">CSS/PMS Personality Dossier</div>',
            footerTemplate: '<div style="font-size:10px; text-align:center; width:100%; margin-bottom:10px;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
            margin: {
                top: '25mm',
                bottom: '25mm',
                left: '20mm',
                right: '20mm'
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
