<template>
  <v-container fluid class="grey lighten-4 fill-height pa-6">
    <v-fade-transition mode="out-in">
      <div v-if="currentSection === 'dashboard'" :key="'dashboard'" style="width: 100%">
        <v-card class="pa-8 rounded-xl elevation-3 mb-6 white">
          <v-row align="center">
            <v-col cols="12" md="8">
              <h2 class="text-h3 font-weight-black primary--text mb-2">Welcome, {{ userName }}</h2>
              <p class="text-h6 grey--text text--darken-1 font-weight-regular">College Administrator Portal</p>
            </v-col>
            <v-col cols="12" md="4" class="text-center">
              <v-icon size="100" color="primary lighten-4">mdi-school-outline</v-icon>
            </v-col>
          </v-row>
          
          <v-divider class="my-6"></v-divider>
          
          <div v-if="!collegeData" class="text-center py-6">
            <h3 class="text-h5 mb-4">Finalize your Registration</h3>
            <v-text-field 
              v-model="collegeName" 
              label="Full College Name" 
              outlined 
              shaped
              class="mx-auto" 
              style="max-width: 500px"
              placeholder="e.g. Nagpur Institute of Technology"
            ></v-text-field>
            <v-btn 
              color="primary" 
              x-large 
              rounded 
              depressed 
              @click="registerCollege" 
              :loading="loading"
            >
              <v-icon left>mdi-plus-circle</v-icon>
              Register & Generate Code
            </v-btn>
          </div>

          <div v-else class="text-center py-6">
            <p class="text-subtitle-1 mb-2 font-weight-medium">Your Exclusive Student Invite Code:</p>
            <v-chip 
              color="primary" 
              label 
              outlined 
              class="text-h2 pa-10 font-weight-black elevation-2 mb-4" 
              style="height: auto; border-width: 3px !important;"
            >
              {{ collegeData.collegeCode }}
            </v-chip>
            <p class="grey--text text--darken-1 mt-4">
              <v-icon small color="grey">mdi-information</v-icon>
              Share this code with your students to link them to this placement portal.
            </p>
          </div>
        </v-card>
      </div>

      <div v-else-if="currentSection === 'campus-drives'" :key="'campus'" style="width: 100%">
        <v-card class="rounded-xl elevation-3 overflow-hidden">
          <v-toolbar flat color="primary" dark>
            <v-icon left>mdi-domain</v-icon>
            <v-toolbar-title class="font-weight-bold">Active Campus Placement Drives</v-toolbar-title>
          </v-toolbar>
          <v-data-table 
            :headers="jobHeaders" 
            :items="campusJobs" 
            :loading="tableLoading"
            class="pa-4"
          >
            <template v-slot:[`item.status`]="{ item }">
              <v-chip :color="item.status === 'open' ? 'green' : 'red'" dark x-small font-weight-bold>
                {{ item.status.toUpperCase() }}
              </v-chip>
            </template>
            <template v-slot:[`item.salary`]="{ item }">
              <span class="font-weight-bold success--text">{{ item.salary || 'Negotiable' }}</span>
            </template>
          </v-data-table>
        </v-card>
      </div>

      <div v-else-if="currentSection === 'students'" :key="'students'" style="width: 100%">
        <v-card class="rounded-xl elevation-3 overflow-hidden">
          <v-toolbar flat color="secondary" dark>
            <v-icon left>mdi-account-group</v-icon>
            <v-toolbar-title class="font-weight-bold">Student Applications & Management</v-toolbar-title>
          </v-toolbar>
          <v-data-table 
            :headers="applicantHeaders" 
            :items="applications" 
            :loading="tableLoading"
            class="pa-4"
          >
            <template v-slot:[`item.date`]="{ item }">
              <v-icon small left color="grey">mdi-calendar</v-icon>
              {{ item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'N/A' }}
            </template>
          </v-data-table>
        </v-card>
      </div>

      <div v-else-if="currentSection === 'reports'" :key="'reports'" style="width: 100%">
        <v-card class="rounded-xl elevation-3 pa-10 text-center white">
          <v-icon size="100" color="success lighten-4">mdi-file-chart-outline</v-icon>
          <h3 class="text-h4 font-weight-bold my-4">Placement Intelligence Report</h3>
          <p class="text-h6 grey--text mb-8">Download the full audit trail of placements, applications, and recruiter activity.</p>
          <v-btn 
            color="success" 
            x-large 
            rounded 
            depressed 
            class="px-10"
            @click="safeDownloadCSV" 
            :loading="downloading"
          >
            <v-icon left size="28">mdi-file-excel</v-icon>
            Generate & Download CSV
          </v-btn>
        </v-card>
      </div>
    </v-fade-transition>
  </v-container>
</template>

<script>
import axios from 'axios';

export default {
  name: 'CollegeAdminDashboard',
  data: () => ({
    collegeName: '',
    collegeData: null,
    loading: false,
    tableLoading: false,
    downloading: false,
    campusJobs: [],
    applications: [],
    jobHeaders: [
      { text: 'Company', value: 'company', class: 'font-weight-bold' },
      { text: 'Job Title', value: 'title' },
      { text: 'Salary (LPA)', value: 'salary' },
      { text: 'Status', value: 'status', align: 'center' }
    ],
    
applicantHeaders: [
  { text: 'Student Name', value: 'user.name' },
  { text: 'Company', value: 'company' },
  { text: '10th %', value: 'tenthMarks' },
  { text: '12th/Dip %', value: 'twelfthMarks' }, 
  { text: 'CGPA', value: 'cgpa' }
]
  }),
  computed: {
    userName() { return this.$store.state.user?.name || 'Admin'; },
    userToken() { return this.$store.getters.token; },
    currentSection() {
      const path = this.$route.path;
      if (path.includes('students')) return 'students';
      if (path.includes('campus-drives')) return 'campus-drives';
      if (path.includes('reports')) return 'reports';
      return 'dashboard';
    }
  },
  async mounted() {
    await this.fetchMyCollege();
    this.fetchData();
  },
  methods: {
    async fetchMyCollege() {
      if (!this.userToken) return;
      try {
        const res = await axios.get('http://localhost:5000/api/college/my-college', {
          headers: { Authorization: `Bearer ${this.userToken}` }
        });
        this.collegeData = res.data;
      } catch (err) { console.log("No college yet"); }
    },
    async fetchData() {
      if (!this.userToken) return;
      this.tableLoading = true;
      try {
        const res = await axios.get('http://localhost:5000/api/college/admin-campus-drive', {
          headers: { Authorization: `Bearer ${this.userToken}` }
        });
        this.campusJobs = res.data.jobs || [];
        this.applications = res.data.applications || [];
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally { this.tableLoading = false; }
    },
    async registerCollege() {
      if (!this.collegeName || !this.userToken) return;
      this.loading = true;
      try {
        const res = await axios.post('http://localhost:5000/api/college/register-college', 
          { collegeName: this.collegeName },
          { headers: { Authorization: `Bearer ${this.userToken}` }}
        );
        // Backend returns { college: { ... } }
        this.collegeData = res.data.college;
        // Optional: Trigger global state update if you have it
        if (this.$store.dispatch) {
            this.$store.dispatch('updateUser', { collegeId: this.collegeData._id });
        }
        await this.fetchData();
      } catch (err) {
        alert("Registration failed. Please try again.");
      } finally { this.loading = false; }
    },
    async safeDownloadCSV() {
      if (!this.userToken) return;
      this.downloading = true;
      try {
        const response = await axios.get('http://localhost:5000/api/college/download-report', {
          headers: { Authorization: `Bearer ${this.userToken}` },
          responseType: 'blob' 
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Placement_Report_${new Date().toLocaleDateString()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (e) {
        alert("No application data found to export.");
      } finally { this.downloading = false; }
    }
  }
}
</script>