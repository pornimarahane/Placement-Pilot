<template>
  <v-container fluid class="pa-6 grey lighten-5">
    <v-row v-if="!userSkills || userSkills.length === 0" justify="center" class="text-center mt-8">
      <v-col cols="12" md="6">
        <v-card elevation="5" class="pa-8 rounded-xl">
          <v-card-title class="text-h4 font-weight-bold primary--text mb-4 justify-center">
            Start Your Job Search
          </v-card-title>
          <v-card-subtitle class="text-body-1">
            Upload your resume to get personalized job recommendations based on your skills.
          </v-card-subtitle>
          
          <v-file-input
            v-model="resumeFile"
            label="Upload Resume (.pdf)"
            outlined
            prepend-icon="mdi-paperclip"
            accept=".pdf"
            class="my-6"
            :loading="isParsing"
            :disabled="isParsing"
          ></v-file-input>

          <v-btn
            x-large
            color="primary"
            depressed
            @click="parseResume"
            :disabled="!resumeFile || isParsing"
            :loading="isParsing"
            class="rounded-pill px-8"
          >
            <v-icon left>mdi-rocket-launch</v-icon>
            Parse & Find Jobs
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-else>
      <v-col cols="12" md="3">
        <v-card elevation="3" class="rounded-lg mb-4 overflow-hidden">
          <v-toolbar color="primary" dark flat dense>
            <v-icon left>mdi-filter-variant</v-icon>
            <v-toolbar-title class="text-subtitle-1 font-weight-bold">Search Filters</v-toolbar-title>
          </v-toolbar>
          
          <v-card-text class="pt-6">
            <v-text-field
              v-model="searchQuery.what"
              label="Job Role, Skills..."
              prepend-inner-icon="mdi-briefcase"
              outlined
              dense
            ></v-text-field>

            <v-text-field
              v-model="searchQuery.where"
              label="Location"
              prepend-inner-icon="mdi-map-marker"
              outlined
              dense
              class="mt-2"
            ></v-text-field>

            <v-btn
              block
              color="primary"
              class="mt-4 rounded-lg"
              depressed
              @click="fetchJobs"
              :loading="isLoadingJobs"
            >
              <v-icon left>mdi-magnify</v-icon>
              Search
            </v-btn>
          </v-card-text>
        </v-card>

        <v-card elevation="3" class="pa-4 text-center rounded-lg">
            <v-avatar color="primary lighten-4" size="64" class="mb-2">
                <v-icon color="primary" size="32">mdi-account</v-icon>
            </v-avatar>
            <p class="text-caption font-weight-bold grey--text text--darken-2 mb-0">{{ userEmail }}</p>
        </v-card>
      </v-col>

      <v-col cols="12" md="9">
        <v-row v-if="isLoadingJobs">
          <v-col v-for="n in 6" :key="n" cols="12" md="6" lg="4">
            <v-skeleton-loader type="article, actions"></v-skeleton-loader>
          </v-col>
        </v-row>
        
        <v-row v-else-if="jobs.length > 0">
          <v-col cols="12" md="6" lg="4" v-for="job in sortedJobs" :key="job.id">
            <v-card elevation="2" class="d-flex flex-column rounded-lg h-100">
              <v-card-text>
                <h3 class="text-h6 font-weight-bold mb-1 primary--text">{{ job.title }}</h3>
                <p class="text-subtitle-2 grey--text text--darken-1">{{ typeof job.company === 'object' ? job.company.display_name : job.company }}</p>
                
                <div class="mt-3">
                  <v-chip small :color="getFitScoreColor(job.fitScore)" dark label class="mr-2 mb-2">
                    <v-icon left x-small>mdi-target</v-icon>
                    {{ job.fitScore }}% Match
                  </v-chip>
                  <v-chip small label outlined class="mb-2">
                    <v-icon left x-small>mdi-map-marker</v-icon>
                    {{ job.location }}
                  </v-chip>
                </div>
                <p class="text-body-2 grey--text text--darken-3 mt-3">
                  {{ job.description ? job.description.substring(0, 100) + '...' : 'No description available' }}
                </p>
              </v-card-text>

              <v-spacer></v-spacer>

              <v-card-actions class="pa-4">
                  <v-btn block color="primary" depressed :href="job.applyUrl" target="_blank" @click="handleApplyClick(job.id)">
                    View & Apply
                  </v-btn>
              </v-card-actions>

              <v-expand-transition>
                  <div v-if="recentlyViewedJobs.has(job.id) && !appliedJobs.has(job.id)">
                    <v-sheet color="blue lighten-5" class="pa-3 text-center">
                        <p class="text-caption mb-2">Did you apply for this?</p>
                        <v-btn 
  x-small 
  color="success" 
  depressed 
  @click.stop.prevent="trackApplication(job)"
  style="z-index: 10;"
>
  Yes, I Applied
</v-btn>
                    </v-sheet>
                  </div>
              </v-expand-transition>

              <v-sheet v-if="appliedJobs.has(job.id)" color="green lighten-5" class="pa-2 text-center success--text text-caption font-weight-bold">
                <v-icon small color="success">mdi-check-circle</v-icon>
                Application Tracked
              </v-sheet>
            </v-card>
          </v-col>
        </v-row>
        
        <v-row v-else class="mt-8">
           <v-col cols="12" class="text-center">
             <v-icon size="80" color="grey lighten-1">mdi-briefcase-search-outline</v-icon>
             <h3 class="text-h5 mt-4 grey--text text--darken-1">No jobs found</h3>
             <p class="grey--text">Try adjusting your filters or skills.</p>
           </v-col>
        </v-row>
      </v-col>
    </v-row>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" bottom right timeout="3000">
      {{ snackbar.text }}
      <template v-slot:action="{ attrs }">
        <v-btn text v-bind="attrs" @click="snackbar.show = false">Close</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script>
import api from '@/services/api'; 

export default {
  name: 'JobDiscovery',
  data() {
    return {
      resumeFile: null,
      isParsing: false,
      isLoadingJobs: false,
      searchQuery: { what: '', where: '' },
      jobs: [],
      recentlyViewedJobs: new Set(),
      appliedJobs: new Set(),
      snackbar: { show: false, text: '', color: 'success' },
    }
  },
  computed: {
    userSkills() {
      return this.$store.state.user?.skills || [];
    },
    userEmail() {
      return this.$store.state.user?.email || '';
    },
    sortedJobs() {
      return [...this.jobs].sort((a, b) => b.fitScore - a.fitScore);
    }
  },
  methods: {
    showSnackbar(text, color = 'success') {
        this.snackbar.text = text;
        this.snackbar.color = color;
        this.snackbar.show = true;
    },
    async parseResume() {
      if (!this.resumeFile) return;
      this.isParsing = true;
      const formData = new FormData();
      formData.append('resume', this.resumeFile);
      try {
        const response = await api.post('/user/upload-resume', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        
        this.$store.dispatch('updateUser', response.data.user);
        this.showSnackbar(response.data.message);
        
        if (this.userSkills.length > 0) {
          this.searchQuery.what = this.userSkills.slice(0, 2).join(' ');
          this.searchQuery.where = 'India';
          await this.fetchJobs();
        }
      } catch (error) {
        this.showSnackbar(error.response?.data?.message || 'Failed to parse resume.', 'error');
      } finally {
        this.isParsing = false; 
      }
    },
    async fetchJobs() {
        if (!this.searchQuery.what || !this.searchQuery.where) {
            this.showSnackbar('Provide job role and location.', 'warning');
            return;
        }
        this.isLoadingJobs = true;
        this.jobs = [];
        try {
            const response = await api.get('/jobs/search', {
                params: this.searchQuery
            });
            this.jobs = response.data;
        } catch (error) {
            this.showSnackbar('Failed to fetch jobs.', 'error');
        } finally {
            this.isLoadingJobs = false;
        }
    },
    handleApplyClick(jobId) {
      this.recentlyViewedJobs.add(jobId);
      this.recentlyViewedJobs = new Set(this.recentlyViewedJobs); 
    },
    async trackApplication(job) {
  // EMERGENCY CHECK: If you don't see this alert, the button isn't being clicked!
  window.alert("Button Clicked for: " + job.title);

  try {
    const companyName = typeof job.company === 'object' 
      ? job.company.display_name 
      : job.company;

    const response = await api.post('/user/track-application', {
      jobId: String(job.id), // Ensure string format for Postgres
      title: job.title,
      company: companyName
    });

    console.log("Success:", response.data);
    
    // Reactivity fix
    this.appliedJobs.add(job.id);
    this.appliedJobs = new Set(this.appliedJobs); 
    
    this.showSnackbar(`Applied for ${job.title}!`);
  } catch (error) {
    console.error("API Error:", error.response?.data || error.message);
    this.showSnackbar('Server rejected the application.', 'error');
  }
},
    getFitScoreColor(score) {
      if (score >= 85) return 'success'
      if (score >= 70) return 'info'
      if (score >= 50) return 'warning'
      return 'grey darken-1'
    }
  },
  created() {
    if (this.userSkills.length > 0) {
      this.searchQuery.what = this.userSkills.slice(0, 2).join(' ');
      this.searchQuery.where = 'India';
      this.fetchJobs();
    }
  }
}
</script>