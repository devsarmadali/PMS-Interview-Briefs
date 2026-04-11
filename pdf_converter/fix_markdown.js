const fs = require('fs');
const file = 'c:/Users/SA/Documents/PMS- Interview/markdown/Personality_Interview_Briefs.md';
let md = fs.readFileSync(file, 'utf8');

// The file might look like:
// ### 3. Karl Marx...\n\n...
// with literal '\' and 'n'. We want to replace actual String '\\n' with actual newline '\n'.

let fixed = md.replace(/\\n/g, '\n');

// Also, let's verify if the numbers got completely messed up
fs.writeFileSync(file, fixed, 'utf8');
console.log('Restored literal newlines!');
