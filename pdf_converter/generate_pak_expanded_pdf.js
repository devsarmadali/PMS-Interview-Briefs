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
        console.log("--- STARTING PAKISTAN STUDIES EXPANDED PDF CONVERSION ---");

        const inputFilename = 'Pakistan_Studies_Expanded.md';
        const outputFilename = 'Pakistan_Studies_Expanded.pdf';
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
                    @page { size: A4; margin: 0.5in; }
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        line-height: 1.5;
                        color: #333;
                        font-size: 11pt;
                    }
                    h1 { color: #1a5276; border-bottom: 2px solid #1a5276; padding-bottom: 10px; font-size: 20pt; }
                    h2 { color: #2c3e50; border-bottom: 1px solid #ddd; padding-bottom: 8px; margin-top: 25px; font-size: 16pt; }
                    h3 { color: #34495e; margin-top: 20px; font-size: 13pt; }
                    h4 { color: #555; font-size: 11pt; margin-top: 15px; }
                    table { border-collapse: collapse; width: 100%; margin: 15px 0; font-size: 10pt; }
                    th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
                    th { background-color: #2c3e50; color: white; }
                    tr:nth-child(even) { background-color: #f9f9f9; }
                    blockquote {
                        border-left: 4px solid #3498db;
                        margin: 10px 0;
                        padding: 8px 15px;
                        color: #555;
                        background-color: #f0f7fc;
                    }
                    code {
                        background-color: #f4f4f4;
                        padding: 2px 4px;
                        border-radius: 3px;
                        font-family: Consolas, monospace;
                        font-size: 10pt;
                    }
                    em { color: #2980b9; }
                    strong { color: #c0392b; }
                    hr { border: none; border-top: 1px solid #ddd; margin: 20px 0; }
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

        console.log("Printing to PDF (A4, narrow margins)...");
        await page.pdf({
            path: outputPath,
            format: 'A4',
            printBackground: true,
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
