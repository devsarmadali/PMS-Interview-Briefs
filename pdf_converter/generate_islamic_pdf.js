const fs = require("fs");
const path = require("path");
const md = require("markdown-it")({
  html: true,
  linkify: true,
  typographer: true,
});
const puppeteer = require("puppeteer");

// Paths
const inputFile = path.join(__dirname, "../markdown/Islamic_Studies_Interview_Briefs.md");
const outputFile = path.join(__dirname, "../pdfs/Islamic_Studies_Interview_Briefs.pdf");

// Professional CSS Styling (Same as approved Subject Briefs style)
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

    /* Page Break Handling */
    .page-break, div[style*="page-break-after"] {
        page-break-after: always !important;
        break-after: page !important;
        display: block;
        height: 0;
        visibility: hidden;
    }

    /* Headings */
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Merriweather', serif;
        color: #000;
        margin-top: 0.8em;
        margin-bottom: 0.3em;
        page-break-after: avoid;
    }

    h1 {
        font-size: 18pt;
        border-bottom: 2px solid #000;
        padding-bottom: 0.3em;
        margin-top: 1em;
    }
    h1:first-of-type {
        margin-top: 0;
    }

    h2 {
        font-size: 15pt;
        border-bottom: 1px solid #000;
        padding-bottom: 4px;
        margin-top: 1em;
        color: #000;
    }

    h3 {
        font-size: 11pt;
        font-weight: 700;
        text-transform: uppercase;
        color: #000;
        margin-top: 0.8em;
    }

    h4 {
        font-size: 12pt;
        font-weight: 700;
        margin-top: 1em;
        margin-bottom: 0.5em;
        color: #000;
    }

    h5, h6 {
        font-size: 9pt;
        margin-top: 0.5em;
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
        padding-left: 1.4em;
    }
    li {
        margin-bottom: 0.2em;
    }

    /* Blockquotes/Interview Answers */
    blockquote {
        font-family: 'Open Sans', sans-serif;
        font-style: italic;
        color: #000;
        background: transparent; /* No fill */
        border-left: 4px solid #000;
        margin: 0.5em 0;
        padding: 0.5em 1em;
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
        background: transparent;
        padding: 1px 3px;
        border-radius: 0;
        font-family: 'Courier New', monospace;
        font-size: 11pt;
        border: 1px solid #000;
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
        margin: 1em 0;
    }

    /* Table Styling */
    table {
        width: 100%;
        border-collapse: collapse;
        margin: 0.6em 0;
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
        padding: 8px 10px;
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
    
    /* Removed alternating background for "no fill" look */
    /* tbody tr:nth-child(even) { background-color: transparent; } */
    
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
    console.log("--- STARTING ISLAMIC DOSSIER PDF CONVERSION ---");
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
                    Islamic Studies Interview Dossier 2026 (Verified) | Page <span class="pageNumber"></span> of <span class="totalPages"></span>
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
