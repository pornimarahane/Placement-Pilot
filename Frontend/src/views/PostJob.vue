<template>
  <v-container class="py-10">
    <v-row justify="center">
      <v-col cols="12" md="8">
        <v-card elevation="4" class="pa-8 rounded-xl overflow-hidden">
          <v-card-title class="text-h5 font-weight-bold primary--text pb-4">
            <v-icon left color="primary" size="32">mdi-plus-box</v-icon>
            Post a New Opportunity
          </v-card-title>
          
          <v-divider class="mb-8"></v-divider>

          <v-form @submit.prevent="handleSubmit">
            <div class="text-subtitle-1 font-weight-bold mb-2">Job Visibility</div>
            <v-radio-group v-model="isCampusDrive" row class="mt-0">
              <v-radio label="Public (All Students)" :value="false" color="primary"></v-radio>
              <v-radio label="Campus Drive (Specific College)" :value="true" color="primary"></v-radio>
            </v-radio-group>

            <v-expand-transition>
             <v-select
  v-if="isCampusDrive"
  v-model="job.targetCollegeId"
  :items="colleges"
  item-text="collegeName"   item-value="id"            label="Select Target College"
  outlined
  dense
  prepend-inner-icon="mdi-school"
  required
  class="mb-4"
></v-select>
            </v-expand-transition>

            <v-text-field 
              v-model="job.title" 
              label="Job Title" 
              placeholder="e.g. Full Stack Developer" 
              outlined 
              dense
              required
            ></v-text-field>

            <v-text-field 
              v-model="job.company" 
              label="Company Name" 
              outlined 
              dense
              required
            ></v-text-field>

            <v-textarea 
              v-model="job.description" 
              label="Job Description" 
              placeholder="Roles, responsibilities, and perks..." 
              outlined 
              rows="4"
              required
            ></v-textarea>

            <v-combobox
              v-model="job.requirements"
              label="Required Skills"
              multiple 
              chips
              small-chips
              deletable-chips
              hint="Type a skill and press Enter"
              outlined
              persistent-hint
              class="mb-6"
            ></v-combobox>

            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field 
                  v-model="job.salary" 
                  label="Salary / LPA" 
                  prefix="₹" 
                  outlined 
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="job.jobType"
                  :items="['Full-time', 'Internship', 'Remote']"
                  label="Job Type"
                  outlined
                  dense
                ></v-select>
              </v-col>
            </v-row>

            <v-btn 
              type="submit" 
              color="primary" 
              block 
              x-large 
              depressed
              class="mt-6 rounded-lg font-weight-bold" 
              :loading="loading"
            >
              Post Job Now
            </v-btn>
          </v-form>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import axios from 'axios';

export default {
  name: 'PostJob',
  data: () => ({
    loading: false,
    isCampusDrive: false,
    colleges: [],
    job: {
      title: '',
      company: '',
      description: '',
      requirements: [],
      salary: '',
      jobType: 'Full-time',
      targetCollegeId: null
    }
  }),

  computed: {
    // Standard Vue 2 way to get token from Vuex store
    token() {
      return this.$store.getters.token;
    }
  },

  async mounted() {
    await this.fetchColleges();
  },

  watch: {
    // If they switch back to "Public", clear the college ID
    isCampusDrive(val) {
      if (!val) this.job.targetCollegeId = null;
    }
  },

  methods: {
    async fetchColleges() {
  try {
    const res = await axios.get('http://localhost:5000/api/college/all-colleges');
    
    // This alert will show us exactly what the first college looks like
    if (res.data && res.data.length > 0) {
      alert("First college data: " + JSON.stringify(res.data[0]));
      this.colleges = res.data;
    } else {
      console.log("No colleges found in response");
      this.colleges = [];
    }
  } catch (err) {
    console.error("Failed to load colleges", err);
  }
},

    async handleSubmit() {
      if (this.isCampusDrive && !this.job.targetCollegeId) {
        alert("Please select a college for this Campus Drive");
        return;
      }

      this.loading = true;
      try {
        await axios.post('http://localhost:5000/api/jobsr/create', this.job, {
          headers: { Authorization: `Bearer ${this.token}` }
        });
        alert('Job Posted Successfully!');
        this.$router.push('/recruiter-dashboard');
      } catch (err) {
        alert(err.response?.data?.message || 'Error posting job');
      } finally {
        this.loading = false;
      }
    }
  }
}
</script>