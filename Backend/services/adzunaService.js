const axios = require('axios');
require('dotenv').config();

const API_URL = 'https://api.adzuna.com/v1/api/jobs/in/search/1';

const fetchJobsFromAdzuna = async (what, where) => {
  // .trim() is ESSENTIAL to avoid hidden spaces in .env causing 400 errors
  const appId = process.env.ADZUNA_APP_ID?.trim();
  const appKey = process.env.ADZUNA_APP_KEY?.trim();

  if (!appId || !appKey) {
    console.error(' Adzuna Credentials missing in .env');
    return [];
  }

  // Clean the inputs for the URL
  const q = encodeURIComponent(what || 'Software Developer');
  let loc = '';

  // Only add 'where' to the URL if it's not "india" or empty
  if (where && where.toLowerCase() !== 'india' && where.trim() !== '') {
    loc = `&where=${encodeURIComponent(where.trim())}`;
  }

  // Manually construct the URL to match exactly what worked in your browser
  const manualUrl = `${API_URL}?app_id=${appId}&app_key=${appKey}&results_per_page=15&what=${q}${loc}&content-type=application/json`;

  try {
    console.log(`📡 Requesting Adzuna: ${manualUrl}`);
    
    const response = await axios.get(manualUrl, {
      headers: { 'Accept': 'application/json' }
    });

    if (response.data && response.data.results) {
      console.log(` Success! Received ${response.data.results.length} jobs.`);
      return response.data.results;
    }

    return [];
  } catch (error) {
    console.error(` Adzuna API Error [${error.response?.status || 'Network'}]:`, error.message);
    return [];
  }
};

module.exports = { fetchJobsFromAdzuna };