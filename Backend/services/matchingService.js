
const calculateSkillScore = (userSkills, jobDescription) => {
    // Safety check: handle null, undefined, or empty skills
    if (!userSkills || !Array.isArray(userSkills) || userSkills.length === 0 || !jobDescription) {
        return 0;
    }

    const descriptionText = jobDescription.toLowerCase();
    let matchedSkills = 0;

    userSkills.forEach(skill => {
        // We use a simple includes check, but we could upgrade this to Regex for better accuracy
        if (descriptionText.includes(skill.toLowerCase())) {
            matchedSkills++;
        }
    });

    
    return (matchedSkills / userSkills.length) * 100;
};


const getUserExperienceLevel = (experienceText) => {
    if (!experienceText || typeof experienceText !== 'string') return 1; // Default: Junior
    
    const textLength = experienceText.length;
    if (textLength > 500) return 3; // Senior
    if (textLength > 150) return 2; // Mid-level
    return 1; // Junior
};


const getJobExperienceLevel = (jobTitle, jobDescription) => {
    const text = `${jobTitle?.toLowerCase() || ''} ${jobDescription?.toLowerCase() || ''}`;
    const seniorKeywords = ['senior', 'sr.', 'lead', 'principal', 'manager', 'specialist'];
    const midKeywords = ['mid-level', 'intermediate', '2+ years', '3+ years', '4+ years', '5+ years'];
    
    if (seniorKeywords.some(kw => text.includes(kw))) return 3;
    if (midKeywords.some(kw => text.includes(kw))) return 2;
    return 1; // Default to Entry-Level
};

const calculateExperienceScore = (userExperience, jobTitle, jobDescription) => {
    const userLevel = getUserExperienceLevel(userExperience);
    const jobLevel = getJobExperienceLevel(jobTitle, jobDescription);

    if (userLevel >= jobLevel) return 100; // Fully qualified or overqualified
    if (userLevel === jobLevel - 1) return 50; // One level below (potential fit)
    return 0; // Too large a gap
};


const calculateEnhancedFitScore = (user, job) => {
    // If either user or job data is missing, we can't calculate a score
    if (!user || !job) return 0;

    // Define weights: Skills are usually more important for campus placements (70%)
    const SKILL_WEIGHT = 0.7; 
    const EXPERIENCE_WEIGHT = 0.3; 

    // Extract fields safely
    const skills = user.skills || [];
    const experienceText = user.experience || "";
    const jobTitle = job.title || "";
    const jobDescription = job.description || "";

    const skillScore = calculateSkillScore(skills, jobDescription);
    const experienceScore = calculateExperienceScore(experienceText, jobTitle, jobDescription);
    
    // Weighted Average
    const finalScore = (skillScore * SKILL_WEIGHT) + (experienceScore * EXPERIENCE_WEIGHT);

    // Ensure we don't exceed 100 and return a rounded integer
    return Math.min(100, Math.round(finalScore));
};

module.exports = { calculateEnhancedFitScore };