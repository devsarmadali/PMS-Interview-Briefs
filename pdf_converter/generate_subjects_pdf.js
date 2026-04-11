const fs = require("fs");
const path = require("path");
const md = require("markdown-it")({
  html: true,
  linkify: true,
  typographer: true,
});
const puppeteer = require("puppeteer");

// Paths
const inputFile = path.join(__dirname, "../markdown/Subject_Conceptual_Briefs.md");
const outputFile = path.join(__dirname, "../pdfs/Subject_Conceptual_Briefs.pdf");

// Professional CSS Styling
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

    /* Headings */
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Merriweather', serif;
        color: #000;
        margin-top: 0.6em;
        margin-bottom: 0.2em;
        page-break-after: avoid;
    }

    h1 {
        font-size: 18pt;
        border-bottom: 2px solid #000;
        padding-bottom: 0.2em;
        margin-top: 0.8em;
    }
    h1:first-of-type {
        margin-top: 0;
    }

    h2 {
        font-size: 15pt;
        border-bottom: 1px solid #000;
        padding-bottom: 2px;
        margin-top: 0.8em;
        color: #000;
    }

    h3 {
        font-size: 11pt;
        font-weight: 700;
        text-transform: uppercase;
        color: #000;
        margin-top: 0.6em;
    }

    h4, h5, h6 {
        font-size: 7pt;
        margin-top: 0.4em;
    }

    /* Body Text */
    p {
        margin-bottom: 0.4em;
        text-align: justify;
    }

    /* Lists */
    ul, ol {
        margin-top: 0.2em;
        margin-bottom: 0.4em;
        padding-left: 1.2em;
    }
    li {
        margin-bottom: 0.1em;
    }

    /* Blockquotes/Interview Answers */
    blockquote {
        font-family: 'Open Sans', sans-serif;
        font-style: italic;
        color: #000;
        background: #e8f4f8;
        border-left: 3px solid #000;
        margin: 0.3em 0;
        padding: 0.4em 0.8em;
        font-size: 11pt;
    }

    blockquote p {
        margin: 0;
    }

    strong {
        color: #000;
        font-weight: 700;
    }

    em {
        color: #000;
    }

    /* Code Blocks */
    code {
        background: #ecf0f1;
        padding: 1px 3px;
        border-radius: 2px;
        font-family: 'Courier New', monospace;
        font-size: 11pt;
    }

    /* Links */
    a {
        color: #000;
        text-decoration: none;
    }
    
    /* Horizontal Rule */
    hr {
        border: 0;
        height: 1px;
        background: #bdc3c7;
        margin: 0.8em 0;
    }

    /* Table Styling */
    table {
        width: 100%;
        border-collapse: collapse;
        margin: 0.4em 0;
        font-size: 11pt;
        page-break-inside: auto;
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
        padding: 5px 8px;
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
        letter-spacing: 0.5px;
    }
    
    tbody tr:nth-child(even) {
        background-color: transparent;
    }
    
    td:first-child {
        font-weight: 600;
        color: #000;
    }

    /* Cross-Links */
    p:last-child {
        font-size: 11pt;
        color: #000;
    }
</style>
`;

(async () => {
  try {
    console.log("--- STARTING PDF CONVERSION ---");
    console.log(`Input File: ${inputFile}`);

    if (!fs.existsSync(inputFile)) {
      throw new Error("Input markdown file not found!");
    }

    const markdown = fs.readFileSync(inputFile, "utf-8");

    console.log("Rendering HTML...");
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

    console.log("Launching Puppeteer (Chrome)...");
    const browser = await puppeteer.launch({
      headless: "new",
    });
    const page = await browser.newPage();

    console.log("Setting content...");
    await page.setContent(fullHtml, { waitUntil: "networkidle0" });

    console.log("Printing to PDF (A4)...");
    await page.pdf({
      path: outputFile,
      format: "A4",
      printBackground: false,
      displayHeaderFooter: true,
      headerTemplate: "<div></div>",
      footerTemplate: `
                <div style="font-size: 7px; font-family: sans-serif; color: #7f8c8d; margin: 0 auto; width: 100%; text-align: center;">
                    PMS/CSS Subject Conceptual Briefs 2026 | Page <span class="pageNumber"></span> of <span class="totalPages"></span>
                </div>
            `,
      margin: {
                top: '0.5in',
                bottom: '0.5in',
                left: '0.5in',
                right: '0.5in'
            },
    });

    await browser.close();
    console.log("--- SUCCESS ---");
    console.log(`PDF saved to: ${outputFile}`);
  } catch (e) {
    console.error("CRITICAL ERROR:", e);
    process.exit(1);
  }
})();
