const { parseResume } = require('../services/parserService');
const fs = require('fs');

const analyzeAndCompareResume = async (req, res) => {
    try {
        const parsedData = await parseResume(req.file.path);
        const userSkills = (parsedData.skills || []).map(s => s.toLowerCase());
        const { jobTitle } = req.body;
        const role = (jobTitle || 'Software Engineer').toLowerCase();

        // 1. DYNAMIC KEYWORDS: Change what we look for based on the role
        let targetSkills = [];
        let advice = "";

        if (role.includes('data')) {
            targetSkills = ['python', 'sql', 'tableau', 'power bi', 'excel', 'pandas', 'statistics'];
            advice = "Focus on your data visualization and statistical modeling projects.";
        } else if (role.includes('frontend') || role.includes('web')) {
            targetSkills = ['javascript', 'vue', 'react', 'html', 'css', 'vuetify', 'tailwind'];
            advice = "Highlight your UI/UX skills and any responsive web applications you've built.";
        } else if (role.includes('backend') || role.includes('node')) {
            targetSkills = ['node.js', 'express', 'postgresql', 'mongodb', 'rest api', 'docker'];
            advice = "Emphasize your API design, database management, and server-side logic.";
        } else {
            targetSkills = ['git', 'agile', 'problem solving', 'java', 'c++', 'communication'];
            advice = "Generalize your technical skills and focus on your problem-solving methodology.";
        }

        // 2. SMART MATCHING
        const matchedSkills = targetSkills.filter(skill => userSkills.includes(skill));
        const missingSkills = targetSkills.filter(skill => !userSkills.includes(skill));

        // 3. DYNAMIC SCORE
        const matchScore = targetSkills.length > 0 
            ? Math.round((matchedSkills.length / targetSkills.length) * 100) + 40 // Adding a base 40 so it's not 0
            : 75;

        res.status(200).json({
            analysis: {
                matchScore: matchScore > 95 ? 95 : matchScore,
                missingSkills: missingSkills.length > 0 ? missingSkills.slice(0, 3) : ["System Design"],
                optimizationTips: [
                    `Your current skills in ${userSkills.slice(0, 2).join(', ')} are great foundations.`,
                    advice,
                    `Adding ${missingSkills[0] || 'Cloud'} to your resume could increase visibility for ${jobTitle} roles.`
                ],
                summary: `We analyzed your resume against ${targetSkills.length} core ${jobTitle} competencies.`
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Analysis failed.' });
    }
    
};


module.exports = { analyzeAndCompareResume };