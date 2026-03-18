
const JOB_ROLES_SKILLS = {
  "Full Stack Developer (Vue/Node)": ["javascript", "vue", "node.js", "express", "postgresql", "html", "css", "git", "api"],
  "Frontend Developer": ["javascript", "react", "vue", "html", "css", "vuetify", "tailwind", "git"],
  "Backend Developer": ["node.js", "express", "postgresql", "mongodb", "sql", "api", "rest", "docker"],
  "Data Analyst": ["sql", "python", "excel", "tableau", "statistics", "data visualization"],
  "Software Tester (QA)": ["qa", "selenium", "cypress", "jest", "jira", "manual testing", "api testing"],
  "Java Developer": ["java", "spring boot", "hibernate", "sql", "maven", "rest", "junit"],
  "DevOps Engineer": ["aws", "docker", "kubernetes", "ci/cd", "terraform", "linux", "jenkins"],
  "Cybersecurity Analyst": ["linux", "networking", "wireshark", "pentesting", "owasp", "security"]
};

/**
 * Analyzes the skills extracted from the resume against target job roles.
 * @param {string[]} userSkills - The array of skills parsed from the PDF.
 * @returns {Array<Object>} 
 */
const analyzeResumeSkills = (userSkills) => {
  
  const skillsArray = Array.isArray(userSkills) ? userSkills : [];
  const userSkillsLower = skillsArray.map(skill => skill.toLowerCase());
  
  const analysisResults = [];

  for (const role in JOB_ROLES_SKILLS) {
    const requiredSkills = JOB_ROLES_SKILLS[role];
    
    // Find which skills match the user's profile
    const matchingSkills = requiredSkills.filter(reqSkill => 
      userSkillsLower.includes(reqSkill.toLowerCase())
    );
    
    // Find which skills the student needs to learn
    const lackingSkills = requiredSkills.filter(reqSkill => 
      !userSkillsLower.includes(reqSkill.toLowerCase())
    );
    
    // Calculate the percentage score for the role
    const matchPercentage = Math.round((matchingSkills.length / requiredSkills.length) * 100);

    analysisResults.push({
      role,
      matchPercentage,
      lackingSkills,
      matchingCount: matchingSkills.length,
      totalRequired: requiredSkills.length
    });
  }

  // Sort the results: Roles with the highest match percentage appear first
  return analysisResults.sort((a, b) => b.matchPercentage - a.matchPercentage);
};

module.exports = { analyzeResumeSkills };