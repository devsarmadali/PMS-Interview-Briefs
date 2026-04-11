import os
file_path = r'c:\Users\SA\Documents\PMS- Interview\markdown\Book_Interview_Briefs.md'
with open(file_path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Update ToC
text = text.replace('| 4   | [Animal Farm](#book-title-animal-farm)                                               | George Orwell         | Political Satire |',
                    '| 4   | [Animal Farm](#book-title-animal-farm) ⭐ Favorite                                   | George Orwell         | Political Satire |')

text = text.replace('| 5   | [Pitras ke Mazameen (پطرس کے مضامین)](#book-title-pitras-ke-mazameen-پطرس-کے-مضامین) | Pitras Bukhari        | Urdu Essays      |',
                    '| 5   | [Pitras ke Mazameen (پطرس کے مضامین)](#book-title-pitras-ke-mazameen-پطرس-کے-مضامین) | Pitras Bukhari        | Urdu Essays      |\n| 6   | [Who Moved My Cheese?](#book-title-who-moved-my-cheese-star-favorite) ⭐ Favorite   | Spencer Johnson       | Business Fable   |')

# 2. Update Animal Farm Heading
text = text.replace('## Book Title: Animal Farm\n', '## Book Title: Animal Farm ⭐ Favorite\n')

# 3. Add Who Moved My Cheese to Main Content
main_content = """---


## Book Title: Who Moved My Cheese? ⭐ Favorite

### 1. Basic Metadata

| Field                | Information                                                           |
| -------------------- | --------------------------------------------------------------------- |
| **Original Title**   | Who Moved My Cheese? An Amazing Way to Deal with Change in Your Work and in Your Life |
| **Language**         | English                                                               |
| **Publication Date** | September 8, 1998                                                     |
| **Genre**            | Business Fable, Self-help, Motivational                               |
| **Pages**            | 96 pages (first edition)                                              |
| **Publisher**        | G. P. Putnam's Sons                                                   |

### 2. Author Profile

| Field                       | Information                                                   |
| --------------------------- | ------------------------------------------------------------- |
| **Full Name**               | Patrick Spencer Johnson                                       |
| **Birth/Death**             | November 24, 1938 – July 3, 2017                              |
| **Nationality/Language**    | American, English                                             |
| **Literary Style/Movement** | Parable, Self-help, Management Literature                     |

**Other Major Works:**

1. _The One Minute Manager_ (with Ken Blanchard) – 1982
2. _Peaks and Valleys_ – 2009
3. _The Present_ – 2003

**Bio Summary:**
Dr. Spencer Johnson was a physician and author, obtaining a B.A. in Psychology from the University of Southern California and an M.D. from the Royal College of Surgeons in Ireland. He is best known for his ValueTales series of children's books, and for his motivational book _Who Moved My Cheese?_, which became a global phenomenon. His books are known for distilling complex subjects into simple, actionable tales. He co-authored _The One Minute Manager_, one of the best-selling management books of all time. 

### 3. Plot / Summary

_Who Moved My Cheese?_ is a short, allegorical tale featuring four characters who live in a "Maze" and look for "Cheese" to nourish them and make them happy. 

**The Characters:**
- **Sniff and Scurry:** Two mice who act instinctively and simply.
- **Hem and Haw:** Two "littlepeople" who possess complex human brains, emotions, and beliefs.

**The Story:**
Every day, the four characters run through the maze to find cheese. They all discover a massive supply at "Cheese Station C," which becomes the center of their lives. Over time, Hem and Haw become arrogant and complacent, assuming the cheese will always be there. They don't notice that the supply is slowly dwindling and growing old.

One day, the cheese disappears. The mice, Sniff and Scurry, having noticed the supply diminishing, are not surprised. They immediately adapt, venturing back into the maze to find new cheese.

Hem and Haw, however, are shocked and outraged. Hem feels victimized and refuses to move, waiting in denial for the old cheese to return. Haw initially joins him in complaining, but eventually realizes that "if you do not change, you can become extinct." 

Haw overcomes his fear, laughs at his own folly, and sets out into the maze. Along the way, he writes lessons on the maze walls (to encourage Hem if he ever follows). Haw eventually discovers "Cheese Station N," an even larger supply of better cheese, where Sniff and Scurry are already thriving.

### 4. Themes & Message

**Core Themes:**

- **Inevitability of Change:** The "cheese" is constantly moving, representing the unpredictable nature of life, careers, and relationships.
- **Adaptability:** Survival and success depend on one's ability to quickly let go of the old and adapt to the new.
- **Overcoming Fear:** Fear is the primary obstacle to change. Recognizing and laughing at one's fear is the key to moving forward.
- **Anticipation vs. Complacency:** Constant vigilance helps one prepare for change before it forces one's hand.

**Literary Devices:**

- **Allegory/Fable:** The entire story represents behavioral psychology in business and life.
- **Symbolism:** The "Cheese" represents what we want in life (success, love, money). The "Maze" is where we look for it (organization, family, society).
- **Aphorisms:** The "Handwriting on the Wall" provides digestible maxims (e.g., "What would you do if you weren't afraid?").

**Central Message:**
Change happens. Anticipate it, monitor it, adapt to it quickly, change, and enjoy the change. The quicker you let go of old cheese, the sooner you can enjoy new cheese.

### 5. Critical Reception

**Contemporary Reception:**
The book was a colossal commercial success. It sold over 26 million copies worldwide, spending five years on the New York Times bestseller list. It became a staple in corporate training programs across the globe.

**Modern Assessment & Controversy:**
- Often praised for its simplicity and effectiveness in helping people navigate career transitions.
- Heavily criticized by some for being a management tool used to pacify employees during layoffs or unfair restructuring. Critics argue it labels anyone who questions organizational changes as a stubborn "Hem."

### 6. Analysis

**Scholarly Interpretations:**
In organizational behavior studies, the book represents a cognitive approach to change management. It emphasizes psychological readiness and resilience, placing the onus of adaptation entirely on the individual rather than the system.

**Symbolism & Key Passages:**

- **Sniff:** Anticipates change early.
- **Scurry:** Scurries into action immediately.
- **Hem:** Denies and resists change out of fear.
- **Haw:** Learns to adapt in time when he sees changing can lead to something better.

### 7. Interview Preparation

**Likely Questions & Sample Answers:**

**Q1: What is the main message of "Who Moved My Cheese?"**
A: The main message is that change is an inevitable part of life and work. By anticipating change, letting go of fear, and adapting quickly, individuals can find new opportunities and greater success rather than being paralyzed by the loss of their comfortable "status quo."

**Q2: Which character do you relate to most?**
A: (Ideal answer) "I aspire to be a mix of Sniff, who anticipates change, and Scurry, who takes immediate action. However, realistically, I have sometimes been a 'Haw'—initially hesitant due to fear, but capable of self-reflection, learning, and eventually embracing the new path. My goal is to minimize the 'Haw' hesitation time."

**Q3: How does this book apply to the civil service or public administration?**
A: The public sector is fundamentally a "Maze" with constantly moving "Cheese" due to policy shifts, political transitions, and technological advancements. A civil servant cannot afford to be a "Hem" clinging to outdated bureaucratic procedures, but must adapt to serve the public effectively in changing contexts.

**Q4: How would you address the criticism that this book blames the victim?**
A: While it's true the book can be weaponized to justify unfair corporate practices, its core psychological message is empowering. We often cannot control systemic changes, but we have total agency over our response. True resilience is focusing on what we can control—our adaptability.

**Q5: What does "the handwriting on the wall" mean in your professional life?**
A: It represents the guiding principles of change management—like "Smell the cheese often" (staying aware of trends) and "What would you do if you weren't afraid?" (decision-making without fear). I use these as mental checkpoints when navigating difficult transitions.

### 8. References

1. Spencer Johnson Biography - American Writers
2. Who Moved My Cheese? - Bestseller analyses
3. Forbes - Articles on Change Management
4. Critical appraisals in organizational behavior journals

---


## 📋 Interview Cram Card (Last-Minute Revision)"""
text = text.replace('---\n\n\n## 📋 Interview Cram Card (Last-Minute Revision)', main_content)

# 4. Update Cram Card table
cram_card_orig = '| **Pitras ke Mazameen** | Pitras Bukhari (1898–1958)        | 1927 | Intellectual humor from everyday situations            | 11 essays • Cambridge-educated • First Pakistan UN Rep                |'
cram_card_new = cram_card_orig + '\n| **Who Moved My Cheese?** | Spencer Johnson (1938–2017)       | 1998 | Adapting to inevitable life and work changes | 96 pages • 4 symbolic characters • Business & life fable |'
text = text.replace(cram_card_orig, cram_card_new)

# 5. Add Quotes
quotes_new = """---

### Who Moved My Cheese? — Spencer Johnson

> **"What would you do if you weren't afraid?"**

— The core question for overcoming resistance to change

> **"Smell the cheese often so you know when it is getting old."**

— On anticipating change and avoiding complacency

---


## ⚠️ Trap Questions & Controversies"""
text = text.replace('---\n\n\n## ⚠️ Trap Questions & Controversies', quotes_new)

# 6. Add Trap Questions
trap_orig = '| **"Just 11 essays—is that a major work?"**       | "In literature, influence matters more than volume. These 11 essays created an entire genre and influenced every Urdu humorist since. One impactful work outweighs dozens of forgettable ones." |'
trap_new = trap_orig + """

### Who Moved My Cheese? — Spencer Johnson

| Controversy                                      | Informed Response                                                                                                                                                                               |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **"It's too simplistic for a senior interview"** | "Its simplicity is its strength. Like Animal Farm, the fable format distills complex behavioral psychology into universal principles. The challenge isn't understanding it, but applying it." |
| **"It blames the victim during downsizing"**     | "While misused by some corporations to justify layoffs, the book's core message is about personal agency—controlling our response to external events when we cannot control the events themselves."|"""
text = text.replace(trap_orig, trap_new)

# 7. Add Contemporary Relevance
relevance_orig = '- **Self-Deprecating Leadership:** His humor style models how leaders can use self-awareness to build rapport'
relevance_new = relevance_orig + """

### Who Moved My Cheese? — Spencer Johnson

- **Economic Transitions:** As Pakistan navigates IMF programs and economic restructuring, the ability to adapt to new realities is essential for civil servants
- **Bureaucratic Reform:** The "Hem" mindset perfectly illustrates institutional resistance to modernization and digitalization in government
- **Youth Demographics:** Equipping the youth bulge with adaptability rather than traditional expectations of "fixed cheese" (guaranteed jobs)"""
text = text.replace(relevance_orig, relevance_new)

# 8. Add Pronunciation
pronun_orig = '| **Yousufi**        | yoo-SU-fi          | Not "YOOSE-fi"              |'
pronun_new = pronun_orig + '\n| **Spencer Johnson**| SPEN-ser JON-son   | Author of Who Moved My Cheese |\n| **Haw**            | HAW                | The character who adapts      |'
text = text.replace(pronun_orig, pronun_new)

# 9. Update Syllabus Mapping
syllabus_orig = '| **Pitras ke Mazameen** | Colonial Legacy • Language Policy • Education History • Cultural Studies             | "Examine the influence of British education on South Asian intellectuals" |'
syllabus_new = syllabus_orig + '\n| **Who Moved My Cheese?** | Public Administration • Psychology • Governance & Public Policy                      | "Discuss change management challenges within bureaucratic structures"     |'
text = text.replace(syllabus_orig, syllabus_new)

# Update Cross-Cutting Themes Table
cross_orig = '| **East-West Cultural Synthesis**        | All Urdu works (colonial-era educated authors) |'
cross_new = cross_orig + '\n| **Change Management & Adaptation**      | Who Moved My Cheese? + Animal Farm             |'
text = text.replace(cross_orig, cross_new)

# 10. Add Other Works
other_orig = '| **All India Radio broadcasts**          | Notable for his eloquent Urdu broadcasting             |'
other_new = other_orig + """

### Spencer Johnson

| Work                                    | Description                                            |
| --------------------------------------- | ------------------------------------------------------ |
| **_The One Minute Manager_**            | Co-authored famous management book on efficiency       |
| **_Peaks and Valleys_**                 | Managing good and bad times in life and work           |"""
text = text.replace(other_orig, other_new)

# 11. Add Multimedia
multi_orig = '| **Pitras Bukhari**     | Rekhta recordings                    | rekhta.org/authors/patras-bukhari        |'
multi_new = multi_orig + '\n| **Who Moved My Cheese?** | Animated Video Summary                 | Many versions available on YouTube       |'
text = text.replace(multi_orig, multi_new)

# 12. Add Interview Hooks
hooks_orig = '> "The endurance of Bukhari\'s essays proves that understanding human nature never goes out of fashion—his 1920s observations remain relevant today."'
hooks_new = hooks_orig + """

---

### **Who Moved My Cheese? — Spencer Johnson**

#### 🔥 Power Hooks

1. **"The Psychology of Policy Implementation"**
   - _Hook:_ "We often design brilliant policies but fail at implementation because we ignore the 'Hem' factor—human resistance to change."
   - _Angle:_ Connect to bureaucratic inertia, reform management, and the behavioral economics of public policy.

2. **"Personal Agency in Civil Service"**
   - _Hook:_ "It's easy to blame the 'system' when things don't work. This book shifts the focus from structural complaining to personal adaptability."
   - _Angle:_ Discuss proactive leadership, finding solutions within constraints, and maintaining motivation.

3. **"The Danger of Station C"**
   - _Hook:_ "Many organizations reach a 'Cheese Station C'—a period of success—and become complacent. In today's fast-changing global landscape, complacency is fatal."
   - _Angle:_ Link to national competitiveness, technological disruption, and continuous institutional learning.

#### 💡 Unique Angles for PMS/CSS

| Angle                  | Application                                                     |
| ---------------------- | --------------------------------------------------------------- |
| **Public Admin**       | Applying change management to modernizing bureaucratic processes|
| **Crisis Management**  | Adapting effectively in the face of sudden national challenges  |
| **Behavioral Econ**    | Understanding why stakeholders resist beneficial reforms        |

#### 🎤 Panel-Ready Statements

> "We spend millions developing policies but pennies on change management. True reform requires shifting the mindset of the civil service from a 'Hem' to a 'Sniff' mentality."

> "This book teaches replacing the entitlement of 'who moved my cheese?' with the empowerment of 'where is the new cheese?' - a critical perspective for modern civil servants.""""
text = text.replace(hooks_orig, hooks_new)

# 13. Add Cross-Book Connection
cross_connect_orig = "| **Synthesis**  | The Progressive Writers' Movement shaped modern Urdu literature's social consciousness |"
cross_connect_new = cross_connect_orig + """

### Theme: **Responses to Systemic Change**

| Book          | Connection                                                                   |
| ------------- | ---------------------------------------------------------------------------- |
| Animal Farm   | Shows the negative consequences when change is manipulated by bad actors     |
| Who Moved My Cheese? | Shows the positive psychological approach required to navigate change |
| **Synthesis** | While Orwell warns us about structural changes, Johnson equips us with the personal mindset to survive them |"""
text = text.replace(cross_connect_orig, cross_connect_new)

# 14. Add One-Liner Hook
one_liner_orig = '| **Pitras ke Mazameen** | "From Cambridge to the UN, wit was his weapon."                |'
one_liner_new = one_liner_orig + '\n| **Who Moved My Cheese?** | "A 96-page masterclass on why bureaucracy resists reform."       |'
text = text.replace(one_liner_orig, one_liner_new)

# 15. Update Quick Comparison Table
comp_orig = '| Pitras ke Mazameen | Pitras Bukhari        | 1927 | Humorous Essays  | Urdu     | Human folly and social observation |'
comp_new = comp_orig + '\n| Who Moved My Cheese? | Spencer Johnson       | 1998 | Business Fable   | English  | Adapting to change                 |'
text = text.replace(comp_orig, comp_new)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(text)

print("Updates applied successfully.")
