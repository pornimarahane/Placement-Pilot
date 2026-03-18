<template>
  <v-container fluid class="pa-6 grey lighten-4 fill-height">
    <v-row>
      <v-col cols="12">
        <h2 class="text-h4 font-weight-bold primary--text mb-2">Campus Placement Drives</h2>
        <p class="text-subtitle-1">Exclusive jobs for students of {{ collegeName }}</p>
        <v-divider class="mb-6"></v-divider>
      </v-col>

      <v-col v-if="loading" cols="12" class="text-center">
        <v-progress-circular indeterminate color="primary"></v-progress-circular>
      </v-col>

      <v-col v-else-if="jobs.length === 0" cols="12" class="text-center">
        <v-alert type="info" outlined class="rounded-lg">
          No active campus drives for your college yet.
        </v-alert>
      </v-col>

      <v-col v-for="job in jobs" :key="job.id" cols="12" md="4">
        <v-card class="rounded-lg elevation-2 fill-height d-flex flex-column" outlined>
          <v-card-title class="primary--text font-weight-bold">{{ job.title }}</v-card-title>
          <v-card-subtitle class="font-weight-medium pb-0">{{ job.company }}</v-card-subtitle>
          
          <v-card-text class="flex-grow-1">
            <div class="mb-2 mt-2"><v-icon small color="grey">mdi-map-marker</v-icon> {{ job.location }}</div>
            <div class="mb-2"><v-icon small color="grey">mdi-currency-inr</v-icon> {{ job.salary }}</div>
            <div class="text-caption grey--text mb-1">Requirements:</div>
            <v-chip-group>
              <v-chip v-for="skill in (Array.isArray(job.requirements) ? job.requirements : [])" :key="skill" x-small color="primary" outlined>
                {{ skill }}
              </v-chip>
            </v-chip-group>
          </v-card-text>

          <v-divider></v-divider>
          <v-card-actions>
            <v-btn color="primary" block depressed class="rounded-lg" @click="applyToCampusJob(job)">
              Apply Now
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="applyDialog" max-width="500px" persistent>
      <v-card class="rounded-xl pa-4">
        <v-card-title class="headline primary--text font-weight-bold">
          Complete Your Application
        </v-card-title>
        <v-card-text>
          <p class="mb-4">Applying for: <strong>{{ selectedJob?.title }}</strong> at {{ selectedJob?.company }}</p>
          <v-form ref="applyForm">
            <v-text-field v-model="applyData.tenthMarks" label="10th %" outlined dense suffix="%"></v-text-field>

            <v-radio-group v-model="applyData.qualificationType" row mandatory class="mt-0">
              <v-radio label="12th (HSC)" value="HSC"></v-radio>
              <v-radio label="Diploma" value="Diploma"></v-radio>
            </v-radio-group>

            <v-text-field 
              v-model="applyData.hscDiplomaMarks" 
              :label="applyData.qualificationType === 'HSC' ? '12th Percentage' : 'Diploma Percentage'" 
              outlined 
              dense 
              suffix="%"
            ></v-text-field>

            <v-text-field v-model="applyData.cgpa" label="Current CGPA" outlined dense></v-text-field>
            
            <v-file-input
              label="Upload Resume (PDF)"
              outlined
              dense
              prepend-icon="mdi-file-pdf"
              accept=".pdf"
              @change="handleFileUpload"
            ></v-file-input>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="applyDialog = false">Cancel</v-btn>
          <v-btn color="primary" depressed class="px-6 rounded-lg" :loading="applying" @click="submitApplication">
            Submit Application
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
import axios from 'axios';
export default {
  data: () => ({ 
    jobs: [], 
    loading: false,
    applying: false,
    applyDialog: false,
    selectedJob: null,
    resumeFile: null,
    applyData: {
      tenthMarks: '',
      qualificationType: 'HSC', // Default value
      hscDiplomaMarks: '',
      cgpa: '',
    }
  }),
  computed: {
    collegeName() { return this.$store.getters.user?.collegeName || 'your college'; },
    token() { return this.$store.getters.token; }
  },
  mounted() {
    this.fetchDrives();
  },
  methods: {
    handleFileUpload(file) {
      this.resumeFile = file;
    },
    async fetchDrives() {
      this.loading = true;
      try {
        const res = await axios.get('http://localhost:5000/api/jobs/discovery', {
          headers: { Authorization: `Bearer ${this.token}` }
        });
        this.jobs = res.data.type === 'college' ? res.data.jobs : res.data;
      } catch (err) {
        console.error("Fetch Error:", err);
      } finally {
        this.loading = false;
      }
    },
    applyToCampusJob(job) {
      this.selectedJob = job;
      this.applyDialog = true;
    },
    async submitApplication() {
      if (!this.resumeFile) return alert("Please upload your resume PDF.");
      
      this.applying = true;
      try {
        const formData = new FormData();
        formData.append('jobId', this.selectedJob.id);
        formData.append('tenthMarks', this.applyData.tenthMarks);
        formData.append('qualificationType', this.applyData.qualificationType);
        formData.append('hscDiplomaMarks', this.applyData.hscDiplomaMarks);
        formData.append('cgpa', this.applyData.cgpa);
        formData.append('resume', this.resumeFile);

        await axios.post('http://localhost:5000/api/user/apply-campus', formData, {
          headers: { 
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
        
        alert("Success! Your application is sent to the Recruiter and Admin.");
        this.applyDialog = false;
        // Reset local data
        this.applyData = { tenthMarks: '', qualificationType: 'HSC', hscDiplomaMarks: '', cgpa: '' };
        this.resumeFile = null;
      } catch (err) {
        alert("Failed: " + (err.response?.data?.message || "Check fields"));
      } finally {
        this.applying = false;
      }
    }
  }
}
</script>