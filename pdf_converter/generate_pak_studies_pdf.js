const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const md = require('markdown-it')({
  html: true,
  linkify: true,
  typographer: true
});

(async () => {
    try {
        console.log("--- STARTING PAKISTAN STUDIES DOSSIER PDF CONVERSION ---");

        const inputFilename = 'Pakistan_Studies_Interview_Briefs.md';
        const outputFilename = 'Pakistan_Studies_Interview_Briefs.pdf';
        const dir = 'c:\\Users\\SA\\Documents\\PMS- Interview';
        const inputPath = path.join(dir, inputFilename);
        const outputPath = path.join(dir, outputFilename);

        console.log(`Input File: ${inputPath}`);

        if (!fs.existsSync(inputPath)) {
            console.error(`Error: File not found at ${inputPath}`);
            process.exit(1);
        }

        const markdownContent = fs.readFileSync(inputPath, 'utf-8');
        console.log("Rendering HTML...");
        const htmlContent = md.render(markdownContent);

        const finalHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body {
                        font-family: 'Georgia', 'Cambria', 'Times New Roman', serif;
                        font-size: 12pt;
                        line-height: 1.25;
                        color: #000;
                        max-width: 800px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    h1, h2, h3, h4, h5, h6 {
                        font-family: 'Segoe UI', 'Tahoma', 'Geneva', 'Verdana', sans-serif;
                        color: #000;
                        margin-top: 1.5em;
                    }
                    h1 { border-bottom: 2px solid #000; padding-bottom: 10px; font-weight: 700; }
                    h2 { border-bottom: 1px solid #000; padding-bottom: 10px; margin-top: 40px; font-weight: 600; }
                    h3 { color: #000; margin-top: 30px; font-weight: 600; }
                    table { border-collapse: collapse; width: 100%; margin: 25px 0; font-family: 'Segoe UI', sans-serif; font-size: 11pt; }
                    th, td { border: 1px solid #000; padding: 10px; text-align: left; }
                    th { background-color: transparent; color: #000; font-weight: 600; }
                    tr:nth-child(even) { background-color: transparent; }
                    blockquote {
                        border-left: 4px solid #000;
                        margin: 20px 0;
                        padding: 10px 20px;
                        color: #000;
                        background-color: transparent;
                        font-style: italic;
                    }
                    code {
                        background-color: transparent;
                        padding: 2px 4px;
                        border-radius: 4px;
                        font-family: 'Consolas', 'Monaco', monospace;
                        font-size: 11pt;
                    }
                </style>
            </head>
            <body>
                ${htmlContent}
            </body>
            </html>
        `;

        console.log("Launching Puppeteer (Chrome)...");
        const browser = await puppeteer.launch({ headless: "new" });
        const page = await browser.newPage();

        console.log("Setting content...");
        await page.setContent(finalHtml, { waitUntil: 'networkidle0' });

        console.log("Printing to PDF (A4)...");
        await page.pdf({
            path: outputPath,
            format: 'A4',
            printBackground: false,
            margin: {
                top: '0.5in',
                bottom: '0.5in',
                left: '0.5in',
                right: '0.5in'
            }
        });

        await browser.close();
        console.log("--- SUCCESS ---");
        console.log(`PDF saved to: ${outputPath}`);

    } catch (e) {
        console.error("CRITICAL ERROR during PDF generation:", e);
        process.exit(1);
    }
})();
