import Vue from 'vue';
import App from './App.vue';
import router from './router';
import store from './store'; 
import vuetify from './plugins/vuetify';
import axios from 'axios'; 

Vue.config.productionTip = false;

// --- PERSISTENCE LOGIC ---
const token = localStorage.getItem('token');
if (token) {
  // Set the default Authorization header for all backend calls
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

new Vue({
  router,
  store,
  vuetify,
  render: h => h(App)
}).$mount('#app');