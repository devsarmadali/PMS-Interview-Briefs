const fs = require('fs');
const path = require('path');

const expandedPath = 'c:\\Users\\SA\\Documents\\PMS- Interview\\Pakistan_Studies_Expanded.md';
const outputPath = 'c:\\Users\\SA\\Documents\\PMS- Interview\\Pakistan_Studies_Interview_Briefs.md';

const interviewQuestions = {
    'Topic A': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Was the partition of India a British conspiracy?"**
    *   *Safe Answer*: "No. It resulted from **Congress's Majoritarianism**. Their rejection of the Cabinet Mission's 'Grouping' clause (which Jinnah accepted) proved they wanted absolute Hindu dominance. British 'Divide and Rule' was a tactic, but the 'Divide' was a social reality."
*   **Q2: "Relevance of Two-Nation Theory today?"**
    *   *Safe Answer*: "Validated by history. Bangladesh Didn't rejoin India. Hindutva (CAA/NRC) proves Jinnah's fear of 'Permanent Minority' status was existential truth."
*   **Q3: "If you were Quaid, would you accept Cabinet Mission?"**
    *   *Safe Answer*: "The Quaid *did* accept it. I would have done the same: try for unity, but when trust fails, demand separation."
`,
    'Topic B': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Kalabagh Dam: Technical vs Political?"**
    *   *Safe Answer*: "Technical necessity (storage), Political poison. Consensus (Diamer-Bhasha) is the only rapid path. Don't break the federation for a dam."
*   **Q2: "Is Pakistan resource-poor?"**
    *   *Safe Answer*: "No, **Management-Poor**. We sit on gold (Reko Diq) but litigation paralyzed it for a decade."
*   **Q3: "Creating New Provinces?"**
    *   *Safe Answer*: "Yes for **Admin Efficiency** (South Punjab). No for **Ethnic Division** (Karachi/Hazara)."
`,
    'Topic C': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Pak as Chinese Colony?"**
    *   *Safe Answer*: "Propaganda. It is an **Economic Partnership**. China invested when world sanctioned. We must manage debt, not abandon the ally."
*   **Q2: "Balancing US and China?"**
    *   *Safe Answer*: "**No Camp Politics**. China for Infrastructure/Defense; US for Trade/Education. We are the bridge."
*   **Q3: "Give Bases to US?"**
    *   *Safe Answer*: "**Absolutely Not**. 'Over the Horizon' capability invites terror attacks and angers neighbors (Iran/China). Intelligence cooperation only."
`,
    'Topic D': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Nukes: Asset or Liability?"**
    *   *Safe Answer*: "**Survival Insurance**. The economic cost of sanctions is the price of sovereignty against a 7x larger foe."
*   **Q2: "Defend Tactical Nukes."**
    *   *Safe Answer*: "Deter **Cold Start**. If India plans 'limited war', Nasr closes that space. It stabilizes deterrence."
*   **Q3: "Sign NPT?"**
    *   *Safe Answer*: "**Simultaneously** with India. Unilateral signing is surrender."
`,
    'Topic E': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Is SAARC Dead?"**
    *   *Safe Answer*: "Comatose. India blocks it. We keep seat warm but pivot to SCO."
*   **Q2: "Trade with India?"**
    *   *Safe Answer*: "Economic sense, Political betrayal (without Art 370 fix). We cannot normalize annexation for cheaper tomatoes."
`,
    'Topic F': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Single biggest economic fix?"**
    *   *Safe Answer*: "**Tax Documentation**. Bring Retail, Real Estate, Agri into the net. 9% Tax-to-GDP is suicide."
*   **Q2: "Privatize PIA?"**
    *   *Safe Answer*: "**Yes**. Bleeds Rs 100B/yr. Govt has no business flying planes."
`,
    'Topic G': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Negotiate with TTP?"**
    *   *Safe Answer*: "**No**. Past talks failed. Surrender or Death. Writ of State is non-negotiable."
*   **Q2: "Hybrid War Strategy?"**
    *   *Safe Answer*: "**Counter-Narrative**. Digital Truth must be faster than Digital Lies."
`,
    'Topic H': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "UN Resolutions Obsolete?"**
    *   *Safe Answer*: "**Unimplemented**, not obsolete. They are our legal anchor."
*   **Q2: "UNSC Expansion?"**
    *   *Safe Answer*: "Support Non-Permanent seats. Democratize, don't create new Hegemons (India)."
`,
    'Topic I': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Recognize Israel?"**
    *   *Safe Answer*: "**No**. Principled Stance. No recognition without Palestine Justice."
*   **Q2: "Climate Reparations?"**
    *   *Safe Answer*: "**Justice**, not Charity. We are victims of global carbon."
`,
    'Topic J': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Presidential vs Parliamentary?"**
    *   *Safe Answer*: "**Parliamentary**. Diverse federation needs buy-in. Presidential concentrates power (1971 lesson)."
*   **Q2: "Objectives Resolution: Theocratic?"**
    *   *Safe Answer*: "**Theo-Democracy**. God Sovereign, People Authority. Interpreted correctly, it's a safety valve."
*   **Q3: "Doctrine of Necessity?"**
    *   *Safe Answer*: "**Dead**. *Asma Jilani* and 18th Amd buried it. Treason is Treason (Art 6)."
`,
    'Topic K': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Bhutto: Democrat?"**
    *   *Safe Answer*: "**Civilian Autocrat**. Gave Constitution but used FSF against opponents."
*   **Q2: "Dictatorship vs Democracy Economy?"**
    *   *Safe Answer*: "Dictators = **Aid Led** (Artificial). Democracy = **Structural** (Slow but Organic)."
*   **Q3: "Root of Instability?"**
    *   *Safe Answer*: "**Trespassing**. Institutions leaving their constitutional orbit."
`,
    'Topic L': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Failed Foreign Policy?"**
    *   *Safe Answer*: "**Over-Securitized**. We need Trade Diplomacy now."
*   **Q2: "Neutrality?"**
    *   *Safe Answer*: "**Impossible**. Geography makes us a Buffer. Balanced Engagement is the only way."
*   **Q3: "Saudi-Iran Balance?"**
    *   *Safe Answer*: "**Positive Neutrality**. Facilitator role. 2023 Rapprochement is a win for Pak."
`,
    'Topic M': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Democracy in Parties?"**
    *   *Safe Answer*: "**Zero**. Need Political Parties Act to force internal elections."
*   **Q2: "Threat to Democracy?"**
    *   *Safe Answer*: "**Polarization**. Rivals becoming Enemies."
*   **Q3: "Islam & Democracy?"**
    *   *Safe Answer*: "**Compatible**. *Shura* (Consultation) is the essence."
`,
    'Topic N': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "War Option?"**
    *   *Safe Answer*: "**MAD**. Nuclear war is suicide. Diplomatic attrition is the path."
*   **Q2: "India says Internal Matter?"**
    *   *Safe Answer*: "**False**. UN Resolutions + Simla Agreement (UN Charter) = International."
*   **Q3: "Have we failed?"**
    *   *Safe Answer*: "Weak Economy = Weak Advocacy. Fix economy to save Kashmir."
`,
    'Topic O': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Taliban Victory: Mistake?"**
    *   *Safe Answer*: "**Miscalculation**. TTP ties proved stronger than Pak gratitude. 'Strategic Depth' became 'Strategic Threat'."
*   **Q2: "Recognize?"**
    *   *Safe Answer*: "**Not Unilaterally**. Use leverage for Counter-Terrorism."
*   **Q3: "Border Fence?"**
    *   *Safe Answer*: "**Hard Fence, Soft Ports**. Regulate, don't close."
`,
    'Topic P': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Fix Circular Debt?"**
    *   *Safe Answer*: "**Privatize DISCOs** (Stop theft), **Renegotiate IPPs** (Profile debt)."
*   **Q2: "Solar Death Spiral?"**
    *   *Safe Answer*: "Rich leave grid (Net Metering), Poor pay capacity charges. Need **Net Billing**."
*   **Q3: "IPP Contracts?"**
    *   *Safe Answer*: "Bad deals, but Sovereign Guarantees. Renegotiate terms, don't default."
`,
    'Topic Q': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Critique SNC?"**
    *   *Safe Answer*: "**Wrong Priority**. Changed books instead of changing schools. Levelling down vs Levelling up."
*   **Q2: "Pop Bomb?"**
    *   *Safe Answer*: "**Existential**. Need Ulema for narrative + State Emergency."
*   **Q3: "Gender Gap?"**
    *   *Safe Answer*: "**Economic Suicide**. Can't fly with one wing (21% Female Labor Force)."
`,
    'Topic R': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Rollback 18th Amd?"**
    *   *Safe Answer*: "**No**. Causes fiscal crunch, but solution is Province Tax Capacity, not Centralization."
*   **Q2: "Art 62 (Sadiq/Ameen)?"**
    *   *Safe Answer*: "**Subjective**. Weaponized. Let Voters decide honesty."
*   **Q3: "New Constitution?"**
    *   *Answer*: "**No**. 1973 is the only consensus. Don't risk federation."
`,
    'Topic S': `
### 🧠 Senior Panelist Interview (Extensive)

*   **Q1: "Is NAB Effective?"**
    *   *Safe Answer*: "**No**. Paralyzed bureaucracy (Fear of errors). Need indemnity for Good Faith decisions."
*   **Q2: "Patwari Culture?"**
    *   *Safe Answer*: "**Digitization**. PLRA destroyed Patwari monopoly. Tech is the answer."
*   **Q3: "Establishment Role?"**
    *   *Safe Answer*: "**De Facto**. Filled vacuum of governance. Future is Constitutional Supremacy."
`
};

try {
    console.log(`Reading expanded file: ${expandedPath}`);
    let content = fs.readFileSync(expandedPath, 'utf8');

    // Iterate through topics A-S and inject questions
    const topics = 'ABCDEFGHIJKLMNOPQRS'.split('');
    
    topics.forEach(letter => {
        const topicKey = `Topic ${letter}`;
        const nextTopicKey = letter === 'S' ? 'Cross-Reference Index' : `Topic ${String.fromCharCode(letter.charCodeAt(0) + 1)}`;
        const questions = interviewQuestions[topicKey];

        if (!questions) {
            console.warn(`No questions found for ${topicKey}`);
            return;
        }

        // Find the end of the current topic section
        // Strategy: Look for the NEXT topic header, or the page break before it.
        // If it's the last topic (S), look for end of file or Index.
        
        let splitPoints = [];
        if (letter === 'S') {
             // For S, just finding the Index or EOF
             const indexRegex = /## Cross-Reference Index/;
             if (indexRegex.test(content)) {
                 content = content.replace(indexRegex, `${questions}\n\n## Cross-Reference Index`);
                 console.log(`Injected questions for ${topicKey}`);
             } else {
                 // Append to end if no index
                 content += `\n\n${questions}`;
                 console.log(`Appended questions for ${topicKey} (End of File)`);
             }
        } else {
            // For A-R
            const nextTopicRegex = new RegExp(`(<div style='page-break-after: always;'></div>\\s*\\n)?## Topic ${nextTopicKey}`, 'g');
            // We want to insert BEFORE the page break of the next topic
            
            // Simpler: Split by the next topic header sequence
            // Be careful to replace only the *first* occurrence after the current topic start
            
            // safer approach: Find index of ## Topic X, then find index of ## Topic Y after that. Insert before Y.
            const currentTopicIndex = content.indexOf(`## Topic ${letter}`);
            
            // Construct the search string for next topic - handle the page break div if it usually precedes it
            // To be robust, we search for "## Topic [Next]"
            const nextTopicHeader = `## Topic ${nextTopicKey}`;
            const nextTopicIndex = content.indexOf(nextTopicHeader, currentTopicIndex);
            
            if (currentTopicIndex !== -1 && nextTopicIndex !== -1) {
                // Look backwards from nextTopicIndex to see if there is a page break div
                const chunkBeforeNext = content.substring(currentTopicIndex, nextTopicIndex);
                
                // Find insertion point at the end of this chunk
                // If there's a page break div at the end, insert BEFORE it.
                const pageBreakDiv = "<div style='page-break-after: always;'></div>";
                const divIndex = chunkBeforeNext.lastIndexOf(pageBreakDiv);
                
                let insertionIndexRelative = -1;
                
                if (divIndex !== -1) {
                    insertionIndexRelative = divIndex;
                } else {
                    insertionIndexRelative = chunkBeforeNext.length;
                }
                
                const absInsertionIndex = currentTopicIndex + insertionIndexRelative;
                
                const before = content.substring(0, absInsertionIndex);
                const after = content.substring(absInsertionIndex);
                
                content = before + `\n${questions}\n` + after;
                console.log(`Injected questions for ${topicKey}`);
            } else {
                console.warn(`Could not find section boundaries for ${topicKey}`);
            }
        }
    });

    console.log(`Writing merged content to: ${outputPath}`);
    fs.writeFileSync(outputPath, content, 'utf8');
    console.log(`Success! File size: ${fs.statSync(outputPath).size} bytes`);

} catch (e) {
    console.error("Error merging files:", e);
    process.exit(1);
}
