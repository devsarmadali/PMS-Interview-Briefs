const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname);
const files = fs.readdirSync(dir).filter(f => f.startsWith('generate_') && f.endsWith('.js'));

files.forEach(file => {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    const styleRegex = /<style>([\s\S]*?)<\/style>/g;
    
    content = content.replace(styleRegex, (match, styleContent) => {
        let newStyle = styleContent;
        
        // Make all text color #000 for maximum opacity/contrast
        newStyle = newStyle.replace(/color:\s*#[0-9a-fA-F]{3,6}/gi, 'color: #000');
        newStyle = newStyle.replace(/color:\s*white/gi, 'color: #000');
        
        // Eliminate background colors (transparent)
        newStyle = newStyle.replace(/background-color:\s*#[0-9a-fA-F]{3,6}/gi, 'background-color: transparent');
        
        // Update all colored borders to solid black 
        newStyle = newStyle.replace(/border(-[a-z]+)?:\s*(\d+px(?:|\s+solid|\s+dashed|\s+dotted))\s+#[0-9a-fA-F]{3,6}/gi, 'border$1: $2 #000');
        
        return `<style>${newStyle}</style>`;
    });

    // Disable print background in puppeteer config to be completely sure
    content = content.replace(/printBackground:\s*true/g, 'printBackground: false');

    // Update footer inline styles to solid black
    content = content.replace(/color:\s*#666/g, 'color: #000');

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated colors and backgrounds in ${file}`);
    } else {
        console.log(`No changes needed for ${file}`);
    }
});

console.log('Finished updating colors to high-contrast black and removing backgrounds.');
