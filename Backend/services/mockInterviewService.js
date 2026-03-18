const { AppliedJob } = require('../models'); // Import from models/index.js
const { commonQuestions, technicalQuestions } = require('../data/InterviewmockData'); 

/**
 * Fetches jobs applied by the user to populate the Interview dropdown.
 * @param {string} userId 
 * @returns {Promise<Array>} 
 */
const getAppliedJobs = async (userId) => {
    try {
        // Sequelize version of .find().select('title')
        return await AppliedJob.findAll({
            where: { userId: userId },
            attributes: ['title', 'id'] // We include 'id' because Postgres uses it as the primary key
        });
    } catch (error) {
        console.error("Error in getAppliedJobs Service:", error);
        throw error;
    }
};

/**
 * Retrieves categorized questions based on the role.
 * This part is logic-heavy and doesn't touch the DB, so it remains stable.
 * @param {string} role - The selected job role.
 * @returns {Object|null}
 */
const getInterviewQuestions = (role) => {
    // Normalizing role to lowercase to avoid matching errors
    const normalizedRole = role ? role.toLowerCase() : '';
    
    // Look for technical questions; fallback to empty array if role doesn't exist in data
    const tech = technicalQuestions[normalizedRole] || technicalQuestions[role] || [];
  
    if (tech.length === 0 && !commonQuestions.behavioural) {
        return null;
    }

    return {
        technical: tech,
        behavioural: commonQuestions.behavioural || [],
        hr: commonQuestions.hr || []
    };
};

module.exports = { getAppliedJobs, getInterviewQuestions };