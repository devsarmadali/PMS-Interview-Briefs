const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname);
const files = fs.readdirSync(dir).filter(f => f.startsWith('generate_') && f.endsWith('.js'));

files.forEach(file => {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // We only want to modify contents inside the <style> tags to avoid breaking JS logic
    const styleRegex = /<style>([\s\S]*?)<\/style>/g;
    
    content = content.replace(styleRegex, (match, styleContent) => {
        let newStyle = styleContent;
        
        // Target specific standard elements - dial back down to 12pt base
        newStyle = newStyle.replace(/(body\s*\{[^}]*?font-size:\s*)[\d.]+(?:px|pt)/g, '$112pt');
        newStyle = newStyle.replace(/(blockquote\s*\{[^}]*?font-size:\s*)[\d.]+(?:px|pt)/g, '$111pt');
        newStyle = newStyle.replace(/(table\s*\{[^}]*?font-size:\s*)[\d.]+(?:px|pt)/g, '$111pt');
        newStyle = newStyle.replace(/(th\s*\{[^}]*?font-size:\s*)[\d.]+(?:px|pt)/g, '$111pt');
        newStyle = newStyle.replace(/(td\s*\{[^}]*?font-size:\s*)[\d.]+(?:px|pt)/g, '$111pt');
        newStyle = newStyle.replace(/(code\s*\{[^}]*?font-size:\s*)[\d.]+(?:px|pt)/g, '$111pt');
        
        // Headings scaled down proportionally
        newStyle = newStyle.replace(/(h1\s*\{[^}]*?font-size:\s*)[\d.]+(?:px|pt)/g, '$118pt');
        newStyle = newStyle.replace(/(h2\s*\{[^}]*?font-size:\s*)[\d.]+(?:px|pt)/g, '$115pt');
        newStyle = newStyle.replace(/(h3\s*\{[^}]*?font-size:\s*)[\d.]+(?:px|pt)/g, '$113pt');
        newStyle = newStyle.replace(/(h4\s*\{[^}]*?font-size:\s*)[\d.]+(?:px|pt)/g, '$112pt');
        
        // General catch-all for any 13pt or 14pt sizes we injected
        newStyle = newStyle.replace(/font-size:\s*1[34]pt/g, 'font-size: 11pt');
        
        return `<style>${newStyle}</style>`;
    });

    // Also update footer font sizes if they exist inline
    content = content.replace(/font-size:\s*10pt;/g, 'font-size: 9pt;');

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated font sizes in ${file} to 12pt base`);
    } else {
        console.log(`No changes needed for ${file}`);
    }
});

console.log('Finished reverting font sizes to 12pt base across all PDF generation scripts.');
