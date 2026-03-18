<template>
  <v-container v-if="isLoading" class="fill-height">
    <v-row align="center" justify="center">
      <v-progress-circular indeterminate size="64" color="primary"></v-progress-circular>
    </v-row>
  </v-container>

  <v-container v-else fluid class="pa-6 grey lighten-4 fill-height align-start">
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 font-weight-bold primary--text mb-2">
          Welcome back, {{ userData.fullName || 'User' }}!
        </h1>
        <p class="text-subtitle-1 grey--text text--darken-1">
          Here is what's happening with your placement prep today.
        </p>
      </v-col>

      <v-col v-for="(stat, i) in detailedStats" :key="i" cols="12" sm="6" md="4">
        <v-card class="rounded-lg elevation-2 pa-4" hover @click="navigateTo(stat.route)">
          <div class="d-flex align-center">
            <v-avatar color="primary lighten-4" size="48" class="mr-4">
              <v-icon color="primary">{{ getIcon(stat.title) }}</v-icon>
            </v-avatar>
            <div>
              <div class="text-caption grey--text font-weight-bold uppercase">
                {{ stat.title }}
              </div>
              <div class="text-h5 font-weight-black">
                {{ stat.value }}
              </div>
            </div>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" class="mt-4">
        <h2 class="text-h5 font-weight-bold mb-4">Quick Actions</h2>
        <v-row>
          <v-col v-for="(action, j) in quickActions" :key="j" cols="12" sm="3">
            <v-btn 
              block 
              large 
              color="white" 
              class="primary--text font-weight-bold rounded-pill elevation-1"
              @click="navigateTo(action.route)"
            >
              {{ action.title }}
            </v-btn>
          </v-col>
        </v-row>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import axios from 'axios'; 

const API_URL = 'http://localhost:5000/api';

export default {
  name: 'Dashboard',
  data() {
    return {
      isLoading: true,
      userData: {
        fullName: '',
        avatarUrl: ''
      },
      userProgress: {},
      detailedStats: [
        { title: 'Resume Score', value: 'N/A', route: '/resume' },
        { title: 'GD Sessions', value: 0, route: '/interview' },
        { title: 'Active Applications', value: 0, route: '/jobs' },
      ],
      quickActions: [
        { title: 'Mock Interview', route: '/interview' },
        { title: 'Browse Jobs', route: '/jobs' },
        { title: 'New Skill', route: '/skills' },
        { title: 'Resume', route: '/resume' }
      ]
    }
  },
  computed: {
    // Accessing token from our converted Vuex store
    token() {
      return this.$store.getters.token;
    }
  },
  async created() {
    await this.fetchDashboardData();
  },
  methods: {
    getIcon(title) {
      const icons = {
        'Resume Score': 'mdi-file-document-check',
        'GD Sessions': 'mdi-account-group',
        'Active Applications': 'mdi-briefcase-check'
      };
      return icons[title] || 'mdi-chart-line';
    },
    async fetchDashboardData() {
      if (!this.token) {
        this.$router.push('/auth');
        return;
      }

      this.isLoading = true;
      try {
        const response = await axios.get(`${API_URL}/dashboard`, {
          headers: { Authorization: `Bearer ${this.token}` }
        });

        const data = response.data;
        this.userData = data.userData;
        this.userProgress = data.userProgress;

        // Update stats
        this.$set(this.detailedStats[2], 'value', data.detailedStats.activeApplications);
        this.$set(this.detailedStats[0], 'value', data.detailedStats.resumeScore);
        this.$set(this.detailedStats[1], 'value', data.userProgress.gdSessionsDone);

      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        this.isLoading = false;
      }
    },
    navigateTo(route) {
      this.$router.push(route);
    }
  }
}
</script>