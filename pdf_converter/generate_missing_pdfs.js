const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const md = require('markdown-it')({
    html: true,
    linkify: true,
    typographer: true
});

const BASE_DIR = 'c:\\Users\\SA\\Documents\\PMS- Interview';
const inputDir = path.join(BASE_DIR, 'markdown');
const outputDir = path.join(BASE_DIR, 'pdfs');

const filesToConvert = [
    { in: 'interview_research_topic_framework_pakistan_punjab_district.md', out: 'Interview_Research_Topic_Framework.pdf' },
    { in: 'interview_question_kinds_psychological_assessment_conditioning (1).md', out: 'interview_question_kinds_psychological_assessment_conditioning.pdf' },
    { in: 'ai_research_agent_master_prompt_pms_css_interview_dossier.md', out: 'AI_Research_Agent_Master_Prompt.pdf' }
];

const CSS = `
    body {
        font-family: 'Georgia', 'Cambria', 'Times New Roman', serif;
        font-size: 12pt;
        line-height: 1.25;
        color: #000;
        max-width: 800px;
        margin: 0 auto;
        padding: 15px;
        background-color: transparent;
    }
    h1, h2, h3, h4, h5, h6 { font-family: 'Segoe UI', 'Tahoma', 'Geneva', sans-serif; color: #000; page-break-after: avoid; }
    h1 { border-bottom: 3px solid #000; font-size: 18pt; margin-top: 1em; padding-bottom: 6px; font-weight: 700; }
    h2 { border-bottom: 1px solid #000; font-size: 15pt; margin-top: 0.8em; padding-bottom: 5px; font-weight: 600; }
    h3 { font-size: 13pt; margin-top: 0.6em; font-weight: 600; }
    h4 { font-size: 12pt; margin-top: 0.5em; font-weight: 600; }
    p, li { margin: 0.4em 0; line-height: 1.25; }
    table { border-collapse: collapse; width: 100%; margin: 0.8em 0; font-family: 'Segoe UI', sans-serif; font-size: 11pt; page-break-inside: avoid; background-color: transparent; }
    th, td { border: 1px solid #000; padding: 4px 8px; text-align: left; font-size: 11pt; background-color: transparent; }
    th { font-weight: 600; }
    blockquote { border-left: 4px solid #000; margin: 0.6em 0; padding: 6px 12px; font-style: italic; font-size: 11pt; background-color: transparent; }
    code { font-family: 'Consolas', monospace; padding: 1px 3px; font-size: 11pt; background-color: transparent; }
    strong, em { color: #000; }
    hr { border: none; border-top: 1px solid #000; margin: 0.8em 0; }
    .page-break { page-break-after: always; }
    @page {
        margin: 0.6in 0.5in;
        @bottom-right { content: counter(page); }
    }
`;

async function convertFile(fileDef, browser) {
    console.log(`Processing: ${fileDef.in}...`);
    const mdPath = path.join(inputDir, fileDef.in);
    if (!fs.existsSync(mdPath)) {
        console.error(`[ERROR] File not found: ${mdPath}`);
        return;
    }
    const pdfPath = path.join(outputDir, fileDef.out);
    
    const markdownContent = fs.readFileSync(mdPath, 'utf8');
    const htmlContent = md.render(markdownContent);
    const finalHtml = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>${fileDef.out.replace('.pdf', '')}</title>
            <style>${CSS}</style>
        </head>
        <body>${htmlContent}</body>
        </html>
    `;
    
    const page = await browser.newPage();
    await page.setContent(finalHtml, { waitUntil: 'networkidle0' });
    
    await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: false,
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate: `
            <div style="font-size: 9pt; color: #000; width: 100%; text-align: center; padding: 5px 0;">
                <span class="pageNumber"></span> / <span class="totalPages"></span>
            </div>
        `,
        margin: { top: '0.5in', bottom: '0.5in', left: '0.5in', right: '0.5in' }
    });
    
    await page.close();
    console.log(`[SUCCESS] Saved as ${fileDef.out}`);
}

(async () => {
    console.log('--- STARTING MISSING PDF CONVERSION ---');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
    
    const browser = await puppeteer.launch({ headless: 'new' });
    
    for (const fileDef of filesToConvert) {
        await convertFile(fileDef, browser);
    }
    
    await browser.close();
    console.log('--- ALL MISSING PDFs GENERATED SUCCESSFULLY ---');
})();
