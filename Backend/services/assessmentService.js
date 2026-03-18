const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

// Fallback data in case the AI is down or the API key is invalid
const { mockAssessments } = require('./mockData.js');

const API_KEY = process.env.GEMINI_API_KEY;

// Initialize the Gemini AI
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }); 

/**
 * Cleans the AI's raw text response to extract a valid JSON string.
 */
const cleanJsonString = (rawText) => {
    try {
        const cleaned = rawText.replace(/```json|```/gi, '').trim();
        return cleaned;
    } catch (e) {
        return rawText;
    }
};


const generateAssessment = async (skill, jobTitle) => {
    const prompt = `
        Generate exactly 5 multiple-choice questions to assess proficiency in "${skill}" for a "${jobTitle}" role.
        Return ONLY a valid JSON array of objects. No intro text, no markdown, no explanations.
        Each object:
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctAnswer": "string (must match one of the options)"
        }
    `;

    try {
        console.log(` AI Request: Generating assessment for skill: [${skill}]`);
        
        // Check for valid API key before calling
        if (!API_KEY || API_KEY === 'your_api_key_here') {
            throw new Error('Invalid API Key');
        }

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const rawText = response.text();
        const jsonString = cleanJsonString(rawText);
        
        const questions = JSON.parse(jsonString);

        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error('AI returned empty or invalid data format.');
        }

        return questions.slice(0, 5);

    } catch (error) {
        console.warn(` Gemini API failed/unavailable: Using local mock data for [${skill}]`);
        
        const skillKey = skill.toLowerCase();
        
        // Search for skill in mock data or return a generic set
        if (mockAssessments[skillKey]) {
            return mockAssessments[skillKey].slice(0, 5);
        } else {
            console.error(` No fallback data found for: ${skillKey}`);
            return [];
        }
    }
};

module.exports = { generateAssessment };