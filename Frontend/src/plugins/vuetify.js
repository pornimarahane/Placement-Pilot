import Vue from 'vue';
import Vuetify from 'vuetify';
import 'vuetify/dist/vuetify.min.css';
import '@mdi/font/css/materialdesignicons.css';

Vue.use(Vuetify);

export default new Vuetify({
  theme: {
    options: {
      customProperties: true, // This allows you to use these colors in your CSS as var(--v-primary-base)
    },
    themes: {
      light: {
        primary: '#90CAF9',    // Soft Blue (Professional & Trustworthy)
        secondary: '#B388FF',  // Soft Purple (Interactive elements)
        accent: '#80CBC4',     // Teal (Great for "Success" or "Apply" buttons)
        error: '#FF5252',      // Red (From your list - standard for errors)
        info: '#D1C4E9',       // Deep Lavender (For tooltips/notices)
        success: '#A5D6A7',    // Pale Green (For "Completed" states)
        warning: '#FFD180',    // Light Orange (For warnings/pending)
        
        // Background/Surface colors from your list
        anchor: '#90A4AE',     // Blue Grey for links
        background: '#E0E0E0'  // Light Grey for page background
      },
    },
  },
});