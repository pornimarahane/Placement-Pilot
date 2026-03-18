const axios = require('axios');
require('dotenv').config();

const YOUTUBE_API_URL = 'https://www.googleapis.com/youtube/v3/search';


const findLearningResources = async (skill) => {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    console.warn('  YOUTUBE_API_KEY missing in .env. Learning resources will be empty.');
    return [];
  }

  try {
    console.log(` Fetching YouTube resources for: ${skill}`);

    const response = await axios.get(YOUTUBE_API_URL, {
      params: {
        part: 'snippet',
        q: `${skill} tutorial for beginners crash course`,
        key: apiKey,
        type: 'video',
        maxResults: 3,
        relevanceLanguage: 'en',
        videoEmbeddable: 'true' 
      },
    });

    // Check if we actually got items back
    if (!response.data.items || response.data.items.length === 0) {
      console.log(` No videos found for: ${skill}`);
      return [];
    }

    return response.data.items.map(item => ({
      id: item.id.videoId,
      title: item.snippet.title,
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      thumbnail: item.snippet.thumbnails.high.url,
      type: 'Video',
      difficulty: 'Beginner', 
      duration: '45 mins'
    }));

  } catch (error) {
    // Better error handling for API Quota limits (common during demos)
    const errorMsg = error.response?.data?.error?.message || error.message;
    console.error(' YouTube API Error:', errorMsg);
    
    // Fallback: If API fails, return an empty array instead of throwing a server error
    return [];
  }
};

module.exports = { findLearningResources };