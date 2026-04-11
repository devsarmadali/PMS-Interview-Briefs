const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname);
const files = fs.readdirSync(dir).filter(f => f.startsWith('generate_') && f.endsWith('.js'));

files.forEach(file => {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // 1. Update line-height in CSS to 1.25
    content = content.replace(/line-height:\s*[\d.]+/g, 'line-height: 1.25');

    // 2. Set all non-heading font sizes (body, table, p, li, blockquote, code, etc) to 12px.
    // Instead of parsing entire CSS, let's find font-size declarations. 
    // We will find all font-size declarations, and if it's NOT inside an h1-h6 block, we set it to 12px.
    
    // A simpler regex approach: 
    // Just find all font-size declarations in the <style> block and process them.
    const styleRegex = /<style>([\s\S]*?)<\/style>/g;
    content = content.replace(styleRegex, (match, styleContent) => {
        
        let newStyle = styleContent;
        
        // Remove existing line-heights and add line-height: 1.25 to *
        // Actually the previous regex `line-height: ...` already did this globally.
        
        // Let's modify font-sizes.
        // We will split the style block by "{" and "}" to analyze selectors.
        // But regex is easier: match selector { ... }
        const ruleRegex = /([^{}]+)\{([^{}]+)\}/g;
        newStyle = newStyle.replace(ruleRegex, (ruleMatch, selector, rules) => {
             // clean selector
             const sel = selector.trim();
             
             // If it's a heading selector, reduce font size by 2
             if (sel.match(/\bh[1-6]\b/i)) {
                 rules = rules.replace(/font-size:\s*([\d.]+)(px|pt)/g, (fStyle, val, unit) => {
                     let num = parseFloat(val);
                     return `font-size: ${num - 2}${unit}`;
                 });
             } else {
                 // For all other text elements (body, p, li, table, th, td, blockquote, etc.)
                 // Set to 12px if they have a font-size declared.
                 rules = rules.replace(/font-size:\s*([\d.]+)(px|pt|em)/g, 'font-size: 12px');
             }

             // Enforce line-height 1.25 on everything that has a line height
             rules = rules.replace(/line-height:\s*[\d.]+/g, 'line-height: 1.25');
             
             return `${selector}{${rules}}`;
        });
        
        return `<style>${newStyle}</style>`;
    });

    // 3. Update margins in page.pdf
    // Look for margin: { top: ..., bottom: ..., left: ..., right: ... }
    const marginRegex = /margin:\s*\{\s*top:\s*['"]?[^'"}]+['"]?\s*,\s*bottom:\s*['"]?[^'"}]+['"]?\s*,\s*left:\s*['"]?[^'"}]+['"]?\s*,\s*right:\s*['"]?[^'"}]+['"]?\s*\}/g;
    
    // Some scripts might have margin on separate lines
    const multiLineMarginRegex = /margin:\s*\{[\s\S]*?\}/g;
    
    const replacementMargin = `margin: {
                top: '0.5in',
                bottom: '0.5in',
                left: '0.5in',
                right: '0.5in'
            }`;

    if (content.match(multiLineMarginRegex)) {
         content = content.replace(multiLineMarginRegex, replacementMargin);
    } else {
         console.log(`Could not find margin object in ${file}`);
    }

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated styles and margins in ${file}`);
    } else {
        console.log(`No changes needed for ${file}`);
    }
});
console.log('Done updating all PDF scripts.');
