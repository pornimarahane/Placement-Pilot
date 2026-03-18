import axios from 'axios';
import store from '@/store'; // Import your Vuex store instance

const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api',
});


apiClient.interceptors.request.use(
  (config) => {
    // Accessing token from state
    const token = store.getters.token; 
    
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      store.dispatch('logout');
      // Redirect to your Auth page (check if your route is /auth or /)
      window.location.href = '/'; 
    }
    return Promise.reject(error);
  }
);

// Interceptor to attach the JWT Token to every request
apiClient.interceptors.request.use(
  (config) => {
    // In Vue 2/Vuex, we access the state directly from the imported store
    const token = store.state.token; 
    
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Optional: Add a response interceptor to handle 401 (Unauthorized) errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If token expires, log the user out and redirect
      store.dispatch('logout');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

export default apiClient;