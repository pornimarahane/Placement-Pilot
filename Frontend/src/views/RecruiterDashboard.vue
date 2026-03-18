<template>
  <v-container class="py-8 grey lighten-5">
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 font-weight-bold primary--text mb-2">Recruiter Dashboard</h1>
        <p class="text-subtitle-1 grey--text">Manage your job postings and track applicants here.</p>
      </v-col>
    </v-row>

    <v-row class="mt-6">
      <v-col cols="12">
        <v-card elevation="2" class="rounded-lg">
          <v-toolbar flat color="white">
            <v-toolbar-title class="font-weight-bold">Recent Job Applicants</v-toolbar-title>
          </v-toolbar>
          <v-divider></v-divider>
          <v-data-table :headers="applicantHeaders" :items="applicants" :loading="loading">
            <template v-slot:[`item.user.name`]="{ item }">
              <div class="font-weight-bold">{{ item.user ? item.user.name : 'Unknown' }}</div>
              <div class="text-caption">{{ item.user ? item.user.email : '' }}</div>
            </template>
            <template v-slot:[`item.action`]="{ item }">
              <v-btn icon color="primary" @click="viewDetail(item)">
                <v-icon>mdi-eye</v-icon>
              </v-btn>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="detailDialog" max-width="750px">
      <v-card class="pa-6 rounded-xl" v-if="selectedApplicant">
        <v-card-title class="headline primary--text font-weight-bold d-flex justify-space-between">
          Applicant Full Profile
          <v-btn icon @click="detailDialog = false"><v-icon>mdi-close</v-icon></v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="mt-6">
          <v-row>
            <v-col cols="12" md="5" class="text-center">
              <v-avatar size="120" color="primary lighten-4" class="mb-4">
                <v-icon size="64" color="primary">mdi-account</v-icon>
              </v-avatar>
              <h3 class="text-h5 font-weight-bold">{{ selectedApplicant.user?.name }}</h3>
              <v-btn color="error" block depressed rounded class="mt-6"
                :href="'http://localhost:5000/' + selectedApplicant.resumePath" target="_blank">
                <v-icon left>mdi-file-pdf</v-icon> View Resume PDF
              </v-btn>
            </v-col>
            
            <v-col cols="12" md="7">
              <h4 class="text-subtitle-1 font-weight-bold mb-3">Academic Details</h4>
              <v-card outlined class="pa-4 rounded-lg grey lighten-5">
                <div class="d-flex justify-space-between mb-3">
                  <span class="grey--text">10th Percentage:</span>
                  <span class="font-weight-bold">{{ selectedApplicant.tenthMarks }}%</span>
                </div>
                <div class="d-flex justify-space-between mb-2">
  <span class="grey--text">12th / Diploma %:</span>
  <span class="font-weight-bold">{{ selectedApplicant?.twelfthMarks || '0' }}%</span>
</div>
                <div class="d-flex justify-space-between pt-2 border-top">
                  <span class="grey--text">Current CGPA:</span>
                  <span class="primary--text font-weight-bold text-h5">{{ selectedApplicant.cgpa }}</span>
                </div>
              </v-card>
              
              <h4 class="text-subtitle-1 font-weight-bold mt-6 mb-2">Application Context</h4>
              <p class="mb-1"><strong>Applying For:</strong> {{ selectedApplicant.title }}</p>
              <p><strong>Company:</strong> {{ selectedApplicant.company }}</p>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
import axios from 'axios';
export default {
  data: () => ({
    loading: false,
    detailDialog: false,
    selectedApplicant: null,
    jobs: [],
    applicants: [],
    applicantHeaders: [
      { text: 'Student', value: 'user.name' },
      { text: 'Job Applied', value: 'title' },
      { text: 'Action', value: 'action', sortable: false }
    ]
  }),
  computed: { token() { return this.$store.getters.token; } },
  mounted() { this.fetchDashboardData(); },
  methods: {
    async fetchDashboardData() {
      this.loading = true;
      try {
        const [jobsRes, appsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/jobsr/my-jobs', { headers: { Authorization: `Bearer ${this.token}` } }),
          axios.get('http://localhost:5000/api/jobsr/all-applicants', { headers: { Authorization: `Bearer ${this.token}` } })
        ]);
        this.jobs = jobsRes.data;
        this.applicants = appsRes.data;
      } catch (err) { console.error(err); } finally { this.loading = false; }
    },
    viewDetail(item) {
      this.selectedApplicant = item;
      this.detailDialog = true;
    }
  }
}
</script>