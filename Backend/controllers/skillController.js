const User = require('../models/userModel');
const { fetchJobsFromAdzuna } = require('../services/adzunaService');
const { findLearningResources } = require('../services/learningService');
const { generateAssessment } = require('../services/assessmentService');

// This list remains the same as it's a utility constant
const SKILL_CANDIDATES = [
    'python', 'java', 'c++', 'c#', 'javascript', 'typescript', 'go', 'rust', 'swift', 'kotlin', 'php', 'ruby', 'sql',
    'react', 'vue', 'angular', 'node.js', 'express', 'django', 'flask', 'html', 'css', 'api', 'rest', 'graphql',
    'mongodb', 'mysql', 'postgresql', 'redis', 'firebase',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git', 'ci/cd', 'terraform', 'devops',
    'c', 'embedded c', 'rtos', 'firmware', 'microcontroller', 'arm', 'i2c', 'spi', 'uart', 'can bus', 'jtag',
    'machine learning', 'tensorflow', 'pytorch', 'scikit-learn', 'pandas', 'numpy', 'data analysis',
    'agile', 'scrum', 'jira', 'project management', 'communication', 'problem solving',
    'selenium', 'jest', 'junit', 'qa', 'automation testing', 'manual testing'
];

// Helper: Escape Regex
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); 
}

// Helper: Extract logic (stays same as it doesn't touch DB)
const extractSkillsFromJobs = (jobs) => {
    const corpus = jobs.map(job => job.description?.toLowerCase() || '').join(' ');
    const skillFrequency = {};

    SKILL_CANDIDATES.forEach(skill => {
        const escapedSkill = escapeRegExp(skill);
        const skillRegex = new RegExp(`\\b${escapedSkill}\\b`, 'gi');
        const matches = corpus.match(skillRegex);
        if (matches) {
            skillFrequency[skill] = matches.length;
        }
    });

    return Object.keys(skillFrequency)
      .sort((a, b) => skillFrequency[b] - skillFrequency[a])
      .slice(0, 7);
};

const analyzeJobSkills = async (req, res) => {
    const { jobTitle } = req.body; 
    
    if (!jobTitle) {
      return res.status(400).json({ message: 'A job title is required for analysis.' });
    }
  
    try {
      const userId = req.user.id;
      
      // Sequelize: findByPk instead of findById
      const user = await User.findByPk(userId);
  
      if (!user || !user.skills || user.skills.length === 0) {
        return res.status(404).json({ message: 'Your skills are not yet available. Please upload your resume first.' });
      }
  
      // External API Call
      const adzunaJobs = await fetchJobsFromAdzuna(jobTitle, 'India');
      if (!adzunaJobs || adzunaJobs.length === 0) {
        return res.status(404).json({ message: `Could not find similar jobs for "${jobTitle}" to analyze.` });
      }
      
      const requiredSkills = extractSkillsFromJobs(adzunaJobs);
  
      if (requiredSkills.length === 0) {
        return res.status(404).json({ 
          message: `We couldn't identify any key technical skills for "${jobTitle}". Try a different title.` 
        });
      }
      
      const userSkillsLower = user.skills.map(s => s.toLowerCase());
      const skillsYouHave = requiredSkills.filter(s => userSkillsLower.includes(s));
      const skillsToLearnNames = requiredSkills.filter(s => !userSkillsLower.includes(s));
  
      // Parallel processing for speed
      const skillsToLearn = await Promise.all(
        skillsToLearnNames.map(async (skillName) => {
          // Safety: findLearningResources might fail, don't let it crash the whole loop
          let resources = [];
          try {
            resources = await findLearningResources(skillName);
          } catch (e) {
            console.error(`Resource fetch failed for ${skillName}`);
          }

          return {
            name: skillName,
            status: 'learning',
            proficiency: 15,
            category: 'Technical',
            icon: 'mdi-school',
            resources: resources,
          };
        })
      );
      
      const formattedSkillsYouHave = skillsYouHave.map(skillName => ({
          name: skillName,
          status: 'completed',
          proficiency: 80,
          category: 'Technical',
          icon: 'mdi-check-decagram',
      }));
      
      res.status(200).json({ skillsYouHave: formattedSkillsYouHave, skillsToLearn });
  
    } catch (error) {
      console.error("Error in analyzeJobSkills:", error);
      res.status(500).json({ message: 'Server error during skill analysis.' });
    }
};
  
const getAssessment = async (req, res) => {
    const { skill, jobTitle } = req.query;
    try {
        // AI services are notoriously unstable, added timeout/null check
        const questions = await generateAssessment(skill, jobTitle);
        
        if (!questions || questions.length === 0) {
            return res.status(500).json({ message: 'AI failed to generate questions. Please try again later.'})
        }
        res.status(200).json(questions);
    } catch (error) {
        console.error("Error in getAssessment:", error);
        res.status(500).json({ message: 'Failed to generate assessment. AI service might be down.' });
    }
};

module.exports = { analyzeJobSkills, getAssessment };