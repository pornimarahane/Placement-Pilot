import Vue from 'vue';
import Vuex from 'vuex';
import axios from 'axios';
import router from '@/router';

Vue.use(Vuex);

const API_URL = 'http://localhost:5000/api/auth';

// Helper to set Axios header automatically
const setAuthHeader = (token) => {
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }
};

export default new Vuex.Store({
  state: {
    user: (() => {
      try {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
      } catch (e) { return null; }
    })(),
    token: localStorage.getItem('token') || null, // Storing token separately is cleaner
  },

  getters: {
    isLoggedIn: (state) => !!state.token,
    token: (state) => state.token,
    user: (state) => state.user,
    userId: (state) => state.user?.id, 
    userRole: (state) => state.user?.role || 'student',
    // Added collegeId getter - CRUCIAL for the Job Discovery issue
    collegeId: (state) => state.user?.collegeId || null,
  },

  mutations: {
    SET_AUTH(state, { user, token }) {
      state.user = user;
      state.token = token;
      
      if (token) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        setAuthHeader(token);
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setAuthHeader(null);
      }
    },
    UPDATE_USER_DATA(state, updatedData) {
      if (state.user) {
        state.user = { ...state.user, ...updatedData };
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    CLEAR_AUTH(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setAuthHeader(null);
    }
  },

  actions: {
    async login({ commit }, credentials) {
      try {
        const response = await axios.post(`${API_URL}/login`, credentials);
        if (response.data && response.data.token) {
          // Pass both user and token to mutation
          commit('SET_AUTH', { 
            user: response.data.user || response.data, 
            token: response.data.token 
          });
          return response.data;
        }
        throw new Error('Invalid response');
      } catch (error) {
        console.error('Login Error:', error.response?.data || error.message);
        throw error;
      }
    },

    async signup({ commit }, userData) {
      try {
        const response = await axios.post(`${API_URL}/signup`, userData);
        if (response.data && response.data.token) {
          commit('SET_AUTH', { 
            user: response.data.user || response.data, 
            token: response.data.token 
          });
          return response.data;
        }
        throw new Error('Invalid response');
      } catch (error) {
        console.error('Signup Error:', error.response?.data || error.message);
        throw error;
      }
    },

    // When a student joins a college, call this to update their collegeId in the store
    updateUser({ commit }, updatedData) {
      commit('UPDATE_USER_DATA', updatedData);
    },

    logout({ commit }) {
      commit('CLEAR_AUTH');
      if (router.currentRoute.path !== '/') {
        router.push('/');
      }
    }
  }
});