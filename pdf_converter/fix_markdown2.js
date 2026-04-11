const fs = require('fs');

const file = 'c:/Users/SA/Documents/PMS- Interview/markdown/Personality_Interview_Briefs.md';
let md = fs.readFileSync(file, 'utf8');

// 1. Strip the incorrectly injected block at the top.
// We know the original file starts with "# Personality Interview Briefs"
const origStart = md.indexOf('# Personality Interview Briefs');
if (origStart > 0) {
    md = md.substring(origStart);
}

const lines = md.split('\\n');

const newContentLines = [
    '### 3. Karl Marx',
    '',
    '**Title:** The Architect of Communism',
    '**Core Attribute:** Historical Materialism & Class Critique',
    '',
    '| Feature | Details |',
    '| :-- | :-- |',
    '| **Bio Snapshot** | 19th-century German philosopher and economist. Co-authored *The Communist Manifesto* (1848) and wrote *Das Kapital* (1867). |',
    '| **Philosophy** | Argued that capitalism is inherently exploitative and alienating. Believed history is driven by class struggle (bourgeoisie vs. proletariat). |',
    '| **Famous Quote** | "Workers of the world, unite! You have nothing to lose but your chains." |',
    '',
    '**Interview Critical Angle:**',
    '_**"Is Marxism still relevant in the 21st century?"**_',
    '',
    '- **Positives:** His critique of unchecked capitalism (wealth inequality, monopolies, worker alienation) remains piercingly accurate today.',
    '- **Negatives:** His proposed solution (the dictatorship of the proletariat) historically led to totalitarianism and economic ruin in the USSR and Maoist China.',
    '- **Verdict:** Brilliant diagnostician, failed practitioner. We use his theories to understand systemic inequality, but the consensus is to regulate capitalism rather than destroying it.',
    '',
    '---',
    '',
    '### 4. Joseph Stalin',
    '',
    '**Title:** The Man of Steel',
    '**Core Attribute:** Ruthless Industrialization & Absolute Control',
    '',
    '| Feature | Details |',
    '| :-- | :-- |',
    '| **Bio Snapshot** | Leader of the Soviet Union (1924–1953). Transformed a peasant society into an industrial and military superpower. |',
    '| **Achievements** | Led the USSR to defeat Nazi Germany in WWII (at the cost of 27 million Soviet lives). |',
    '| **Dark Legacy** | Orchestrated the Great Purge, the Holodomor (Ukrainian famine), and gulag labor camps. Responsible for the deaths of millions of his own citizens to maintain power. |',
    '',
    '**Interview Critical Angle:**',
    '_**"Stalin modernized Russia in a decade. Do ends justify the means for developing nations?"**_',
    '',
    '- **Authoritarian Trap:** He achieved rapid modernization, but at the cost of basic human dignity. Dictatorial efficiency is a myth when it requires terror to sustain itself.',
    '- **Relevance for Pakistan:** Some frustrated citizens argue developing nations need a "benevolent dictator." Stalin proves that unchecked absolute power always devolves into paranoia and systemic slaughter. Institutional building is slower, but it doesn\\'t execute its own citizens.',
    '',
    '---',
    '',
    '### 5. Leon Trotsky',
    '',
    '**Title:** The Permanent Revolutionary',
    '**Core Attribute:** Ideological Purity over Pragmatism',
    '',
    '| Feature | Details |',
    '| :-- | :-- |',
    '| **Bio Snapshot** | Key architect of the 1917 Bolshevik Revolution and founder of the Red Army. Exiled by Stalin and assassinated in Mexico (1940). |',
    '| **Philosophy** | **"Permanent Revolution":** Believed Socialism could not survive in one country (USSR) and had to be spread globally immediately, clashing with Stalin\\'s nationalism. |',
    '| **Legacy** | Became the eternal symbol of the "dissenting communist"—the intellectual alternative path the Soviet Union didn\\'t take. |',
    '',
    '**Interview Critical Angle:**',
    '_**"Was Trotsky better than Stalin, or just a loser in a power struggle?"**_',
    '',
    '- **The Romantic Myth:** Trotsky is often romanticized by modern socialists because he didn\\'t hold absolute power during the worst Soviet atrocities. However, he was equally ruthless during the Russian Civil War (e.g., violently crushing the Kronstadt rebellion).',
    '- **Verdict:** He was an intellectual brilliant at theorizing revolution, but lacked the brutal bureaucratic pragmatism Stalin used to seize state power. A lesson that raw ideology often loses to organizational control.',
    '',
    '---',
    '',
    '### 6. Xi Jinping',
    '',
    '**Title:** The Core Leader',
    '**Core Attribute:** Centralized State Capitalism',
    '',
    '| Feature | Details |',
    '| :-- | :-- |',
    '| **Bio Snapshot** | President of China and General Secretary of the CCP (2012–present). Abolished presidential term limits in 2018, consolidating more power than anyone since Mao. |',
    '| **Achievements** | Eradicated textbook extreme poverty in China. Launched the Belt and Road Initiative (BRI). Turned China into a genuine near-peer rival to the US in AI and green tech. |',
    '| **Philosophy** | "Xi Jinping Thought"—blending strict Marxist-Leninist political control with state-driven technological capitalism. |',
    '',
    '**Interview Critical Angle:**',
    '_**"How should a civil servant view Xi Jinping\\'s governance model versus Western democracy?"**_',
    '',
    '- **The Success:** Unprecedented long-term strategic planning (e.g., Made in China 2025). Western democracies often struggle to plan past a 4-year election cycle.',
    '- **The Trade-off:** Complete suppression of dissent, human rights concerns (Xinjiang, Hong Kong), and a hyper-surveillance state.',
    '- **Verdict:** Xi’s model proves that economic prosperity doesn\\'t automatically create liberal democracy (as the West assumed). For developing nations, his model of "authoritarian efficiency" is tempting, but it requires a deeply meritocratic and disciplined bureaucracy (the CCP) that most nations cannot replicate.',
    '',
    '---'
];

let elonIndex = -1;
let ishratIndex = -1;
let part3Index = -1;

for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('### 2. Elon Musk')) elonIndex = i;
    if (lines[i].includes('### 3. Dr. Ishrat Hussain')) ishratIndex = i;
    if (lines[i].includes('## Part 3:')) part3Index = i;
}

// We know the International icons should go AFTER the Elon Musk section.
// The Elon Musk section ends with a "---" right before "### 3. Dr. Ishrat Hussain".
if (elonIndex !== -1 && ishratIndex !== -1) {
    // 1. Insert the new lines right before Dr. Ishrat Hussain
    lines.splice(ishratIndex, 0, ...newContentLines);
    
    // 2. We need to renumber all the "### X." that come AFTER our new insertion, but STOP renumbering when we hit Part 3.
    // Wait, let's just find where Part 3 is NOW (after the splice).
    let newPart3Index = lines.findIndex(l => l.includes('## Part 3:'));
    if(newPart3Index === -1) newPart3Index = lines.length; // If not found, go to end.

    // Start looking for headings starting at the index where we spliced + the length of what we spliced.
    for (let i = ishratIndex + newContentLines.length; i < newPart3Index; i++) {
        let match = lines[i].match(/^### (\\d+)\\. (.*)$/);
        // We only bump if the number makes sense. Dr. Ishrat Hussain was 3. He should now be 7. 
        // 4, 5, 6, 7, 8... all get bumped by +4 to make room for Marx(3) to Xi(6).
        if (match) {
            let num = parseInt(match[1]);
            lines[i] = \`### \${num + 4}. \${match[2]}\`;
        }
    }
} else {
    console.error("Could not find insertion markers.");
    process.exit(1);
}

fs.writeFileSync(file, lines.join('\\n'), 'utf8');
console.log('Fixed markdown file successfully!');
