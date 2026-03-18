const PDFParser = require("pdf2json");


const SKILL_KEYWORDS = [
    'javascript', 'react', 'vue', 'node.js', 'express', 'mongodb', 'postgresql',
    'python', 'java', 'c++', 'sql', 'html', 'css', 'aws', 'docker',
    'typescript', 'angular', 'api', 'rest', 'graphql', 'git', 'qa', 'selenium',
    'sequelize', 'prisma', 'node', 'django', 'flask'
];

const EXPERIENCE_HEADERS = ['experience', 'work experience', 'professional experience', 'employment history'];
const OTHER_SECTION_HEADERS = ['education', 'skills', 'projects', 'technical skills', 'contact', 'awards', 'certifications'];
const ALL_HEADERS = [...EXPERIENCE_HEADERS, ...OTHER_SECTION_HEADERS];


const extractSection = (originalLines, lowerCaseLines, sectionStartKeywords) => {
    let sectionStartIndex = -1;
    for (const keyword of sectionStartKeywords) {
        const index = lowerCaseLines.findIndex(line => line === keyword);
        if (index !== -1) {
            sectionStartIndex = index;
            break;
        }
    }
    if (sectionStartIndex === -1) return null;

    let sectionEndIndex = lowerCaseLines.length;
    for (let i = sectionStartIndex + 1; i < lowerCaseLines.length; i++) {
        
        if (ALL_HEADERS.includes(lowerCaseLines[i])) {
            sectionEndIndex = i;
            break;
        }
    }
    const sectionLines = originalLines.slice(sectionStartIndex + 1, sectionEndIndex);
    return sectionLines.join('\n').trim();
};


const parseResume = (filePath) => {
    return new Promise((resolve, reject) => {
        const pdfParser = new PDFParser(null, 1); 

        pdfParser.on("pdfParser_dataReady", () => {
            try {
                const rawText = pdfParser.getRawTextContent();
                if (!rawText) throw new Error("Could not extract text from PDF.");

                const lowerCaseText = rawText.toLowerCase();
                
                // 1. Email Extraction
                const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
                const emails = lowerCaseText.match(emailRegex);
                const email = emails ? emails[0] : null;
                
                // 2. Skill Extraction (returns unique array for Postgres JSONB)
                const matchedSkills = SKILL_KEYWORDS.filter(skill => 
                    lowerCaseText.includes(skill.toLowerCase())
                );
                const skillsArray = [...new Set(matchedSkills)];

                // 3. Experience Extraction
                const allLines = rawText.split(/\r?\n/); // Handle different OS line endings
                const lowerCaseLines = allLines.map(line => line.trim().toLowerCase());
                const experienceText = extractSection(allLines, lowerCaseLines, EXPERIENCE_HEADERS);

                resolve({
                    email,
                    skills: skillsArray, 
                    experience: experienceText || '0', 
                });
            } catch (error) {
                console.error("Parsing logic error:", error);
                reject(error);
            }
        });

        pdfParser.on("pdfParser_dataError", errData => {
            console.error("PDF Parser Error:", errData);
            reject(new Error(errData.parserError || "Failed to parse PDF"));
        });

        pdfParser.loadPDF(filePath);
    });
};

module.exports = { parseResume };